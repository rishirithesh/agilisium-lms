"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const server_1 = require("next/server");
const storage_1 = require("@/lib/storage");
async function GET(req, { params }) {
    try {
        const session = await (0, auth_1.auth)();
        if (!session?.user) {
            return server_1.NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const video = await db_1.db.video.findUnique({
            where: { id: params.videoId },
            include: {
                session: {
                    include: {
                        host: true,
                        course: { include: { enrollments: true } },
                    },
                },
            },
        });
        if (!video) {
            return server_1.NextResponse.json({ success: false, error: 'Video not found' }, { status: 404 });
        }
        // Check if video is expired
        if (new Date() > video.expiresAt) {
            return server_1.NextResponse.json({ success: false, error: 'Video has expired' }, { status: 410 });
        }
        // Check access - student must be enrolled
        const userRole = session.user.role;
        if (userRole === 'STUDENT') {
            const isEnrolled = video.session.course.enrollments.some((e) => e.studentId === session.user.id);
            if (!isEnrolled) {
                return server_1.NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
            }
        }
        else if (userRole === 'SESSION_HOST') {
            // Session Host can only access videos for sessions they host
            if (video.session.hostId !== session.user.id) {
                return server_1.NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
            }
        }
        else if (userRole === 'COURSE_ADMIN') {
            // Course Admin can access videos for courses they manage
            const courseAdmin = await db_1.db.courseAdmin.findUnique({
                where: {
                    courseId_userId: {
                        courseId: video.session.courseId,
                        userId: session.user.id,
                    },
                },
            });
            if (!courseAdmin) {
                return server_1.NextResponse.json({ success: false, error: 'You do not manage this course' }, { status: 403 });
            }
        }
        const downloadUrl = await (0, storage_1.getDownloadUrl)(video.storageKey, 3600); // 1 hour
        return server_1.NextResponse.json({
            success: true,
            data: {
                downloadUrl,
            },
        }, { status: 200 });
    }
    catch (error) {
        console.error('Get video error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
