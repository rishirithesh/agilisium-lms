import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { deleteFile, uploadFile } from '@/lib/storage';
import { Role } from '@prisma/client';
import { sendTemplateEmail } from '@/lib/email-templates';
import { FEATURE_CONFIG } from '@/constants';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const sessionId = formData.get('sessionId') as string;
    const title = formData.get('title') as string;

    if (!file || !sessionId || !title) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const userRole = (session.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const sessionRecord = await db.session.findUnique({ where: { id: sessionId }, include: { module: true } });
    if (!sessionRecord) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    if (userRole === 'COURSE_ADMIN') {
      const courseAdmin = await db.courseAdmin.findUnique({
        where: {
          courseId_userId: {
            courseId: sessionRecord.module.courseId,
            userId: session.user.id,
          },
        },
      });

      if (!courseAdmin) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
    }

    // Delete existing assignment if any
    const existingAssignment = await db.assignment.findFirst({
      where: { sessionId, title },
    });

    if (existingAssignment) {
      await deleteFile(existingAssignment.storageKey);
      await db.assignment.delete({ where: { id: existingAssignment.id } });
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + FEATURE_CONFIG.ASSIGNMENT_EXPIRY_HOURS);

    const description = (formData.get('description') as string) || '';
    const buffer = await file.arrayBuffer();
    const safeFileName = encodeURIComponent(file.name || 'assignment');
    const storageKey = `assignments/${sessionId}/${Date.now()}-${safeFileName}`;
    await uploadFile(storageKey, Buffer.from(buffer), file.type || 'application/octet-stream');

    const assignment = await db.assignment.create({
      data: {
        sessionId,
        title,
        description,
        storageKey,
        expiresAt,
      },
    });

    try {
      const sessionRecord2 = await db.session.findUnique({ where: { id: sessionId }, include: { module: true } });

      if (sessionRecord2) {
        const courseEnrollments = await db.courseEnrollment.findMany({
          where: { courseId: sessionRecord2.module.courseId },
          include: { student: true },
        });

        for (const enrollment of courseEnrollments) {
          try {
            const course = await db.course.findUnique({ where: { id: sessionRecord2.module.courseId } });
            await sendTemplateEmail(
              enrollment.student.email,
              'assignmentReleased',
              enrollment.student.name,
              course?.name || 'Course',
              title,
              expiresAt,
            );
          } catch (emailError) {
            console.error('Failed to send assignment notification email:', emailError);
          }
        }
      }
    } catch (error) {
      console.error('Assignment notification error:', error);
    }

    return NextResponse.json(
      { success: true, data: assignment, message: 'Assignment created successfully' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Create assignment error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
