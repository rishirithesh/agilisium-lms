'use server';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCourse = createCourse;
exports.createSession = createSession;
const db_1 = require("@/lib/db");
const auth_1 = require("@/lib/auth");
const course_1 = require("@/schemas/course");
const permissions_1 = require("@/lib/permissions");
const cache_1 = require("next/cache");
async function verifyCourseAdmin() {
    const session = await (0, auth_1.auth)();
    if (!session || !['OVERALL_ADMIN', 'COURSE_ADMIN'].includes(session.user?.role)) {
        throw new Error('Unauthorized. Course Admin privileges required.');
    }
    return session.user;
}
async function createCourse(input) {
    try {
        await verifyCourseAdmin();
        const result = course_1.courseSchema.safeParse(input);
        if (!result.success)
            return { error: result.error.errors[0].message };
        const course = await db_1.db.course.create({
            data: {
                name: result.data.name,
                description: result.data.description,
                thumbnailUrl: result.data.thumbnailUrl,
                startDate: new Date(result.data.startDate),
                endDate: new Date(result.data.endDate),
                passwordCode: result.data.passwordCode,
            },
        });
        (0, cache_1.revalidatePath)('/course-admin/dashboard');
        return { success: 'Course created successfully.', courseId: course.id };
    }
    catch (error) {
        return { error: error.message || 'Failed to create course.' };
    }
}
async function createSession(input) {
    try {
        const user = await verifyCourseAdmin();
        const result = course_1.sessionSchema.safeParse(input);
        if (!result.success)
            return { error: result.error.errors[0].message };
        // Verify course exists
        const course = await db_1.db.course.findUnique({
            where: { id: result.data.courseId },
        });
        if (!course) {
            return { error: 'Course not found.' };
        }
        // Verify course admin permission
        if (user.role === 'COURSE_ADMIN') {
            const hasPermission = await (0, permissions_1.canManageCourse)(result.data.courseId, user.id);
            if (!hasPermission) {
                return { error: 'You do not manage this course.' };
            }
        }
        await db_1.db.session.create({
            data: {
                courseId: result.data.courseId,
                hostId: result.data.hostId,
                title: result.data.title,
                description: result.data.description,
                date: new Date(result.data.date),
            },
        });
        (0, cache_1.revalidatePath)(`/course-admin/courses/${result.data.courseId}`);
        return { success: 'Session created successfully.' };
    }
    catch (error) {
        return { error: error.message || 'Failed to create session.' };
    }
}
