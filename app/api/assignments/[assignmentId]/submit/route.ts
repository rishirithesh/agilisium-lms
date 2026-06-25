import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { uploadFile } from '@/lib/storage';
import { refreshSessionProgressForStudent } from '@/actions/progress';

interface RouteParams {
  params: {
    assignmentId: string;
  };
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const assignment = await db.assignment.findUnique({
      where: { id: params.assignmentId },
      include: {
        session: {
          include: {
            module: { include: { course: { include: { enrollments: true } } } },
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json({ success: false, error: 'Assignment not found' }, { status: 404 });
    }

    // Check enrollment
    const isEnrolled = assignment.session.module.course.enrollments.some((e) => e.studentId === session.user.id);
    if (!isEnrolled) {
      return NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
    }

    // Check deadline
    if (new Date() > assignment.expiresAt) {
      return NextResponse.json({ success: false, error: 'Assignment deadline has passed' }, { status: 410 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ success: false, error: 'File is required' }, { status: 400 });
    }

    // Check existing submission
    const existing = await db.submission.findUnique({
      where: {
        assignmentId_studentId: {
          assignmentId: params.assignmentId,
          studentId: session.user.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ success: false, error: 'Already submitted this assignment' }, { status: 409 });
    }

    const buffer = await file.arrayBuffer();
    const safeFileName = encodeURIComponent(file.name || 'submission');
    const storageKey = `submissions/${params.assignmentId}/${session.user.id}/${Date.now()}-${safeFileName}`;
    await uploadFile(storageKey, Buffer.from(buffer), file.type || 'application/octet-stream');

    const submission = await db.submission.create({
      data: {
        assignmentId: params.assignmentId,
        studentId: session.user.id,
        storageKey,
      },
    });

    await refreshSessionProgressForStudent(assignment.sessionId, session.user.id);

    return NextResponse.json(
      { success: true, data: submission, message: 'Assignment submitted successfully' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Submit assignment error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
