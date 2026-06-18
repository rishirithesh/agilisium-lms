"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
async function GET(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const url = new URL(req.url);
        const courseId = url.searchParams.get('courseId');
        const status = url.searchParams.get('status') || 'PENDING';
        const where = { status };
        if (courseId) {
            where.assessment = { session: { module: { courseId } } };
        }
        const submissions = await db_1.db.assessmentSubmission.findMany({
            where,
            include: {
                student: { select: { id: true, name: true, email: true } },
                assessment: {
                    select: {
                        id: true,
                        title: true,
                        sessionId: true,
                        mcqQuestions: true,
                        descriptiveQuestions: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
        return server_1.NextResponse.json({ success: true, data: submissions }, { status: 200 });
    }
    catch (error) {
        console.error('List assessment submissions error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
