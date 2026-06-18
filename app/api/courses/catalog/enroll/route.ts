import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { courseId, courseCode, studentId } = body;

    if (!courseId || !courseCode || !studentId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 },
      );
    }

    // Verify the user is trying to enroll themselves
    if (session.user.id !== studentId) {
      return NextResponse.json(
        { success: false, error: 'You can only enroll yourself' },
        { status: 403 },
      );
    }

    // Verify course exists and get the password code
    const course = await db.course.findUnique({
      where: { id: courseId },
      select: { id: true, passwordCode: true, name: true },
    });

    if (!course) {
      return NextResponse.json(
        { success: false, error: 'Course not found' },
        { status: 404 },
      );
    }

    // Validate course code
    if (course.passwordCode !== courseCode) {
      return NextResponse.json(
        { success: false, error: 'Invalid course enrollment code' },
        { status: 403 },
      );
    }

    // Check if already enrolled
    const existingEnrollment = await db.courseEnrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId,
        },
      },
    });

    if (existingEnrollment) {
      return NextResponse.json(
        { success: false, error: 'You are already enrolled in this course' },
        { status: 409 },
      );
    }

    // Create enrollment
    const enrollment = await db.courseEnrollment.create({
      data: {
        courseId,
        studentId,
      },
      include: {
        course: true,
      },
    });

    // Create initial student progress record
    await db.studentProgress.create({
      data: {
        courseId,
        studentId,
        moduleProgressPercent: 0,
        sessionProgressPercent: 0,
        videoWatchPercent: 0,
        assignmentScorePercent: 0,
        assessmentScorePercent: 0,
        attendancePercent: 0,
      },
    });

    // Create course completion record
    await db.courseCompletion.create({
      data: {
        courseId,
        studentId,
        status: 'IN_PROGRESS',
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: enrollment,
        message: `You have been successfully enrolled in ${course.name}`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Enrollment error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 },
    );
  }
}
