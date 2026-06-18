"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const csv_1 = require("@/lib/csv");
async function POST(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = session.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const formData = await req.formData();
        const file = formData.get('file');
        const courseId = formData.get('courseId');
        const attendanceDate = formData.get('date');
        const sessionId = formData.get('sessionId');
        if (!file || !courseId || !attendanceDate || !sessionId) {
            return server_1.NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }
        const course = await db_1.db.course.findUnique({ where: { id: courseId } });
        if (!course) {
            return server_1.NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
        }
        const sessionRecord = await db_1.db.session.findUnique({
            where: { id: sessionId },
        });
        if (!sessionRecord || sessionRecord.courseId !== courseId) {
            return server_1.NextResponse.json({ success: false, error: 'Session not found for this course' }, { status: 404 });
        }
        if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        if (!(0, csv_1.isWithinAttendanceDeadline)(sessionRecord.date)) {
            return server_1.NextResponse.json({ success: false, error: 'Attendance editing window has closed for this session' }, { status: 403 });
        }
        const csvText = await file.text();
        const records = await (0, csv_1.parseAttendanceCSV)(csvText);
        const errors = (0, csv_1.validateAttendanceRecords)(records);
        if (errors.length > 0) {
            return server_1.NextResponse.json({ success: false, error: 'CSV validation errors', details: errors }, { status: 400 });
        }
        const studentEmails = Array.from(new Set(records.map((record) => record.email)));
        const students = await db_1.db.user.findMany({
            where: { email: { in: studentEmails } },
            select: { id: true, email: true },
        });
        const studentMap = new Map(students.map((student) => [student.email, student.id]));
        const attendanceRecords = records
            .map((record, index) => {
            const studentId = studentMap.get(record.email);
            if (!studentId) {
                return null;
            }
            return {
                studentId,
                status: record.status,
                isPresent: record.status === 'PRESENT',
            };
        })
            .filter((record) => Boolean(record));
        if (attendanceRecords.length === 0) {
            return server_1.NextResponse.json({ success: false, error: 'No valid student emails found in CSV' }, { status: 400 });
        }
        const attendanceDate_parsed = new Date(attendanceDate);
        attendanceDate_parsed.setHours(0, 0, 0, 0);
        let attendanceCalendar = await db_1.db.attendanceCalendar.findUnique({
            where: {
                courseId_date: {
                    courseId,
                    date: attendanceDate_parsed,
                },
            },
        });
        if (!attendanceCalendar) {
            attendanceCalendar = await db_1.db.attendanceCalendar.create({
                data: {
                    courseId,
                    date: attendanceDate_parsed,
                },
            });
        }
        let attendance = await db_1.db.attendance.findFirst({
            where: {
                sessionId,
                attendanceCalendarId: attendanceCalendar.id,
            },
        });
        if (attendance?.locked) {
            return server_1.NextResponse.json({ success: false, error: 'Attendance is locked and cannot be modified' }, { status: 403 });
        }
        if (!attendance) {
            attendance = await db_1.db.attendance.create({
                data: {
                    sessionId,
                    attendanceCalendarId: attendanceCalendar.id,
                },
            });
        }
        const existingRecords = await db_1.db.attendanceRecord.findMany({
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
        await Promise.all(updateData.map((record) => db_1.db.attendanceRecord.update({
            where: {
                id: existingRecords.find((existing) => existing.studentId === record.studentId).id,
            },
            data: {
                status: record.status,
                isPresent: record.isPresent,
            },
        })));
        if (createData.length > 0) {
            await db_1.db.attendanceRecord.createMany({
                data: createData,
                skipDuplicates: true,
            });
        }
        return server_1.NextResponse.json({
            success: true,
            data: {
                attendanceId: attendance.id,
                created: createData.length,
                updated: updateData.length,
            },
            message: `Attendance records uploaded: ${createData.length + updateData.length} students`,
        }, { status: 201 });
    }
    catch (error) {
        console.error('Upload attendance error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
