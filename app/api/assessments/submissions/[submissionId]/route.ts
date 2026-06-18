import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { refreshSessionProgressForStudent } from '@/actions/progress';
import { Role } from '@prisma/client';

interface RouteParams {
  params: {
    submissionId: string;
  };
}

export async function PATCH(req: Request, { params }: RouteParams) {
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
    const score = typeof body.score === 'number' ? body.score : undefined;
    const status = typeof body.status === 'string' ? body.status : undefined;
    const feedback = typeof body.feedback === 'string' ? body.feedback : undefined;

    const submission = await db.assessmentSubmission.findUnique({
      where: { id: params.submissionId },
      include: { assessment: { include: { session: true } } },
    });

    if (!submission) {
      return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 });
    }

    if (userRole === 'SESSION_HOST') {
      const sess = await db.session.findUnique({ where: { id: submission.assessment.sessionId } });
      if (!sess || sess.hostId !== session.user.id) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
    }

    const data: any = {};
    if (score !== undefined) data.score = score;
    if (status) data.status = status;
    if (feedback !== undefined) data.feedback = feedback;

    const updated = await db.assessmentSubmission.update({ where: { id: params.submissionId }, data });

    try {
      await refreshSessionProgressForStudent(submission.assessment.sessionId, submission.studentId);
    } catch (err) {
      console.error('Failed to refresh session progress after grading:', err);
    }

    return NextResponse.json({ success: true, data: updated, message: 'Submission updated' }, { status: 200 });
  } catch (error) {
    console.error('Update submission error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
