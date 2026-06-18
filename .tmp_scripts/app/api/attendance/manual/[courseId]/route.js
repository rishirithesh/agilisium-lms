"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
exports.PATCH = PATCH;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const csv_1 = require("@/lib/csv");
const validStatuses = ['PRESENT', 'ABSENT', 'LATE'];
function normalizeDate(value) {
    if (!value)
        return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime()))
        return null;
    date.setHours(0, 0, 0, 0);
    return date;
}
async function GET(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const url = new URL(req.url);
        const sessionId = url.searchParams.get('sessionId');
        const attendanceDate = url.searchParams.get('date');
        const userRole = session.user.role;
        const course = await db_1.db.course.findUnique({
            where: { id: params.courseId },
            include: {
                enrollments: {
                    include: {
                        student: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });
        if (!course) {
            return server_1.NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
        }
        const sessionWhere = { courseId: params.courseId };
        if (userRole === 'SESSION_HOST') {
            sessionWhere.hostId = session.user.id;
        }
        const sessions = await db_1.db.session.findMany({
            where: sessionWhere,
            select: {
                id: true,
                title: true,
                date: true,
                hostId: true,
            },
            orderBy: { date: 'asc' },
        });
        const students = course.enrollments.map((enrollment) => enrollment.student);
        if (sessionId && attendanceDate) {
            const date = normalizeDate(attendanceDate);
            if (!date) {
                return server_1.NextResponse.json({ success: false, error: 'Invalid date' }, { status: 400 });
            }
            const sessionRecord = await db_1.db.session.findUnique({
                where: { id: sessionId },
            });
            if (!sessionRecord || sessionRecord.courseId !== params.courseId) {
                return server_1.NextResponse.json({ success: false, error: 'Session not found for this course' }, { status: 404 });
            }
            if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
                return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
            }
            const attendanceCalendar = await db_1.db.attendanceCalendar.findUnique({
                where: {
                    courseId_date: {
                        courseId: params.courseId,
                        date,
                    },
                },
            });
            let attendanceRecords = [];
            let attendanceLocked = false;
            if (attendanceCalendar) {
                const attendance = await db_1.db.attendance.findFirst({
                    where: {
                        sessionId,
                        attendanceCalendarId: attendanceCalendar.id,
                    },
                    include: {
                        records: {
                            include: {
                                student: {
                                    select: { id: true, name: true, email: true },
                                },
                            },
                        },
                    },
                });
                if (attendance) {
                    attendanceLocked = attendance.locked;
                    attendanceRecords = attendance.records.map((record) => ({
                        id: record.id,
                        studentId: record.studentId,
                        status: record.status,
                    }));
                }
            }
            return server_1.NextResponse.json({
                success: true,
                data: {
                    courseId: params.courseId,
                    sessionId,
                    attendanceDate: date.toISOString(),
                    sessions,
                    students,
                    records: attendanceRecords,
                    locked: attendanceLocked,
                },
            }, { status: 200 });
        }
        return server_1.NextResponse.json({
            success: true,
            data: {
                courseId: params.courseId,
                sessions,
                students,
            },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Manual attendance GET error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
async function POST(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = session.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const body = await req.json();
        const sessionId = body.sessionId;
        const attendanceDate = body.date;
        const records = Array.isArray(body.records) ? body.records : [];
        if (!sessionId || !attendanceDate || records.length === 0) {
            return server_1.NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }
        const date = normalizeDate(attendanceDate);
        if (!date) {
            return server_1.NextResponse.json({ success: false, error: 'Invalid date' }, { status: 400 });
        }
        const sessionRecord = await db_1.db.session.findUnique({
            where: { id: sessionId },
        });
        if (!sessionRecord || sessionRecord.courseId !== params.courseId) {
            return server_1.NextResponse.json({ success: false, error: 'Session not found for this course' }, { status: 404 });
        }
        if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        // Enforce editing window for manual attendance (same as CSV upload)
        if (!(0, csv_1.isWithinAttendanceDeadline)(sessionRecord.date)) {
            return server_1.NextResponse.json({ success: false, error: 'Attendance editing window has closed for this session' }, { status: 403 });
        }
        const course = await db_1.db.course.findUnique({
            where: { id: params.courseId },
            include: {
                enrollments: {
                    select: {
                        studentId: true,
                    },
                },
            },
        });
        if (!course) {
            return server_1.NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
        }
        const enrolledStudentIds = new Set(course.enrollments.map((enrollment) => enrollment.studentId));
        const validRecords = records
            .filter((record) => typeof record.studentId === 'string' &&
            typeof record.status === 'string' &&
            validStatuses.includes(record.status) &&
            enrolledStudentIds.has(record.studentId))
            .map((record) => ({
            studentId: record.studentId,
            status: record.status,
            isPresent: record.status === 'PRESENT',
        }));
        if (validRecords.length === 0) {
            return server_1.NextResponse.json({ success: false, error: 'No valid records provided' }, { status: 400 });
        }
        let attendanceCalendar = await db_1.db.attendanceCalendar.findUnique({
            where: {
                courseId_date: {
                    courseId: params.courseId,
                    date,
                },
            },
        });
        if (!attendanceCalendar) {
            attendanceCalendar = await db_1.db.attendanceCalendar.create({
                data: {
                    courseId: params.courseId,
                    date,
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
                studentId: { in: validRecords.map((item) => item.studentId) },
            },
        });
        const existingStudentIds = new Set(existingRecords.map((record) => record.studentId));
        const createData = validRecords.filter((item) => !existingStudentIds.has(item.studentId));
        const updateData = validRecords.filter((item) => existingStudentIds.has(item.studentId));
        await Promise.all(updateData.map((item) => db_1.db.attendanceRecord.update({
            where: {
                id: existingRecords.find((record) => record.studentId === item.studentId).id,
            },
            data: {
                status: item.status,
                isPresent: item.isPresent,
            },
        })));
        if (createData.length > 0) {
            await db_1.db.attendanceRecord.createMany({
                data: createData.map((item) => ({
                    attendanceId: attendance.id,
                    studentId: item.studentId,
                    status: item.status,
                    isPresent: item.isPresent,
                })),
                skipDuplicates: true,
            });
        }
        return server_1.NextResponse.json({
            success: true,
            data: {
                attendanceId: attendance.id,
                created: createData.length,
                updated: updateData.length,
                locked: attendance.locked,
            },
            message: 'Attendance saved successfully',
        }, { status: 200 });
    }
    catch (error) {
        console.error('Manual attendance POST error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
async function PATCH(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = session.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const body = await req.json();
        const sessionId = body.sessionId;
        const attendanceDate = body.date;
        const locked = body.locked;
        if (!sessionId || !attendanceDate || typeof locked !== 'boolean') {
            return server_1.NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }
        const date = normalizeDate(attendanceDate);
        if (!date) {
            return server_1.NextResponse.json({ success: false, error: 'Invalid date' }, { status: 400 });
        }
        const sessionRecord = await db_1.db.session.findUnique({
            where: { id: sessionId },
        });
        if (!sessionRecord || sessionRecord.courseId !== params.courseId) {
            return server_1.NextResponse.json({ success: false, error: 'Session not found for this course' }, { status: 404 });
        }
        if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        // Enforce editing window for toggling lock
        if (!(0, csv_1.isWithinAttendanceDeadline)(sessionRecord.date)) {
            return server_1.NextResponse.json({ success: false, error: 'Attendance editing window has closed for this session' }, { status: 403 });
        }
        let attendanceCalendar = await db_1.db.attendanceCalendar.findUnique({
            where: {
                courseId_date: {
                    courseId: params.courseId,
                    date,
                },
            },
        });
        if (!attendanceCalendar) {
            attendanceCalendar = await db_1.db.attendanceCalendar.create({
                data: {
                    courseId: params.courseId,
                    date,
                },
            });
        }
        let attendance = await db_1.db.attendance.findFirst({
            where: {
                sessionId,
                attendanceCalendarId: attendanceCalendar.id,
            },
        });
        if (!attendance) {
            attendance = await db_1.db.attendance.create({
                data: {
                    sessionId,
                    attendanceCalendarId: attendanceCalendar.id,
                },
            });
        }
        const updated = await db_1.db.attendance.update({
            where: { id: attendance.id },
            data: { locked },
        });
        return server_1.NextResponse.json({
            success: true,
            data: { locked: updated.locked },
            message: locked ? 'Attendance locked' : 'Attendance unlocked',
        }, { status: 200 });
    }
    catch (error) {
        console.error('Manual attendance PATCH error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
