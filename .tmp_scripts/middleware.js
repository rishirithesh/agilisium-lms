"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const server_1 = require("next/server");
const auth_1 = require("@/lib/auth");
const roleHierarchies = {
    OVERALL_ADMIN: ['/admin', '/course-admin', '/session-host', '/student'],
    COURSE_ADMIN: ['/course-admin', '/session-host', '/student'],
    SESSION_HOST: ['/session-host', '/student'],
    STUDENT: ['/student'],
};
exports.default = (0, auth_1.auth)((req) => {
    const isLoggedIn = !!req.auth;
    const userRole = req.auth?.user?.role;
    const { nextUrl } = req;
    if (nextUrl.pathname === '/login' || nextUrl.pathname === '/register') {
        if (isLoggedIn) {
            return server_1.NextResponse.redirect(new URL(getHomeRedirect(userRole), nextUrl));
        }
        return server_1.NextResponse.next();
    }
    if (!isLoggedIn) {
        return server_1.NextResponse.redirect(new URL('/login', nextUrl));
    }
    const matchesPath = (paths) => paths.some((p) => nextUrl.pathname.startsWith(p));
    if (nextUrl.pathname.startsWith('/admin') && userRole !== 'OVERALL_ADMIN') {
        return server_1.NextResponse.redirect(new URL(getHomeRedirect(userRole), nextUrl));
    }
    if (nextUrl.pathname.startsWith('/course-admin') && !['OVERALL_ADMIN', 'COURSE_ADMIN'].includes(userRole)) {
        return server_1.NextResponse.redirect(new URL(getHomeRedirect(userRole), nextUrl));
    }
    if (nextUrl.pathname.startsWith('/session-host') && !['OVERALL_ADMIN', 'COURSE_ADMIN', 'SESSION_HOST'].includes(userRole)) {
        return server_1.NextResponse.redirect(new URL(getHomeRedirect(userRole), nextUrl));
    }
    return server_1.NextResponse.next();
});
function getHomeRedirect(role) {
    switch (role) {
        case 'OVERALL_ADMIN':
            return '/admin/dashboard';
        case 'COURSE_ADMIN':
            return '/course-admin/dashboard';
        case 'SESSION_HOST':
            return '/session-host/dashboard';
        default:
            return '/student/dashboard';
    }
}
exports.config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|verify-certificate).*)'],
};
