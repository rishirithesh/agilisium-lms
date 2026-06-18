"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const storage_1 = require("@/lib/storage");
const email_templates_1 = require("@/lib/email-templates");
const constants_1 = require("@/constants");
async function POST(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const formData = await req.formData();
        const file = formData.get('file');
        const sessionId = formData.get('sessionId');
        const title = formData.get('title');
        if (!file || !sessionId || !title) {
            return server_1.NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }
        const userRole = session.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        // Delete existing assignment if any
        const existingAssignment = await db_1.db.assignment.findFirst({
            where: { sessionId, title },
        });
        if (existingAssignment) {
            await (0, storage_1.deleteFile)(existingAssignment.storageKey);
            await db_1.db.assignment.delete({ where: { id: existingAssignment.id } });
        }
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + constants_1.FEATURE_CONFIG.ASSIGNMENT_EXPIRY_HOURS);
        const description = formData.get('description') || '';
        const buffer = await file.arrayBuffer();
        const storageKey = `assignments/${sessionId}/${Date.now()}-${file.name}`;
        await (0, storage_1.uploadFile)(storageKey, Buffer.from(buffer), file.type || 'application/octet-stream');
        const assignment = await db_1.db.assignment.create({
            data: {
                sessionId,
                title,
                description,
                storageKey,
                expiresAt,
            },
        });
        try {
            const sessionRecord = await db_1.db.session.findUnique({
                where: { id: sessionId },
            });
            if (sessionRecord) {
                const courseEnrollments = await db_1.db.courseEnrollment.findMany({
                    where: { courseId: sessionRecord.courseId },
                    include: { student: true },
                });
                for (const enrollment of courseEnrollments) {
                    try {
                        const course = await db_1.db.course.findUnique({ where: { id: sessionRecord.courseId } });
                        await (0, email_templates_1.sendTemplateEmail)(enrollment.student.email, 'assignmentReleased', enrollment.student.name, course?.name || 'Course', title, expiresAt);
                    }
                    catch (emailError) {
                        console.error('Failed to send assignment notification email:', emailError);
                    }
                }
            }
        }
        catch (error) {
            console.error('Assignment notification error:', error);
        }
        return server_1.NextResponse.json({ success: true, data: assignment, message: 'Assignment created successfully' }, { status: 201 });
    }
    catch (error) {
        console.error('Create assignment error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
