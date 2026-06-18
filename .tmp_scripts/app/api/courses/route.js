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
        const page = parseInt(url.searchParams.get('page') || '1');
        const limit = parseInt(url.searchParams.get('limit') || '10');
        const search = url.searchParams.get('search') || '';
        const { skip } = (0, permissions_1.getPaginationParams)(page, limit);
        const userRole = session.user.role;
        let courses;
        let total;
        if (userRole === 'OVERALL_ADMIN') {
            // Admins see all courses
            [courses, total] = await Promise.all([
                db_1.db.course.findMany({
                    where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
                    skip,
                    take: limit,
                    include: {
                        enrollments: true,
                        sessions: true,
                        finalAssessment: true,
                    },
                    orderBy: { createdAt: 'desc' },
                }),
                db_1.db.course.count({
                    where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
                }),
            ]);
        }
        else if (userRole === 'STUDENT') {
            // Students see enrolled courses
            [courses, total] = await Promise.all([
                db_1.db.course.findMany({
                    where: {
                        enrollments: { some: { studentId: session.user.id } },
                        ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
                    },
                    skip,
                    take: limit,
                    include: {
                        sessions: true,
                        finalAssessment: true,
                        studentProgress: { where: { studentId: session.user.id } },
                    },
                    orderBy: { createdAt: 'desc' },
                }),
                db_1.db.course.count({
                    where: {
                        enrollments: { some: { studentId: session.user.id } },
                        ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
                    },
                }),
            ]);
        }
        else {
            // Course admins and session hosts see their courses
            [courses, total] = await Promise.all([
                db_1.db.course.findMany({
                    where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
                    skip,
                    take: limit,
                    include: {
                        enrollments: true,
                        sessions: true,
                        finalAssessment: true,
                    },
                    orderBy: { createdAt: 'desc' },
                }),
                db_1.db.course.count({
                    where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
                }),
            ]);
        }
        return server_1.NextResponse.json({
            success: true,
            data: courses,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get courses error:', error);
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
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const body = await req.json();
        const validation = course_1.courseSchema.safeParse(body);
        if (!validation.success) {
            return server_1.NextResponse.json({ success: false, error: 'Validation failed', details: validation.error.errors }, { status: 400 });
        }
        const { name, description, passwordCode, startDate, endDate, thumbnailUrl } = validation.data;
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (end <= start) {
            return server_1.NextResponse.json({ success: false, error: 'End date must be after start date' }, { status: 400 });
        }
        const course = await db_1.db.course.create({
            data: {
                name,
                description,
                passwordCode,
                startDate: start,
                endDate: end,
                thumbnailUrl,
            },
        });
        return server_1.NextResponse.json({
            success: true,
            data: course,
            message: 'Course created successfully',
        }, { status: 201 });
    }
    catch (error) {
        console.error('Create course error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
