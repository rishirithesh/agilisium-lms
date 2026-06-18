"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = IndexPage;
const auth_1 = require("@/lib/auth");
const navigation_1 = require("next/navigation");
async function IndexPage() {
    const session = await (0, auth_1.auth)();
    if (!session || !session.user) {
        (0, navigation_1.redirect)('/login');
    }
    const userRole = session.user.role;
    switch (userRole) {
        case 'OVERALL_ADMIN':
            (0, navigation_1.redirect)('/admin/dashboard');
        case 'COURSE_ADMIN':
            (0, navigation_1.redirect)('/course-admin/dashboard');
        case 'SESSION_HOST':
            (0, navigation_1.redirect)('/session-host/dashboard');
        case 'STUDENT':
        default:
            (0, navigation_1.redirect)('/student/dashboard');
    }
}
