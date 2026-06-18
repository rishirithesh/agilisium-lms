"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const storage_1 = require("@/lib/storage");
async function GET(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const assignment = await db_1.db.assignment.findUnique({
            where: { id: params.assignmentId },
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
                submissions: {
                    where: { studentId: session.user.id },
                    take: 1,
                },
            },
        });
        if (!assignment) {
            return server_1.NextResponse.json({ success: false, error: 'Assignment not found' }, { status: 404 });
        }
        const userRole = session.user.role;
        if (userRole === 'STUDENT') {
            const isEnrolled = assignment.session.course.enrollments.some((enrollment) => enrollment.studentId === session.user.id);
            if (!isEnrolled) {
                return server_1.NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
            }
        }
        const downloadUrl = await (0, storage_1.getDownloadUrl)(assignment.storageKey, 3600);
        const fileName = assignment.storageKey.split('/').pop() ?? assignment.title;
        let submission = null;
        if (assignment.submissions.length > 0) {
            const record = assignment.submissions[0];
            const submissionUrl = await (0, storage_1.getDownloadUrl)(record.storageKey, 3600);
            submission = {
                id: record.id,
                submittedAt: record.submittedAt,
                downloadUrl: submissionUrl,
            };
        }
        return server_1.NextResponse.json({
            success: true,
            data: {
                id: assignment.id,
                title: assignment.title,
                description: assignment.description,
                expiresAt: assignment.expiresAt,
                downloadUrl,
                fileName,
                submission,
            },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get assignment error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
