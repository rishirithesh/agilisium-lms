"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
function generateAttendanceCSV(records) {
    const headers = ['Student Name', 'Student Email', 'Session', 'Date', 'Status'];
    const headerRow = headers.map((h) => `"${h}"`).join(',');
    const bodyRows = records
        .map((r) => `"${r.studentName.replace(/"/g, '""')}",` +
        `"${r.studentEmail}",` +
        `"${r.sessionTitle.replace(/"/g, '""')}",` +
        `"${r.date}",` +
        `"${r.status}"`)
        .join('\n');
    return headerRow + '\n' + bodyRows;
}
async function GET(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = session.user.role;
        const course = await db_1.db.course.findUnique({
            where: { id: params.courseId },
        });
        if (!course) {
            return server_1.NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
        }
        const attendanceRecords = await db_1.db.attendanceRecord.findMany({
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
        return new server_1.NextResponse(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="attendance-${params.courseId}-${new Date().toISOString().slice(0, 10)}.csv"`,
            },
        });
    }
    catch (error) {
        console.error('Export attendance error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
