"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const server_1 = require("next/server");
async function GET(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
        }
        return server_1.NextResponse.json({
            success: true,
            data: session.user,
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get current user error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
