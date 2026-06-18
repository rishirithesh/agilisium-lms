"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const certificate_1 = require("@/lib/certificate");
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
        // Check access
        if (session.user.role === 'STUDENT' && certificate.studentId !== session.user.id) {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        if (certificate.revokedAt) {
            return server_1.NextResponse.json({ success: false, error: 'Certificate has been revoked' }, { status: 410 });
        }
        const certificateData = {
            studentName: certificate.student.name,
            studentEmail: certificate.student.email,
            courseName: certificate.course.name,
            courseId: certificate.course.id,
            completionDate: certificate.issuedAt,
            certificateId: certificate.uniqueCode,
            passingScore: certificate.passingScore,
            qrCode: certificate.qrCodeUrl,
        };
        const pdfBuffer = await (0, certificate_1.generateCertificatePDF)(certificateData);
        const blob = new Blob([new Uint8Array(pdfBuffer)], { type: 'application/pdf' });
        return new server_1.NextResponse(blob, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${certificate.uniqueCode}.pdf"`,
            },
        });
    }
    catch (error) {
        console.error('Download certificate error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
