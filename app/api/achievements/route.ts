import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getPaginationParams } from '@/lib/permissions';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const { skip } = getPaginationParams(page, limit);

    const userRole = (session.user as any).role;

    let achievements;
    let total;

    if (userRole === 'STUDENT') {
      // Students can only see their own achievements
      [achievements, total] = await Promise.all([
        db.achievement.findMany({
          where: {
            studentId: session.user.id,
          },
          include: {
            course: {
              select: {
                id: true,
                name: true,
                thumbnailUrl: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { completionDate: 'desc' },
        }),
        db.achievement.count({
          where: {
            studentId: session.user.id,
          },
        }),
      ]);
    } else {
      // Admins see all achievements
      [achievements, total] = await Promise.all([
        db.achievement.findMany({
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
                thumbnailUrl: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { completionDate: 'desc' },
        }),
        db.achievement.count({}),
      ]);
    }

    return NextResponse.json(
      {
        success: true,
        data: achievements,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error('Get achievements error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Failed to fetch achievements' }, { status: 500 });
  }
}
