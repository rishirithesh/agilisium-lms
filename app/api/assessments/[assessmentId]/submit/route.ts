import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { refreshSessionProgressForStudent } from '@/actions/progress';
import { NextResponse } from 'next/server';

interface RouteParams {
  params: {
    assessmentId: string;
  };
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const assessment = await db.assessment.findUnique({
      where: { id: params.assessmentId },
      include: {
        mcqQuestions: true,
        descriptiveQuestions: true,
        session: {
          include: {
            module: { include: { course: { include: { enrollments: true } } } },
          },
        },
      },
    });

    if (!assessment) {
      return NextResponse.json({ success: false, error: 'Assessment not found' }, { status: 404 });
    }

    // Check enrollment
    const isEnrolled = assessment.session.module.course.enrollments.some((e) => e.studentId === session.user.id);
    if (!isEnrolled) {
      return NextResponse.json({ success: false, error: 'Not enrolled in this course' }, { status: 403 });
    }

    // Check deadline
    if (new Date() > assessment.expiresAt) {
      return NextResponse.json({ success: false, error: 'Assessment deadline has passed' }, { status: 410 });
    }

    const existingSubmission = await db.assessmentSubmission.findUnique({
      where: {
        assessmentId_studentId: {
          assessmentId: params.assessmentId,
          studentId: session.user.id,
        },
      },
    });

    if (existingSubmission) {
      return NextResponse.json({ success: false, error: 'You have already submitted this assessment' }, { status: 409 });
    }

    const body = await req.json();
    const answers = typeof body?.answers === 'object' && body.answers !== null ? body.answers : null;

    if (!answers || Object.keys(answers).length === 0) {
      return NextResponse.json({ success: false, error: 'No answers provided' }, { status: 400 });
    }

    let score = 0;
    let totalMarks = 0;
    const normalizedAnswers: Record<string, string | number> = {};

    for (const question of assessment.mcqQuestions) {
      totalMarks += question.marks;
      const rawAnswer = answers[question.id];
      const answerIndex = typeof rawAnswer === 'number' ? rawAnswer : typeof rawAnswer === 'string' ? Number(rawAnswer) : NaN;

      if (!Number.isInteger(answerIndex) || answerIndex < 0) {
        return NextResponse.json({ success: false, error: `Missing or invalid answer for question: ${question.question}` }, { status: 400 });
      }

      normalizedAnswers[question.id] = answerIndex;
      if (answerIndex === question.correctIndex) {
        score += question.marks;
      }
    }

    for (const question of assessment.descriptiveQuestions) {
      totalMarks += question.marks;
      const rawAnswer = answers[question.id];
      const answerText = typeof rawAnswer === 'string' ? rawAnswer.trim() : '';

      if (!answerText) {
        return NextResponse.json({ success: false, error: `Missing answer for descriptive question: ${question.question}` }, { status: 400 });
      }

      normalizedAnswers[question.id] = answerText;
    }

    const submission = await db.assessmentSubmission.create({
      data: {
        assessmentId: params.assessmentId,
        studentId: session.user.id,
        answers: normalizedAnswers,
        score,
        status: assessment.descriptiveQuestions.length > 0 ? 'PENDING' : 'EVALUATED',
        evaluatedAt: assessment.descriptiveQuestions.length > 0 ? undefined : new Date(),
      },
    });

    await refreshSessionProgressForStudent(assessment.sessionId, session.user.id);

    return NextResponse.json(
      {
        success: true,
        data: {
          ...submission,
          totalMarks,
          percentage: Math.round((score / totalMarks) * 100),
        },
        message: 'Assessment submitted successfully',
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Submit assessment error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
