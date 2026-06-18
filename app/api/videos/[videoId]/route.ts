import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getDownloadUrl } from '@/lib/storage';

interface RouteParams {
  params: {
    videoId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const video = await db.video.findUnique({
      where: { id: params.videoId },
      include: {
        session: {
          include: {
            host: true,
            module: { include: { course: { include: { enrollments: true } } } },
          },
        },
      },
    });

    if (!video) {
      return NextResponse.json({ success: false, error: 'Video not found' }, { status: 404 });
    }

    // Check if video is expired
    if (new Date() > video.expiresAt) {
      return NextResponse.json({ success: false, error: 'Video has expired' }, { status: 410 });
    }

    // Check access - student must be enrolled
    const userRole = (session.user as any).role as string;
    if (userRole === 'STUDENT') {
      const isEnrolled = video.session.module.course.enrollments.some((e) => e.studentId === session.user.id);
      if (!isEnrolled) {
        return NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
      }
    } else if (userRole === 'SESSION_HOST') {
      // Session Host can only access videos for sessions they host
      if (video.session.hostId !== session.user.id) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
    } else if (userRole === 'COURSE_ADMIN') {
      // Course Admin can access videos for courses they manage
      const courseAdmin = await db.courseAdmin.findUnique({
        where: {
          courseId_userId: {
            courseId: video.session.module.courseId,
            userId: session.user.id,
          },
        },
      });

      if (!courseAdmin) {
        return NextResponse.json({ success: false, error: 'You do not manage this course' }, { status: 403 });
      }
    }

    const downloadUrl = await getDownloadUrl(video.storageKey, 3600); // 1 hour

    return NextResponse.json(
      {
        success: true,
        data: {
          downloadUrl,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get video error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
