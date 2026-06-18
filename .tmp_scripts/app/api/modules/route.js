"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
const server_1 = require("next/server");
// Module API endpoints are deprecated as of LMS v2.0
// The Module model has been removed from the data structure.
// Use Course → Session directly instead.
// Module endpoints will be fully removed in v2.1
async function GET(req) {
    return server_1.NextResponse.json({
        success: false,
        error: 'Deprecated API endpoint',
        message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Use /api/sessions with courseId instead.',
        migrateToUrl: '/api/sessions?courseId=<courseId>',
    }, { status: 410 });
}
async function POST(req) {
    return server_1.NextResponse.json({
        success: false,
        error: 'Deprecated API endpoint',
        message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Create sessions directly using /api/sessions instead.',
        migrateToUrl: '/api/sessions',
    }, { status: 410 });
}
