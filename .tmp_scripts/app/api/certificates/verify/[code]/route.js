"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
async function GET(req, { params }) {
    try {
        const certificate = await db_1.db.certificate.findUnique({
            where: { uniqueCode: params.code },
            include: {
                student: true,
                course: true,
            },
        });
        if (!certificate) {
            return server_1.NextResponse.json({ success: false, error: 'Certificate not found' }, { status: 404 });
        }
        if (certificate.revokedAt) {
            return server_1.NextResponse.json({
                success: true,
                data: {
                    ...certificate,
                    isValid: false,
                    revokedAt: certificate.revokedAt,
                },
            }, { status: 200 });
        }
        // Record verification
        await db_1.db.certificateVerification.create({
            data: {
                uniqueCode: params.code,
                isValid: true,
            },
        });
        return server_1.NextResponse.json({
            success: true,
            data: {
                ...certificate,
                isValid: true,
            },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Verify certificate error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
