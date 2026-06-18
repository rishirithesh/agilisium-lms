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
        const assessment = await db_1.db.assessment.findUnique({
            where: { id: params.assessmentId },
            include: {
                session: {
                    include: {
                        course: {
                            include: {
                                enrollments: true,
                            },
                        },
                    },
                },
                mcqQuestions: true,
                descriptiveQuestions: true,
                submissions: {
                    where: { studentId: session.user.id },
                    take: 1,
                },
            },
        });
        if (!assessment) {
            return server_1.NextResponse.json({ success: false, error: 'Assessment not found' }, { status: 404 });
        }
        const userRole = session.user.role;
        if (userRole === 'STUDENT') {
            const isEnrolled = assessment.session.course.enrollments.some((enrollment) => enrollment.studentId === session.user.id);
            if (!isEnrolled) {
                return server_1.NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
            }
        }
        let submission = null;
        if (assessment.submissions.length > 0) {
            const record = assessment.submissions[0];
            submission = {
                id: record.id,
                submittedAt: record.createdAt,
                score: record.score,
                status: record.status,
            };
        }
        return server_1.NextResponse.json({
            success: true,
            data: {
                id: assessment.id,
                title: assessment.title,
                expiresAt: assessment.expiresAt,
                mcqQuestions: assessment.mcqQuestions,
                descriptiveQuestions: assessment.descriptiveQuestions,
                submission,
            },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get assessment error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
