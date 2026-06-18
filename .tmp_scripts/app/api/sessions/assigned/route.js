"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const server_1 = require("next/server");
const db_1 = require("@/lib/db");
const auth_1 = require("@/lib/auth");
async function GET() {
    try {
        const sessionUser = await (0, auth_1.auth)();
        if (!sessionUser || !['OVERALL_ADMIN', 'SESSION_HOST'].includes(sessionUser.user?.role)) {
            return new server_1.NextResponse('Unauthorized authentication vector', { status: 401 });
        }
        const hostId = sessionUser.user.id;
        const sessions = await db_1.db.session.findMany({
            where: { hostId },
            orderBy: { date: 'desc' },
            include: { course: true }
        });
        const standardMappedPayload = sessions.map(s => ({ id: s.id, title: s.title, courseName: s.course.name }));
        return server_1.NextResponse.json(standardMappedPayload);
    }
    catch {
        return new server_1.NextResponse('Internal pipeline telemetry lookup fault', { status: 500 });
    }
}
