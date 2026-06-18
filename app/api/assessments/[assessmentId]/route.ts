import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

interface RouteParams {
  params: {
    assessmentId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const assessment = await db.assessment.findUnique({
      where: { id: params.assessmentId },
      include: {
        session: {
          include: {
            module: { include: { course: { include: { enrollments: true } } } },
          },
        },
        mcqQuestions: true,
        descriptiveQuestions: true,
        submissions: {
          where: { studentId: session.user.id },
          take: 1,
        },
      },
    });

    if (!assessment) {
      return NextResponse.json({ success: false, error: 'Assessment not found' }, { status: 404 });
    }

    const userRole = (session.user as any).role as string;
    if (userRole === 'STUDENT') {
      const isEnrolled = assessment.session.module.course.enrollments.some(
        (enrollment) => enrollment.studentId === session.user.id,
      );

      if (!isEnrolled) {
        return NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
      }
    }

    let submission = null;
    if (assessment.submissions.length > 0) {
      const record = assessment.submissions[0];
      submission = {
        id: record.id,
        submittedAt: record.createdAt,
        score: record.score,
        status: record.status,
      };
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: assessment.id,
          title: assessment.title,
          expiresAt: assessment.expiresAt,
          mcqQuestions: assessment.mcqQuestions,
          descriptiveQuestions: assessment.descriptiveQuestions,
          submission,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get assessment error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
