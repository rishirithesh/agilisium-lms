"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.PATCH = PATCH;
exports.DELETE = DELETE;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
async function GET(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const course = await db_1.db.course.findUnique({
            where: { id: params.courseId },
            include: {
                sessions: {
                    include: {
                        video: true,
                        assignments: true,
                        assessments: true,
                    },
                    orderBy: { date: 'asc' },
                },
                enrollments: true,
                finalAssessment: {
                    include: {
                        mcqQuestions: true,
                        descriptiveQuestions: true,
                    },
                },
                studentProgress: {
                    where: { studentId: session.user.id },
                },
                certificates: {
                    where: { studentId: session.user.id },
                },
            },
        });
        if (!course) {
            return server_1.NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
        }
        // Check access
        const userRole = session.user.role;
        if (userRole === 'STUDENT') {
            const isEnrolled = course.enrollments.some((e) => e.studentId === session.user.id);
            if (!isEnrolled) {
                return server_1.NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
            }
        }
        return server_1.NextResponse.json({ success: true, data: course }, { status: 200 });
    }
    catch (error) {
        console.error('Get course error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
async function PATCH(req, { params }) {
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
        const { name, description, passwordCode, startDate, endDate, thumbnailUrl } = body;
        const course = await db_1.db.course.update({
            where: { id: params.courseId },
            data: {
                ...(name && { name }),
                ...(description && { description }),
                ...(passwordCode && { passwordCode }),
                ...(startDate && { startDate: new Date(startDate) }),
                ...(endDate && { endDate: new Date(endDate) }),
                ...(thumbnailUrl && { thumbnailUrl }),
            },
        });
        return server_1.NextResponse.json({ success: true, data: course, message: 'Course updated successfully' }, { status: 200 });
    }
    catch (error) {
        console.error('Update course error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
async function DELETE(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = session.user.role;
        if (userRole !== 'OVERALL_ADMIN') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        await db_1.db.course.delete({
            where: { id: params.courseId },
        });
        return server_1.NextResponse.json({ success: true, message: 'Course deleted successfully' }, { status: 200 });
    }
    catch (error) {
        console.error('Delete course error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
