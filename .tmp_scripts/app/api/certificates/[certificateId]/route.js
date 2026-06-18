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
        const certificate = await db_1.db.certificate.findUnique({
            where: { id: params.certificateId },
            include: {
                student: true,
                course: true,
            },
        });
        if (!certificate) {
            return server_1.NextResponse.json({ success: false, error: 'Certificate not found' }, { status: 404 });
        }
        // Check access - student can only see own certificates
        if (session.user.role === 'STUDENT' && certificate.studentId !== session.user.id) {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        if (certificate.revokedAt) {
            return server_1.NextResponse.json({ success: false, error: 'Certificate has been revoked' }, { status: 410 });
        }
        return server_1.NextResponse.json({ success: true, data: certificate }, { status: 200 });
    }
    catch (error) {
        console.error('Get certificate error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
