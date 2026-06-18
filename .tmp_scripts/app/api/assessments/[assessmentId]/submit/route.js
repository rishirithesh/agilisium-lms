"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const progress_1 = require("@/actions/progress");
const server_1 = require("next/server");
async function POST(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const assessment = await db_1.db.assessment.findUnique({
            where: { id: params.assessmentId },
            include: {
                mcqQuestions: true,
                descriptiveQuestions: true,
                session: {
                    include: {
                        course: { include: { enrollments: true } },
                    },
                },
            },
        });
        if (!assessment) {
            return server_1.NextResponse.json({ success: false, error: 'Assessment not found' }, { status: 404 });
        }
        // Check enrollment
        const isEnrolled = assessment.session.course.enrollments.some((e) => e.studentId === session.user.id);
        if (!isEnrolled) {
            return server_1.NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
        }
        // Check deadline
        if (new Date() > assessment.expiresAt) {
            return server_1.NextResponse.json({ success: false, error: 'Assessment deadline has passed' }, { status: 410 });
        }
        const existingSubmission = await db_1.db.assessmentSubmission.findUnique({
            where: {
                assessmentId_studentId: {
                    assessmentId: params.assessmentId,
                    studentId: session.user.id,
                },
            },
        });
        if (existingSubmission) {
            return server_1.NextResponse.json({ success: false, error: 'You have already submitted this assessment' }, { status: 409 });
        }
        const body = await req.json();
        const { answers } = body;
        if (!answers || Object.keys(answers).length === 0) {
            return server_1.NextResponse.json({ success: false, error: 'No answers provided' }, { status: 400 });
        }
        // Calculate score for MCQ questions
        let score = 0;
        let totalMarks = 0;
        for (const question of assessment.mcqQuestions) {
            totalMarks += question.marks;
            if (answers[question.id] === question.correctIndex) {
                score += question.marks;
            }
        }
        // Descriptive questions need manual review
        for (const question of assessment.descriptiveQuestions) {
            totalMarks += question.marks;
        }
        // Create submission
        const submission = await db_1.db.assessmentSubmission.create({
            data: {
                assessmentId: params.assessmentId,
                studentId: session.user.id,
                answers,
                score,
                status: assessment.descriptiveQuestions.length > 0 ? 'PENDING' : 'EVALUATED',
            },
        });
        await (0, progress_1.refreshSessionProgressForStudent)(assessment.sessionId, session.user.id);
        return server_1.NextResponse.json({
            success: true,
            data: {
                ...submission,
                totalMarks,
                percentage: Math.round((score / totalMarks) * 100),
            },
            message: 'Assessment submitted successfully',
        }, { status: 201 });
    }
    catch (error) {
        console.error('Submit assessment error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
