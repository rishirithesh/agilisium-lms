"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const server_1 = require("next/server");
async function POST(req) {
    try {
        await (0, auth_1.signOut)({ redirect: false });
        return server_1.NextResponse.json({ success: true, message: 'Logged out successfully' }, { status: 200 });
    }
    catch (error) {
        console.error('Logout error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Failed to logout' }, { status: 500 });
    }
}
