import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

interface RouteParams {
  params: {
    courseId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const progress = await db.studentProgress.findUnique({
      where: {
        courseId_studentId: {
          courseId: params.courseId,
          studentId: session.user.id,
        },
      },
    });

    if (!progress) {
      return NextResponse.json({ success: false, error: 'Progress record not found' }, { status: 404 });
    }

    const totalSessions = await db.session.count({
      where: { module: { courseId: params.courseId } },
    });

    const completedSessions = await db.studentSessionProgress.count({
      where: {
        session: { module: { courseId: params.courseId } },
        studentId: session.user.id,
        isCompleted: true,
      },
    });

    const courseCompletion = await db.courseCompletion.findUnique({
      where: {
        courseId_studentId: {
          courseId: params.courseId,
          studentId: session.user.id,
        },
      },
    });

    const achievement = await db.achievement.findFirst({
      where: {
        courseId: params.courseId,
        studentId: session.user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...progress,
          courseStatus: courseCompletion?.status,
          achievementId: achievement?.id,
          hasAchievement: !!achievement,
          badgeUrl: achievement?.badgeUrl ?? null,
          totalSessions,
          completedSessions,
          overallProgress: Math.round(
            (progress.sessionProgressPercent +
              progress.videoWatchPercent +
              progress.assignmentScorePercent +
              progress.assessmentScorePercent) /
              4,
          ),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get progress error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
