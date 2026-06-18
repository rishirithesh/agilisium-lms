import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { getPaginationParams } from '@/lib/permissions';
import { FEATURE_CONFIG } from '@/constants';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const sessionId = url.searchParams.get('sessionId');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const { skip } = getPaginationParams(page, limit);

    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'Session ID required' }, { status: 400 });
    }

    const sessionRecord = await db.session.findUnique({
      where: { id: sessionId },
      include: {
        module: { include: { course: { include: { enrollments: true } } } },
      },
    });

    if (!sessionRecord) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    const userRole = (session.user as any).role as string;
    if (userRole === 'STUDENT') {
      const isEnrolled = sessionRecord.module.course.enrollments.some(
        (enrollment) => enrollment.studentId === session.user.id,
      );
      if (!isEnrolled) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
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

    const [assessments, total] = await Promise.all([
      db.assessment.findMany({
        where: { sessionId },
        include: {
          mcqQuestions: true,
          descriptiveQuestions: true,
        },
        skip,
        take: limit,
      }),
      db.assessment.count({ where: { sessionId } }),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: assessments,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get assessments error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

const createAssessmentSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID'),
  title: z.string().min(2, 'Assessment title required'),
  questions: z
    .array(
      z.union([
        z.object({
          question: z.string().min(5, 'Question required'),
          options: z.array(z.string()).min(2, 'At least 2 options required'),
          correctIndex: z.number().int().min(0).optional(),
          marks: z.number().int().min(1).max(100),
        }),
        z.object({
          question: z.string().min(5, 'Question required'),
          expectedAnswer: z.string().min(10, 'Expected answer required'),
          marks: z.number().int().min(1).max(100),
        }),
      ]),
    )
    .min(1, 'At least one question required'),
});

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

    const body = await req.json();
    const validation = createAssessmentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.error.errors },
        { status: 400 },
      );
    }

    const { sessionId, title, questions } = validation.data;

    const sessionRecord = await db.session.findUnique({ where: { id: sessionId } });
    if (!sessionRecord) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    if (userRole === 'SESSION_HOST' && sessionRecord.hostId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + FEATURE_CONFIG.ASSESSMENT_EXPIRY_HOURS);

    const assessment = await db.assessment.create({
      data: {
        sessionId,
        title,
        expiresAt,
        mcqQuestions: {
          createMany: {
            data: questions
              .filter((q: any) => 'options' in q)
              .map((q: any) => ({
                question: q.question,
                options: q.options,
                correctIndex: q.correctIndex ?? 0,
                marks: q.marks,
              })),
          },
        },
        descriptiveQuestions: {
          createMany: {
            data: questions
              .filter((q: any) => 'expectedAnswer' in q)
              .map((q: any) => ({
                question: q.question,
                expectedAnswer: q.expectedAnswer,
                marks: q.marks,
              })),
          },
        },
      },
      include: {
        mcqQuestions: true,
        descriptiveQuestions: true,
      },
    });

    return NextResponse.json(
      { success: true, data: assessment, message: 'Assessment created successfully' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Create assessment error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
