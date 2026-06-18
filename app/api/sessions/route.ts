import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { sessionSchema } from '@/schemas/course';
import { Role } from '@prisma/client';
import { getPaginationParams } from '@/lib/permissions';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const moduleId = url.searchParams.get('moduleId');
    const courseId = url.searchParams.get('courseId');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const { skip } = getPaginationParams(page, limit);

    if (!moduleId && !courseId) {
      return NextResponse.json({ success: false, error: 'Module ID or Course ID required' }, { status: 400 });
    }

    let where: any = {};

    if (moduleId) {
      // Verify module exists
      const module = await db.module.findUnique({ where: { id: moduleId } });
      if (!module) {
        return NextResponse.json({ success: false, error: 'Module not found' }, { status: 404 });
      }
      where.moduleId = moduleId;
    } else if (courseId) {
      // For backward compatibility - get all sessions in all modules of a course
      const modules = await db.module.findMany({
        where: { courseId },
        select: { id: true },
      });
      where.moduleId = { in: modules.map(m => m.id) };
    }

    const [sessions, total] = await Promise.all([
      db.session.findMany({
        where,
        include: {
          module: { include: { course: true } },
          video: true,
          assignments: true,
          assessments: true,
          host: true,
        },
        skip,
        take: limit,
        orderBy: { date: 'asc' },
      }),
      db.session.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: sessions,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get sessions error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const validation = sessionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.error.errors },
        { status: 400 },
      );
    }

    const { title, description, date, moduleId, hostId } = validation.data;

    // Verify module exists
    const module = await db.module.findUnique({
      where: { id: moduleId },
      include: { course: true },
    });

    if (!module) {
      return NextResponse.json({ success: false, error: 'Module not found' }, { status: 404 });
    }

    // If COURSE_ADMIN, verify they manage this course
    if (userRole === 'COURSE_ADMIN') {
      const courseAdmin = await db.courseAdmin.findUnique({
        where: {
          courseId_userId: {
            courseId: module.courseId,
            userId: session.user.id,
          },
        },
      });

      if (!courseAdmin) {
        return NextResponse.json({ success: false, error: 'You do not manage this course' }, { status: 403 });
      }
    }

    if (userRole === 'SESSION_HOST' && hostId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'You can only create sessions for yourself as the host' }, { status: 403 });
    }

    const newSession = await db.session.create({
      data: {
        title,
        description,
        date: new Date(date),
        moduleId,
        hostId,
      },
      include: {
        host: true,
        module: { include: { course: true } },
      },
    });

    return NextResponse.json(
      { success: true, data: newSession, message: 'Session created successfully' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Create session error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
