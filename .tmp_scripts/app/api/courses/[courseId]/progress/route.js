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
        const progress = await db_1.db.studentProgress.findUnique({
            where: {
                courseId_studentId: {
                    courseId: params.courseId,
                    studentId: session.user.id,
                },
            },
        });
        if (!progress) {
            return server_1.NextResponse.json({ success: false, error: 'Progress record not found' }, { status: 404 });
        }
        const totalSessions = await db_1.db.session.count({
            where: { courseId: params.courseId },
        });
        const completedSessions = await db_1.db.studentSessionProgress.count({
            where: {
                session: { courseId: params.courseId },
                studentId: session.user.id,
                isCompleted: true,
            },
        });
        const courseCompletion = await db_1.db.courseCompletion.findUnique({
            where: {
                courseId_studentId: {
                    courseId: params.courseId,
                    studentId: session.user.id,
                },
            },
        });
        const certificate = await db_1.db.certificate.findFirst({
            where: {
                courseId: params.courseId,
                studentId: session.user.id,
            },
        });
        return server_1.NextResponse.json({
            success: true,
            data: {
                ...progress,
                courseStatus: courseCompletion?.status,
                certificateId: certificate?.id,
                hasCertificate: !!certificate && !certificate.revokedAt,
                totalSessions,
                completedSessions,
                overallProgress: Math.round((progress.sessionProgressPercent +
                    progress.videoWatchPercent +
                    progress.assignmentScorePercent +
                    progress.assessmentScorePercent) /
                    4),
            },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get progress error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
