import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { courseSchema } from '@/schemas/course';
import { getPaginationParams } from '@/lib/permissions';
import { Role } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search') || '';
    const { skip } = getPaginationParams(page, limit);

    const userRole = (session.user as any).role;
    let courses;
    let total;

    if (userRole === 'OVERALL_ADMIN') {
      // Admins see all courses
      [courses, total] = await Promise.all([
        db.course.findMany({
          where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
          skip,
          take: limit,
          include: {
            enrollments: true,
            modules: {
              include: {
                sessions: true,
              },
              orderBy: { order: 'asc' },
            },
            finalAssessment: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        db.course.count({
          where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
        }),
      ]);
    } else if (userRole === 'STUDENT') {
      // Students see enrolled courses (without passwordCode)
      [courses, total] = await Promise.all([
        db.course.findMany({
          where: {
            enrollments: { some: { studentId: session.user.id } },
            ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
          },
          skip,
          take: limit,
          include: {
            modules: {
              include: {
                sessions: true,
              },
              orderBy: { order: 'asc' },
            },
            finalAssessment: true,
            studentProgress: { where: { studentId: session.user.id } },
            // Note: We explicitly do NOT include passwordCode for students
          },
          orderBy: { createdAt: 'desc' },
        }),
        db.course.count({
          where: {
            enrollments: { some: { studentId: session.user.id } },
            ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
          },
        }),
      ]);
      // Remove passwordCode from response if it was somehow included
      courses = courses.map((course: any) => {
        const { passwordCode, ...courseWithoutCode } = course;
        return courseWithoutCode;
      });
    } else {
      // Course admins and session hosts see their courses
      [courses, total] = await Promise.all([
        db.course.findMany({
          where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
          skip,
          take: limit,
          include: {
            enrollments: true,
            modules: {
              include: {
                sessions: true,
              },
              orderBy: { order: 'asc' },
            },
            finalAssessment: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        db.course.count({
          where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
        }),
      ]);
    }

    return NextResponse.json(
      {
        success: true,
        data: courses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get courses error:', error);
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
    const validation = courseSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.error.errors },
        { status: 400 },
      );
    }

    const { name, description, passwordCode, startDate, endDate, thumbnailUrl } = validation.data;
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      return NextResponse.json({ success: false, error: 'End date must be after start date' }, { status: 400 });
    }

    const course = await db.course.create({
      data: {
        name,
        description,
        passwordCode,
        startDate: start,
        endDate: end,
        thumbnailUrl,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: course,
        message: 'Course created successfully',
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Create course error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
