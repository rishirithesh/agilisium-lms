"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const server_1 = require("next/server");
const db_1 = require("@/lib/db");
const auth_1 = require("@/lib/auth");
async function GET() {
    try {
        const sessionUser = await (0, auth_1.auth)();
        if (!sessionUser)
            return new server_1.NextResponse('Unauthorized token credential verification', { status: 401 });
        const openCourses = await db_1.db.course.findMany({
            orderBy: { name: 'asc' },
            select: { id: true, name: true, description: true, thumbnailUrl: true }
        });
        return server_1.NextResponse.json(openCourses);
    }
    catch {
        return new server_1.NextResponse('Internal Server Database Exception', { status: 500 });
    }
}
