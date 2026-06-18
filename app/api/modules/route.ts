import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { moduleSchema } from '@/schemas/course';
import { Role } from '@prisma/client';
import { getPaginationParams } from '@/lib/permissions';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const courseId = url.searchParams.get('courseId');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const { skip } = getPaginationParams(page, limit);

    if (!courseId) {
      return NextResponse.json({ success: false, error: 'Course ID required' }, { status: 400 });
    }

    // Verify course exists
    const course = await db.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }

    const [modules, total] = await Promise.all([
      db.module.findMany({
        where: { courseId },
        include: {
          sessions: {
            select: { id: true, title: true, date: true },
          },
        },
        skip,
        take: limit,
        orderBy: { order: 'asc' },
      }),
      db.module.count({ where: { courseId } }),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: modules,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get modules error:', error);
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
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const validation = moduleSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.error.errors },
        { status: 400 },
      );
    }

    const { title, description, courseId, order } = validation.data;

    // Verify course exists
    const course = await db.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }

    // If COURSE_ADMIN, verify they manage this course
    if (userRole === 'COURSE_ADMIN') {
      const courseAdmin = await db.courseAdmin.findUnique({
        where: {
          courseId_userId: {
            courseId,
            userId: session.user.id,
          },
        },
      });

      if (!courseAdmin) {
        return NextResponse.json({ success: false, error: 'You do not manage this course' }, { status: 403 });
      }
    }

    const module = await db.module.create({
      data: {
        courseId,
        title,
        description,
        order,
      },
      include: {
        sessions: {
          select: { id: true, title: true, date: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: module,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Create module error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
