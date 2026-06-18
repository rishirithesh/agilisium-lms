"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.PATCH = PATCH;
exports.DELETE = DELETE;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
async function GET(req, { params }) {
    try {
        const session = await db_1.db.session.findUnique({
            where: { id: params.sessionId },
            include: {
                video: true,
                assignments: true,
                assessments: {
                    include: {
                        mcqQuestions: true,
                        descriptiveQuestions: true,
                    },
                },
                host: true,
                course: true,
            },
        });
        if (!session) {
            return server_1.NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
        }
        return server_1.NextResponse.json({ success: true, data: session }, { status: 200 });
    }
    catch (error) {
        console.error('Get session error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
async function PATCH(req, { params }) {
    try {
        const authSession = await (0, auth_1.auth)();
        if (!authSession?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = authSession.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const body = await req.json();
        const { title, description, date } = body;
        const session = await db_1.db.session.update({
            where: { id: params.sessionId },
            data: {
                ...(title && { title }),
                ...(description && { description }),
                ...(date && { date: new Date(date) }),
            },
        });
        return server_1.NextResponse.json({ success: true, data: session, message: 'Session updated successfully' }, { status: 200 });
    }
    catch (error) {
        console.error('Update session error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
async function DELETE(req, { params }) {
    try {
        const authSession = await (0, auth_1.auth)();
        if (!authSession?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = authSession.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        await db_1.db.session.delete({
            where: { id: params.sessionId },
        });
        return server_1.NextResponse.json({ success: true, message: 'Session deleted successfully' }, { status: 200 });
    }
    catch (error) {
        console.error('Delete session error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
