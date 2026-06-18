"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const course_1 = require("@/schemas/course");
const permissions_1 = require("@/lib/permissions");
async function GET(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const url = new URL(req.url);
        const courseId = url.searchParams.get('courseId');
        const page = parseInt(url.searchParams.get('page') || '1');
        const limit = parseInt(url.searchParams.get('limit') || '10');
        const { skip } = (0, permissions_1.getPaginationParams)(page, limit);
        if (!courseId) {
            return server_1.NextResponse.json({ success: false, error: 'Course ID required' }, { status: 400 });
        }
        const [sessions, total] = await Promise.all([
            db_1.db.session.findMany({
                where: { courseId },
                include: {
                    course: true,
                    video: true,
                    assignments: true,
                    assessments: true,
                    host: true,
                },
                skip,
                take: limit,
                orderBy: { date: 'asc' },
            }),
            db_1.db.session.count({ where: { courseId } }),
        ]);
        return server_1.NextResponse.json({
            success: true,
            data: sessions,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get sessions error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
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
        const validation = course_1.sessionSchema.safeParse(body);
        if (!validation.success) {
            return server_1.NextResponse.json({ success: false, error: 'Validation failed', details: validation.error.errors }, { status: 400 });
        }
        const { title, description, date, courseId, hostId } = validation.data;
        // Verify course exists
        const course = await db_1.db.course.findUnique({
            where: { id: courseId },
        });
        if (!course) {
            return server_1.NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
        }
        // If COURSE_ADMIN, verify they manage this course
        if (userRole === 'COURSE_ADMIN') {
            const courseAdmin = await db_1.db.courseAdmin.findUnique({
                where: {
                    courseId_userId: {
                        courseId,
                        userId: session.user.id,
                    },
                },
            });
            if (!courseAdmin) {
                return server_1.NextResponse.json({ success: false, error: 'You do not manage this course' }, { status: 403 });
            }
        }
        const newSession = await db_1.db.session.create({
            data: {
                title,
                description,
                date: new Date(date),
                courseId,
                hostId,
            },
            include: {
                host: true,
                course: true,
            },
        });
        return server_1.NextResponse.json({ success: true, data: newSession, message: 'Session created successfully' }, { status: 201 });
    }
    catch (error) {
        console.error('Create session error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
