import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

interface RouteParams {
  params: {
    recordId: string;
  };
}

const validStatuses = ['PRESENT', 'ABSENT', 'LATE'] as const;
type AttendanceStatus = typeof validStatuses[number];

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
    const status = body.status as AttendanceStatus;

    if (!validStatuses.includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid attendance status' }, { status: 400 });
    }

    const record = await db.attendanceRecord.findUnique({
      where: { id: params.recordId },
      include: {
        attendance: {
          select: {
            locked: true,
            session: {
              include: {
                host: true,
              },
            },
          },
        },
      },
    });

    if (!record) {
      return NextResponse.json({ success: false, error: 'Attendance record not found' }, { status: 404 });
    }

    if (record.attendance.locked) {
      return NextResponse.json({ success: false, error: 'Attendance is locked and cannot be modified' }, { status: 403 });
    }

    if (userRole === 'SESSION_HOST' && record.attendance.session.hostId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const updated = await db.attendanceRecord.update({
      where: { id: params.recordId },
      data: {
        status,
        isPresent: status === 'PRESENT',
      },
    });

    return NextResponse.json({ success: true, data: updated, message: 'Attendance record updated successfully' }, { status: 200 });
  } catch (error) {
    console.error('Update attendance record error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
