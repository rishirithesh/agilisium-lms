import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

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

    const url = new URL(req.url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    const whereClause: any = { courseId: params.courseId };

    if (startDate || endDate) {
      whereClause.date = {};
      if (startDate) whereClause.date.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        whereClause.date.lte = end;
      }
    }

    const attendanceCalendars = await db.attendanceCalendar.findMany({
      where: whereClause,
      include: {
        attendance: {
          include: {
            session: {
              select: {
                id: true,
                title: true,
                date: true,
              },
            },
            records: {
              include: { student: true },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json({ success: true, data: attendanceCalendars }, { status: 200 });
  } catch (error) {
    console.error('Get attendance error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
