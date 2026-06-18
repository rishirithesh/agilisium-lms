"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const zod_1 = require("zod");
const permissions_1 = require("@/lib/permissions");
const constants_1 = require("@/constants");
async function GET(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const url = new URL(req.url);
        const sessionId = url.searchParams.get('sessionId');
        const page = parseInt(url.searchParams.get('page') || '1');
        const limit = parseInt(url.searchParams.get('limit') || '10');
        const { skip } = (0, permissions_1.getPaginationParams)(page, limit);
        if (!sessionId) {
            return server_1.NextResponse.json({ success: false, error: 'Session ID required' }, { status: 400 });
        }
        const [assessments, total] = await Promise.all([
            db_1.db.assessment.findMany({
                where: { sessionId },
                include: {
                    mcqQuestions: true,
                    descriptiveQuestions: true,
                },
                skip,
                take: limit,
            }),
            db_1.db.assessment.count({ where: { sessionId } }),
        ]);
        return server_1.NextResponse.json({
            success: true,
            data: assessments,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get assessments error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
const createAssessmentSchema = zod_1.z.object({
    sessionId: zod_1.z.string().uuid('Invalid session ID'),
    title: zod_1.z.string().min(2, 'Assessment title required'),
    questions: zod_1.z
        .array(zod_1.z.union([
        zod_1.z.object({
            question: zod_1.z.string().min(5, 'Question required'),
            options: zod_1.z.array(zod_1.z.string()).min(2, 'At least 2 options required'),
            correctIndex: zod_1.z.number().int().min(0).optional(),
            marks: zod_1.z.number().int().min(1).max(100),
        }),
        zod_1.z.object({
            question: zod_1.z.string().min(5, 'Question required'),
            expectedAnswer: zod_1.z.string().min(10, 'Expected answer required'),
            marks: zod_1.z.number().int().min(1).max(100),
        }),
    ]))
        .min(1, 'At least one question required'),
});
async function POST(req) {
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
        const validation = createAssessmentSchema.safeParse(body);
        if (!validation.success) {
            return server_1.NextResponse.json({ success: false, error: 'Validation failed', details: validation.error.errors }, { status: 400 });
        }
        const { sessionId, title, questions } = validation.data;
        const sessionRecord = await db_1.db.session.findUnique({ where: { id: sessionId } });
        if (!sessionRecord) {
            return server_1.NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
        }
        if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + constants_1.FEATURE_CONFIG.ASSESSMENT_EXPIRY_HOURS);
        const assessment = await db_1.db.assessment.create({
            data: {
                sessionId,
                title,
                expiresAt,
                mcqQuestions: {
                    createMany: {
                        data: questions
                            .filter((q) => 'options' in q)
                            .map((q) => ({
                            question: q.question,
                            options: q.options,
                            correctIndex: q.correctIndex ?? 0,
                            marks: q.marks,
                        })),
                    },
                },
                descriptiveQuestions: {
                    createMany: {
                        data: questions
                            .filter((q) => 'expectedAnswer' in q)
                            .map((q) => ({
                            question: q.question,
                            expectedAnswer: q.expectedAnswer,
                            marks: q.marks,
                        })),
                    },
                },
            },
            include: {
                mcqQuestions: true,
                descriptiveQuestions: true,
            },
        });
        return server_1.NextResponse.json({ success: true, data: assessment, message: 'Assessment created successfully' }, { status: 201 });
    }
    catch (error) {
        console.error('Create assessment error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
