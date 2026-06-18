import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

interface RouteParams {
  params: {
    sessionId: string;
  };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const session = await db.session.findUnique({
      where: { id: params.sessionId },
      include: {
        module: {
          include: {
            course: true,
          },
        },
        video: true,
        assignments: true,
        assessments: {
          include: {
            mcqQuestions: true,
            descriptiveQuestions: true,
          },
        },
        host: true,
      },
    });

    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: session }, { status: 200 });
  } catch (error) {
    console.error('Get session error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const authSession = await auth();
    if (!authSession?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (authSession.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN' && userRole !== 'SESSION_HOST') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, date, hostId } = body;

    const session = await db.session.update({
      where: { id: params.sessionId },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(date && { date: new Date(date) }),
        ...(hostId !== undefined && { hostId: hostId || null }),
      },
    });

    return NextResponse.json(
      { success: true, data: session, message: 'Session updated successfully' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Update session error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const authSession = await auth();
    if (!authSession?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (authSession.user as any).role as Role;
    if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await db.session.delete({
      where: { id: params.sessionId },
    });

    return NextResponse.json(
      { success: true, message: 'Session deleted successfully' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Delete session error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
