"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const storage_1 = require("@/lib/storage");
const email_templates_1 = require("@/lib/email-templates");
const FEATURE_CONFIG = {
    VIDEO_EXPIRY_DAYS: parseInt(process.env.VIDEO_EXPIRY_DAYS || '7'),
};
async function POST(req) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const userRole = session.user.role;
        if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
            return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }
        const formData = await req.formData();
        const file = formData.get('file');
        const sessionId = formData.get('sessionId');
        const title = formData.get('title');
        if (!file || !sessionId || !title) {
            return server_1.NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }
        // Check if session exists
        const sess = await db_1.db.session.findUnique({
            where: { id: sessionId },
            include: {
                course: true,
            },
        });
        if (!sess) {
            return server_1.NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
        }
        // Verify permissions
        if (userRole === 'SESSION_HOST') {
            // Session Host can only upload videos for sessions they host
            if (sess.hostId !== session.user.id) {
                return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
            }
        }
        else if (userRole === 'COURSE_ADMIN') {
            // Course Admin can only upload videos for courses they manage
            const courseAdmin = await db_1.db.courseAdmin.findUnique({
                where: {
                    courseId_userId: {
                        courseId: sess.courseId,
                        userId: session.user.id,
                    },
                },
            });
            if (!courseAdmin) {
                return server_1.NextResponse.json({ success: false, error: 'You do not manage this course' }, { status: 403 });
            }
        }
        // Delete existing video if any
        const existingVideo = await db_1.db.video.findUnique({
            where: { sessionId },
        });
        if (existingVideo) {
            await (0, storage_1.deleteFile)(existingVideo.storageKey);
            await db_1.db.video.delete({ where: { id: existingVideo.id } });
        }
        // Upload to storage
        const buffer = await file.arrayBuffer();
        const storageKey = `videos/${sessionId}/${Date.now()}-${file.name}`;
        await (0, storage_1.uploadFile)(storageKey, Buffer.from(buffer), file.type);
        // Calculate expiry date
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + FEATURE_CONFIG.VIDEO_EXPIRY_DAYS);
        // Create video record
        const video = await db_1.db.video.create({
            data: {
                sessionId,
                storageKey,
                fileName: file.name,
                expiresAt,
            },
        });
        // Send notification to enrolled students
        const enrolledStudents = await db_1.db.courseEnrollment.findMany({
            where: { courseId: sess.courseId },
            include: { student: true },
        });
        for (const enrollment of enrolledStudents) {
            try {
                await (0, email_templates_1.sendTemplateEmail)(enrollment.student.email, 'videoUploaded', enrollment.student.name, sess.course.name, sess.title);
            }
            catch (emailError) {
                console.error('Failed to send video notification email:', emailError);
            }
        }
        return server_1.NextResponse.json({ success: true, data: video, message: 'Video uploaded successfully' }, { status: 201 });
    }
    catch (error) {
        console.error('Video upload error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
