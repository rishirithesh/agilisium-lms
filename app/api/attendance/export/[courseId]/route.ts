import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

interface RouteParams {
  params: {
    courseId: string;
  };
}

function generateAttendanceCSV(
  records: Array<{
    studentName: string;
    studentEmail: string;
    sessionTitle: string;
    date: string;
    status: string;
  }>,
): string {
  const headers = ['Student Name', 'Student Email', 'Session', 'Date', 'Status'];
  const headerRow = headers.map((h) => `"${h}"`).join(',');

  const bodyRows = records
    .map(
      (r) =>
        `"${r.studentName.replace(/"/g, '""')}",` +
        `"${r.studentEmail}",` +
        `"${r.sessionTitle.replace(/"/g, '""')}",` +
        `"${r.date}",` +
        `"${r.status}"`,
    )
    .join('\n');

  return headerRow + '\n' + bodyRows;
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role as Role;

    const course = await db.course.findUnique({
      where: { id: params.courseId },
    });

    if (!course) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }

    const attendanceRecords = await db.attendanceRecord.findMany({
      where: {
        attendance: {
          attendanceCalendar: {
            courseId: params.courseId,
          },
        },
      },
      include: {
        student: {
          select: {
            name: true,
            email: true,
          },
        },
        attendance: {
          include: {
            session: {
              select: {
                title: true,
              },
            },
            attendanceCalendar: {
              select: {
                date: true,
              },
            },
          },
        },
      },
      orderBy: [
        { attendance: { attendanceCalendar: { date: 'asc' } } },
        { student: { name: 'asc' } },
      ],
    });

    const csvRecords = attendanceRecords.map((record) => ({
      studentName: record.student.name,
      studentEmail: record.student.email,
      sessionTitle: record.attendance.session.title,
      date: record.attendance.attendanceCalendar.date.toISOString().slice(0, 10),
      status: record.status,
    }));

    const csv = generateAttendanceCSV(csvRecords);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="attendance-${params.courseId}-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error) {
    console.error('Export attendance error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
