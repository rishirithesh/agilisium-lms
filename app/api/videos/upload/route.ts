import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { uploadFile, getDownloadUrl, deleteFile } from '@/lib/storage';
import { Role } from '@prisma/client';
import { sendTemplateEmail } from '@/lib/email-templates';

const FEATURE_CONFIG = {
  VIDEO_EXPIRY_DAYS: parseInt(process.env.VIDEO_EXPIRY_DAYS || '7'),
};

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const sessionId = formData.get('sessionId') as string;
    const title = formData.get('title') as string;

    if (!file || !sessionId || !title) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Check if session exists
    const sess = await db.session.findUnique({
      where: { id: sessionId },
      include: { module: { include: { course: true } } },
    });

    if (!sess) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    // Verify permissions
    if (userRole === 'SESSION_HOST') {
      // Session Host can only upload videos for sessions they host
      if (sess.hostId !== session.user.id) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
    } else if (userRole === 'COURSE_ADMIN') {
      // Course Admin can only upload videos for courses they manage
      const courseAdmin = await db.courseAdmin.findUnique({
        where: {
          courseId_userId: {
            courseId: sess.module.courseId,
            userId: session.user.id,
          },
        },
      });

      if (!courseAdmin) {
        return NextResponse.json({ success: false, error: 'You do not manage this course' }, { status: 403 });
      }
    }

    // Delete existing video if any
    const existingVideo = await db.video.findUnique({
      where: { sessionId },
    });

    if (existingVideo) {
      await deleteFile(existingVideo.storageKey);
      await db.video.delete({ where: { id: existingVideo.id } });
    }

    // Upload to storage
    const buffer = await file.arrayBuffer();
    const safeFileName = encodeURIComponent(file.name || 'upload');
    const storageKey = `videos/${sessionId}/${Date.now()}-${safeFileName}`;
    await uploadFile(storageKey, Buffer.from(buffer), file.type || 'application/octet-stream');

    // Calculate expiry date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + FEATURE_CONFIG.VIDEO_EXPIRY_DAYS);

    // Create video record
    const video = await db.video.create({
      data: {
        sessionId,
        storageKey,
        fileName: file.name,
        expiresAt,
      },
    });

    // Send notification to enrolled students
    const enrolledStudents = await db.courseEnrollment.findMany({
      where: { courseId: sess.module.courseId },
      include: { student: true },
    });

    for (const enrollment of enrolledStudents) {
      try {
        await sendTemplateEmail(
          enrollment.student.email,
          'videoUploaded',
          enrollment.student.name,
          sess.module.course.name,
          sess.title,
        );
      } catch (emailError) {
        console.error('Failed to send video notification email:', emailError);
      }
    }

    return NextResponse.json(
      { success: true, data: video, message: 'Video uploaded successfully' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Video upload error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
