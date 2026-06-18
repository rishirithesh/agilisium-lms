"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiError = void 0;
exports.requireAuth = requireAuth;
exports.requireRole = requireRole;
exports.isAdmin = isAdmin;
exports.isCourseAdminOrAbove = isCourseAdminOrAbove;
exports.isSessionHostOrAbove = isSessionHostOrAbove;
exports.hasPermission = hasPermission;
exports.canManageCourse = canManageCourse;
exports.canHostSession = canHostSession;
exports.createErrorResponse = createErrorResponse;
exports.createSuccessResponse = createSuccessResponse;
exports.calculateProgress = calculateProgress;
exports.getPaginationParams = getPaginationParams;
const auth_1 = require("@/lib/auth");
const prisma_1 = require("@/lib/prisma");
const server_1 = require("next/server");
async function requireAuth() {
    const session = await (0, auth_1.auth)();
    if (!session?.user) {
        throw new Error('Unauthorized');
    }
    return session.user;
}
async function requireRole(...roles) {
    const session = await (0, auth_1.auth)();
    const userRole = session?.user?.role;
    if (!userRole || !roles.includes(userRole)) {
        throw new Error('Forbidden');
    }
    return session.user;
}
async function isAdmin() {
    const session = await (0, auth_1.auth)();
    return session?.user?.role === 'OVERALL_ADMIN';
}
async function isCourseAdminOrAbove() {
    const session = await (0, auth_1.auth)();
    const role = session?.user?.role;
    return role === 'OVERALL_ADMIN' || role === 'COURSE_ADMIN';
}
async function isSessionHostOrAbove() {
    const session = await (0, auth_1.auth)();
    const role = session?.user?.role;
    return role === 'OVERALL_ADMIN' || role === 'COURSE_ADMIN' || role === 'SESSION_HOST';
}
function hasPermission(userRole, requiredRole) {
    const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    return requiredRoles.includes(userRole);
}
async function canManageCourse(courseId, userId) {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: userId },
    });
    if (!user)
        return false;
    if (user.role === 'OVERALL_ADMIN')
        return true;
    if (user.role !== 'COURSE_ADMIN')
        return false;
    // Check if user is assigned as course admin for this course
    const courseAdmin = await prisma_1.prisma.courseAdmin.findUnique({
        where: {
            courseId_userId: {
                courseId,
                userId,
            },
        },
    });
    return !!courseAdmin;
}
async function canHostSession(sessionId, userId) {
    const session = await prisma_1.prisma.session.findUnique({
        where: { id: sessionId },
    });
    if (!session)
        return false;
    return session.hostId === userId;
}
async function createErrorResponse(error, status = 500) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return server_1.NextResponse.json({ success: false, error: message }, { status });
}
async function createSuccessResponse(data, status = 200) {
    return server_1.NextResponse.json({ success: true, data }, { status });
}
class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}
exports.ApiError = ApiError;
function calculateProgress(progress) {
    const weights = {
        sessionProgressPercent: 0.25,
        videoWatchPercent: 0.25,
        assignmentScorePercent: 0.2,
        assessmentScorePercent: 0.2,
        attendancePercent: 0.1,
    };
    let total = 0;
    let count = 0;
    for (const [key, weight] of Object.entries(weights)) {
        if (progress[key] !== undefined) {
            total += progress[key] * weight;
            count++;
        }
    }
    return count > 0 ? Math.round(total) : 0;
}
function getPaginationParams(page, limit) {
    const p = Math.max(1, page || 1);
    const l = Math.min(100, limit || 10);
    return {
        page: p,
        limit: l,
        skip: (p - 1) * l,
    };
}
