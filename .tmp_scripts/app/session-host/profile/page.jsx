"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = SessionHostProfilePage;
const react_1 = __importDefault(require("react"));
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const navigation_1 = require("next/navigation");
const profile_page_1 = require("@/components/profile/profile-page");
exports.dynamic = 'force-dynamic';
async function SessionHostProfilePage() {
    const session = await (0, auth_1.auth)();
    if (!session?.user) {
        (0, navigation_1.redirect)('/login');
    }
    const user = await db_1.db.user.findUnique({
        where: { id: session.user.id },
        include: {
            courseEnrollments: { include: { course: true } },
            certificates: { include: { course: true } },
            hostedSessions: {
                include: {
                    course: true,
                },
            },
        },
    });
    if (!user) {
        (0, navigation_1.redirect)('/login');
    }
    return <profile_page_1.ProfilePageContent user={user}/>;
}
