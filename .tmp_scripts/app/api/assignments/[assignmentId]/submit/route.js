"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const storage_1 = require("@/lib/storage");
const progress_1 = require("@/actions/progress");
async function POST(req, { params }) {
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
                        course: { include: { enrollments: true } },
                    },
                },
            },
        });
        if (!assignment) {
            return server_1.NextResponse.json({ success: false, error: 'Assignment not found' }, { status: 404 });
        }
        // Check enrollment
        const isEnrolled = assignment.session.course.enrollments.some((e) => e.studentId === session.user.id);
        if (!isEnrolled) {
            return server_1.NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
        }
        // Check deadline
        if (new Date() > assignment.expiresAt) {
            return server_1.NextResponse.json({ success: false, error: 'Assignment deadline has passed' }, { status: 410 });
        }
        const formData = await req.formData();
        const file = formData.get('file');
        if (!file) {
            return server_1.NextResponse.json({ success: false, error: 'File is required' }, { status: 400 });
        }
        // Check existing submission
        const existing = await db_1.db.submission.findUnique({
            where: {
                assignmentId_studentId: {
                    assignmentId: params.assignmentId,
                    studentId: session.user.id,
                },
            },
        });
        if (existing) {
            return server_1.NextResponse.json({ success: false, error: 'Already submitted this assignment' }, { status: 409 });
        }
        const buffer = await file.arrayBuffer();
        const storageKey = `submissions/${params.assignmentId}/${session.user.id}/${Date.now()}`;
        await (0, storage_1.uploadFile)(storageKey, Buffer.from(buffer), file.type);
        const submission = await db_1.db.submission.create({
            data: {
                assignmentId: params.assignmentId,
                studentId: session.user.id,
                storageKey,
            },
        });
        await (0, progress_1.refreshSessionProgressForStudent)(assignment.sessionId, session.user.id);
        return server_1.NextResponse.json({ success: true, data: submission, message: 'Assignment submitted successfully' }, { status: 201 });
    }
    catch (error) {
        console.error('Submit assignment error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
