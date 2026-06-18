"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
async function GET(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const url = new URL(req.url);
        const startDate = url.searchParams.get('startDate');
        const endDate = url.searchParams.get('endDate');
        const whereClause = { courseId: params.courseId };
        if (startDate || endDate) {
            whereClause.date = {};
            if (startDate)
                whereClause.date.gte = new Date(startDate);
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                whereClause.date.lte = end;
            }
        }
        const attendanceCalendars = await db_1.db.attendanceCalendar.findMany({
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
        return server_1.NextResponse.json({ success: true, data: attendanceCalendars }, { status: 200 });
    }
    catch (error) {
        console.error('Get attendance error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
