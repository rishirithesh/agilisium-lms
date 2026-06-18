"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PATCH = PATCH;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const progress_1 = require("@/actions/progress");
async function PATCH(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = session.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const body = await req.json();
        const score = typeof body.score === 'number' ? body.score : undefined;
        const status = typeof body.status === 'string' ? body.status : undefined;
        const feedback = typeof body.feedback === 'string' ? body.feedback : undefined;
        const submission = await db_1.db.assessmentSubmission.findUnique({
            where: { id: params.submissionId },
            include: { assessment: { include: { session: true } } },
        });
        if (!submission) {
            return server_1.NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 });
        }
        if (userRole === 'SESSION_HOST') {
            const sess = await db_1.db.session.findUnique({ where: { id: submission.assessment.sessionId } });
            if (!sess || sess.hostId !== session.user.id) {
                return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
            }
        }
        const data = {};
        if (score !== undefined)
            data.score = score;
        if (status)
            data.status = status;
        if (feedback !== undefined)
            data.feedback = feedback;
        const updated = await db_1.db.assessmentSubmission.update({ where: { id: params.submissionId }, data });
        try {
            await (0, progress_1.refreshSessionProgressForStudent)(submission.assessment.sessionId, submission.studentId);
        }
        catch (err) {
            console.error('Failed to refresh session progress after grading:', err);
        }
        return server_1.NextResponse.json({ success: true, data: updated, message: 'Submission updated' }, { status: 200 });
    }
    catch (error) {
        console.error('Update submission error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
