import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/permissions';

interface RouteParams {
  params: {
    achievementId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const achievement = await db.achievement.findUnique({
      where: { id: params.achievementId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        course: {
          select: {
            id: true,
            name: true,
            description: true,
            thumbnailUrl: true,
          },
        },
      },
    });

    if (!achievement) {
      return NextResponse.json({ success: false, error: 'Achievement not found' }, { status: 404 });
    }

    // Check access - student can only see own achievement
    if ((session.user as any).role === 'STUDENT' && achievement.studentId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: achievement }, { status: 200 });
  } catch (error: any) {
    console.error('Get achievement error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Failed to fetch achievement' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    // Only admins can delete achievements
    await requireRole('OVERALL_ADMIN');

    const achievement = await db.achievement.findUnique({
      where: { id: params.achievementId },
    });

    if (!achievement) {
      return NextResponse.json({ success: false, error: 'Achievement not found' }, { status: 404 });
    }

    await db.achievement.delete({
      where: { id: params.achievementId },
    });

    return NextResponse.json({ success: true, message: 'Achievement deleted' }, { status: 200 });
  } catch (error: any) {
    console.error('Delete achievement error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Failed to delete achievement' }, { status: 500 });
  }
}
