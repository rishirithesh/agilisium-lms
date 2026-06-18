import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

interface RouteParams {
  params: {
    courseId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const course = await db.course.findUnique({
      where: { id: params.courseId },
      include: {
        modules: {
          include: {
            sessions: {
              include: {
                video: true,
                assignments: true,
                assessments: true,
                host: true,
              },
              orderBy: { date: 'asc' },
            },
          },
          orderBy: { order: 'asc' },
        },
        enrollments: true,
        finalAssessment: {
          include: {
            mcqQuestions: true,
            descriptiveQuestions: true,
          },
        },
        studentProgress: {
          where: { studentId: session.user.id },
        },
        certificates: {
          where: { studentId: session.user.id },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }

    // Check access
    const userRole = (session.user as any).role;
    if (userRole === 'STUDENT') {
      const isEnrolled = course.enrollments.some((e) => e.studentId === session.user.id);
      if (!isEnrolled) {
        return NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
      }
    }

    return NextResponse.json({ success: true, data: course }, { status: 200 });
  } catch (error) {
    console.error('Get course error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, passwordCode, startDate, endDate, thumbnailUrl } = body;

    const course = await db.course.update({
      where: { id: params.courseId },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(passwordCode && { passwordCode }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(thumbnailUrl && { thumbnailUrl }),
      },
    });

    return NextResponse.json(
      { success: true, data: course, message: 'Course updated successfully' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Update course error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await db.course.delete({
      where: { id: params.courseId },
    });

    return NextResponse.json(
      { success: true, message: 'Course deleted successfully' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Delete course error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
