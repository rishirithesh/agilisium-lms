"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const permissions_1 = require("@/lib/permissions");
async function GET(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const url = new URL(req.url);
        const page = parseInt(url.searchParams.get('page') || '1');
        const limit = parseInt(url.searchParams.get('limit') || '10');
        const { skip } = (0, permissions_1.getPaginationParams)(page, limit);
        const userRole = session.user.role;
        let certificates;
        let total;
        if (userRole === 'STUDENT') {
            [certificates, total] = await Promise.all([
                db_1.db.certificate.findMany({
                    where: {
                        studentId: session.user.id,
                        revokedAt: null,
                    },
                    include: {
                        student: true,
                        course: true,
                    },
                    skip,
                    take: limit,
                    orderBy: { issuedAt: 'desc' },
                }),
                db_1.db.certificate.count({
                    where: {
                        studentId: session.user.id,
                        revokedAt: null,
                    },
                }),
            ]);
        }
        else {
            // Admins see all
            [certificates, total] = await Promise.all([
                db_1.db.certificate.findMany({
                    include: {
                        student: true,
                        course: true,
                    },
                    skip,
                    take: limit,
                    orderBy: { issuedAt: 'desc' },
                }),
                db_1.db.certificate.count({}),
            ]);
        }
        return server_1.NextResponse.json({
            success: true,
            data: certificates,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get certificates error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
