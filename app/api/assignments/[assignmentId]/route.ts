import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getDownloadUrl } from '@/lib/storage';

interface RouteParams {
  params: {
    assignmentId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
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
        submissions: {
          where: { studentId: session.user.id },
          take: 1,
        },
      },
    });

    if (!assignment) {
      return NextResponse.json({ success: false, error: 'Assignment not found' }, { status: 404 });
    }

    const userRole = (session.user as any).role as string;
    if (userRole === 'STUDENT') {
      const isEnrolled = assignment.session.module.course.enrollments.some(
        (enrollment) => enrollment.studentId === session.user.id,
      );

      if (!isEnrolled) {
        return NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
      }
    }

    const downloadUrl = await getDownloadUrl(assignment.storageKey, 3600);
    const fileName = assignment.storageKey.split('/').pop() ?? assignment.title;

    let submission = null;
    if (assignment.submissions.length > 0) {
      const record = assignment.submissions[0];
      const submissionUrl = await getDownloadUrl(record.storageKey, 3600);
      submission = {
        id: record.id,
        submittedAt: record.submittedAt,
        downloadUrl: submissionUrl,
      };
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: assignment.id,
          title: assignment.title,
          description: assignment.description,
          expiresAt: assignment.expiresAt,
          downloadUrl,
          fileName,
          submission,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get assignment error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
