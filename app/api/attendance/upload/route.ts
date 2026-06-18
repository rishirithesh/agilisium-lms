import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { parseAttendanceCSV, validateAttendanceRecords, isWithinAttendanceDeadline } from '@/lib/csv';
import { Role } from '@prisma/client';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const courseId = formData.get('courseId') as string;
    const attendanceDate = formData.get('date') as string;
    const sessionId = formData.get('sessionId') as string;

    if (!file || !courseId || !attendanceDate || !sessionId) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const course = await db.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }

    const sessionRecord = await db.session.findUnique({ where: { id: sessionId }, include: { module: true } });

    if (!sessionRecord || sessionRecord.module.courseId !== courseId) {
      return NextResponse.json({ success: false, error: 'Session not found for this course' }, { status: 404 });
    }

    if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    if (!isWithinAttendanceDeadline(sessionRecord.date)) {
      return NextResponse.json({ success: false, error: 'Attendance editing window has closed for this session' }, { status: 403 });
    }

    const csvText = await file.text();
    const records = await parseAttendanceCSV(csvText);

    const errors = validateAttendanceRecords(records);
    if (errors.length > 0) {
      return NextResponse.json(
        { success: false, error: 'CSV validation errors', details: errors },
        { status: 400 },
      );
    }

    const studentEmails = Array.from(new Set(records.map((record) => record.email)));
    const students = await db.user.findMany({
      where: { email: { in: studentEmails } },
      select: { id: true, email: true },
    });
    const studentMap = new Map(students.map((student) => [student.email, student.id]));
    const missingEmails = studentEmails.filter((email) => !studentMap.has(email));

    const perRow = records.map((record) => ({
      email: record.email,
      status: record.status,
      isPresent: record.isPresent,
      studentId: studentMap.get(record.email) ?? null,
    }));

    const attendanceRecords = perRow
      .map((r) => {
        if (!r.studentId) return null;
        return { studentId: r.studentId, status: r.status as any, isPresent: r.isPresent };
      })
      .filter((record): record is { studentId: string; status: any; isPresent: boolean } => Boolean(record));

    if (attendanceRecords.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid student emails found in CSV', details: { missingEmails, perRow } },
        { status: 400 },
      );
    }

    const attendanceDate_parsed = new Date(attendanceDate);
    attendanceDate_parsed.setHours(0, 0, 0, 0);

    let attendanceCalendar = await db.attendanceCalendar.findUnique({
      where: {
        courseId_date: {
          courseId,
          date: attendanceDate_parsed,
        },
      },
    });

    if (!attendanceCalendar) {
      attendanceCalendar = await db.attendanceCalendar.create({
        data: {
          courseId,
          date: attendanceDate_parsed,
        },
      });
    }

    let attendance = await db.attendance.findFirst({
      where: {
        sessionId,
        attendanceCalendarId: attendanceCalendar.id,
      },
    });

    if (attendance?.locked) {
      return NextResponse.json(
        { success: false, error: 'Attendance is locked and cannot be modified' },
        { status: 403 },
      );
    }

    if (!attendance) {
      attendance = await db.attendance.create({
        data: {
          sessionId,
          attendanceCalendarId: attendanceCalendar.id,
        },
      });
    }

    const existingRecords = await db.attendanceRecord.findMany({
      where: {
        attendanceId: attendance.id,
        studentId: { in: attendanceRecords.map((record) => record.studentId) },
      },
    });

    const existingStudentIds = new Set(existingRecords.map((record) => record.studentId));
    const updateData = attendanceRecords.filter((record) => existingStudentIds.has(record.studentId));
    const createData = attendanceRecords.filter((record) => !existingStudentIds.has(record.studentId)).map((record) => ({
      ...record,
      attendanceId: attendance.id,
    }));

    await Promise.all(
      updateData.map((record) =>
        db.attendanceRecord.update({
          where: {
            id: existingRecords.find((existing) => existing.studentId === record.studentId)!.id,
          },
          data: {
            status: record.status,
            isPresent: record.isPresent,
          },
        }),
      ),
    );

    if (createData.length > 0) {
      await db.attendanceRecord.createMany({
        data: createData,
        skipDuplicates: true,
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          attendanceId: attendance.id,
          created: createData.length,
          updated: updateData.length,
          missingEmails,
          perRow,
        },
        message: `Attendance records uploaded: ${createData.length + updateData.length} students`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Upload attendance error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
