"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PATCH = PATCH;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const validStatuses = ['PRESENT', 'ABSENT', 'LATE'];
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
        const status = body.status;
        if (!validStatuses.includes(status)) {
            return server_1.NextResponse.json({ success: false, error: 'Invalid attendance status' }, { status: 400 });
        }
        const record = await db_1.db.attendanceRecord.findUnique({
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
            return server_1.NextResponse.json({ success: false, error: 'Attendance record not found' }, { status: 404 });
        }
        if (record.attendance.locked) {
            return server_1.NextResponse.json({ success: false, error: 'Attendance is locked and cannot be modified' }, { status: 403 });
        }
        if (userRole === 'SESSION_HOST' && record.attendance.session.hostId !== session.user.id) {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const updated = await db_1.db.attendanceRecord.update({
            where: { id: params.recordId },
            data: {
                status,
                isPresent: status === 'PRESENT',
            },
        });
        return server_1.NextResponse.json({ success: true, data: updated, message: 'Attendance record updated successfully' }, { status: 200 });
    }
    catch (error) {
        console.error('Update attendance record error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
