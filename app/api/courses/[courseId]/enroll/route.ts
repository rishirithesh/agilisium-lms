import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

interface RouteParams {
  params: {
    courseId: string;
  };
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { passwordCode } = body;

    if (!passwordCode) {
      return NextResponse.json({ success: false, error: 'Password code is required' }, { status: 400 });
    }

    const course = await db.course.findUnique({
      where: { id: params.courseId },
    });

    if (!course) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }

    if (course.passwordCode !== passwordCode) {
      return NextResponse.json({ success: false, error: 'Invalid course password' }, { status: 403 });
    }

    const existing = await db.courseEnrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId: params.courseId,
          studentId: session.user.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ success: false, error: 'Already enrolled in this course' }, { status: 409 });
    }

    const enrollment = await db.courseEnrollment.create({
      data: {
        courseId: params.courseId,
        studentId: session.user.id,
      },
    });

    // Create initial course completion record
    await db.courseCompletion.upsert({
      where: { courseId_studentId: { courseId: params.courseId, studentId: session.user.id } },
      create: { courseId: params.courseId, studentId: session.user.id, status: 'IN_PROGRESS' },
      update: { status: 'IN_PROGRESS' },
    });

    // Create initial progress record
    await db.studentProgress.upsert({
      where: { courseId_studentId: { courseId: params.courseId, studentId: session.user.id } },
      create: { courseId: params.courseId, studentId: session.user.id },
      update: {},
    });

    const courseSessions = await (db as any).session.findMany({ where: { courseId: params.courseId }, select: { id: true } });
    if (courseSessions.length > 0) {
      await (db as any).studentSessionProgress.createMany({
        data: courseSessions.map((courseSession: any) => ({ sessionId: courseSession.id, studentId: session.user.id })),
        skipDuplicates: true,
      });
    }

    return NextResponse.json(
      { success: true, data: enrollment, message: 'Enrolled successfully' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Enroll error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
