"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
async function POST(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const body = await req.json();
        const { passwordCode } = body;
        if (!passwordCode) {
            return server_1.NextResponse.json({ success: false, error: 'Password code is required' }, { status: 400 });
        }
        const course = await db_1.db.course.findUnique({
            where: { id: params.courseId },
        });
        if (!course) {
            return server_1.NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
        }
        if (course.passwordCode !== passwordCode) {
            return server_1.NextResponse.json({ success: false, error: 'Invalid course password' }, { status: 403 });
        }
        const existing = await db_1.db.courseEnrollment.findUnique({
            where: {
                courseId_studentId: {
                    courseId: params.courseId,
                    studentId: session.user.id,
                },
            },
        });
        if (existing) {
            return server_1.NextResponse.json({ success: false, error: 'Already enrolled in this course' }, { status: 409 });
        }
        const enrollment = await db_1.db.courseEnrollment.create({
            data: {
                courseId: params.courseId,
                studentId: session.user.id,
            },
        });
        // Create initial course completion record
        await db_1.db.courseCompletion.upsert({
            where: { courseId_studentId: { courseId: params.courseId, studentId: session.user.id } },
            create: { courseId: params.courseId, studentId: session.user.id, status: 'IN_PROGRESS' },
            update: { status: 'IN_PROGRESS' },
        });
        // Create initial progress record
        await db_1.db.studentProgress.upsert({
            where: { courseId_studentId: { courseId: params.courseId, studentId: session.user.id } },
            create: { courseId: params.courseId, studentId: session.user.id },
            update: {},
        });
        const courseSessions = await db_1.db.session.findMany({ where: { courseId: params.courseId }, select: { id: true } });
        if (courseSessions.length > 0) {
            await db_1.db.studentSessionProgress.createMany({
                data: courseSessions.map((courseSession) => ({ sessionId: courseSession.id, studentId: session.user.id })),
                skipDuplicates: true,
            });
        }
        return server_1.NextResponse.json({ success: true, data: enrollment, message: 'Enrolled successfully' }, { status: 201 });
    }
    catch (error) {
        console.error('Enroll error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
