"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.PATCH = PATCH;
exports.DELETE = DELETE;
const server_1 = require("next/server");
async function GET(req, { params }) {
    return server_1.NextResponse.json({
        success: false,
        error: 'Deprecated API endpoint',
        message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Query sessions directly instead.',
        migrateToUrl: '/api/sessions?courseId=<courseId>',
    }, { status: 410 });
}
async function PATCH(req, { params }) {
    return server_1.NextResponse.json({
        success: false,
        error: 'Deprecated API endpoint',
        message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Update sessions directly instead.',
        migrateToUrl: '/api/sessions/<sessionId>',
    }, { status: 410 });
}
async function DELETE(req, { params }) {
    return server_1.NextResponse.json({
        success: false,
        error: 'Deprecated API endpoint',
        message: 'Module API endpoints have been deprecated as of LMS v2.0. The Module model has been removed. Delete sessions directly instead.',
        migrateToUrl: '/api/sessions/<sessionId>',
    }, { status: 410 });
}
