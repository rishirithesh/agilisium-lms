import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { unlockFirstSessionForCourse } from '@/lib/session-unlock';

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
    const { courseCode } = body;

    if (!courseCode) {
      return NextResponse.json({ success: false, error: 'Course code is required' }, { status: 400 });
    }

    const course = await db.course.findUnique({
      where: { id: params.courseId },
    });

    if (!course) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }

    if (course.passwordCode !== courseCode) {
      return NextResponse.json({ success: false, error: 'Invalid course code' }, { status: 403 });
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

    const courseSessions = await db.session.findMany({ where: { module: { courseId: params.courseId } }, select: { id: true } });
    if (courseSessions.length > 0) {
      await db.studentSessionProgress.createMany({
        data: courseSessions.map((courseSession) => ({ sessionId: courseSession.id, studentId: session.user.id })),
        skipDuplicates: true,
      });
      await unlockFirstSessionForCourse(params.courseId, session.user.id);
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
