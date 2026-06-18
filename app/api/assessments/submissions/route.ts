import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role as Role;
    const url = new URL(req.url);
    const courseId = url.searchParams.get('courseId');
    const status = url.searchParams.get('status') || 'PENDING';

    const where: any = { status };

    if (userRole === 'STUDENT') {
      where.studentId = session.user.id;
    } else if (userRole === 'COURSE_ADMIN') {
      const adminCourses = await db.courseAdmin.findMany({
        where: { userId: session.user.id },
        select: { courseId: true },
      });
      const courseIds = adminCourses.map((entry) => entry.courseId);

      if (courseIds.length === 0) {
        return NextResponse.json({ success: true, data: [] }, { status: 200 });
      }

      where.assessment = {
        session: {
          courseId: courseId ? courseId : { in: courseIds },
        },
      };

      if (courseId && !courseIds.includes(courseId)) {
        return NextResponse.json({ success: true, data: [] }, { status: 200 });
      }
    } else if (userRole === 'SESSION_HOST') {
      where.assessment = {
        session: {
          hostId: session.user.id,
          ...(courseId ? { courseId } : {}),
        },
      };
    } else if (userRole === 'OVERALL_ADMIN') {
      if (courseId) {
        where.assessment = { session: { courseId } };
      }
    } else {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const submissions = await db.assessmentSubmission.findMany({
      where,
      include: {
        student: { select: { id: true, name: true, email: true } },
        assessment: {
          select: {
            id: true,
            title: true,
            sessionId: true,
            mcqQuestions: true,
            descriptiveQuestions: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ success: true, data: submissions }, { status: 200 });
  } catch (error) {
    console.error('List assessment submissions error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
