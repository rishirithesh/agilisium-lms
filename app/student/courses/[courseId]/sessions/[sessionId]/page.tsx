import Link from 'next/link';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import { getDownloadUrl } from '@/lib/storage';
import { canAccessSession } from '@/lib/session-unlock';
import { VideoPlayer } from '@/components/course/video-player';
import AssignmentSubmissionForm from '@/components/student/assignment-submission-form';
import AssessmentSubmissionForm from '@/components/student/assessment-submission-form';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { CalendarDays } from 'lucide-react';

interface SessionVideoPageProps {
  params: {
    courseId: string;
    sessionId: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function SessionVideoPage({ params }: SessionVideoPageProps) {
  const userSession = await auth();
  if (!userSession?.user) {
    redirect('/login');
  }

  const sessionRecord = await db.session.findUnique({
    where: { id: params.sessionId },
    include: {
      module: { include: { course: { include: { enrollments: true } } } },
      host: true,
      video: true,
      assignments: {
        include: {
          submissions: {
            where: { studentId: userSession.user.id },
            take: 1,
          },
        },
      },
      assessments: {
        include: {
          mcqQuestions: true,
          descriptiveQuestions: true,
          submissions: {
            where: { studentId: userSession.user.id },
            take: 1,
          },
        },
      },
    },
  });

  if (!sessionRecord || sessionRecord.module.courseId !== params.courseId) {
    notFound();
  }

  const courseSessions = await db.session.findMany({
    where: { module: { courseId: params.courseId } },
    orderBy: { date: 'asc' },
    select: { id: true },
  });

  const currentSessionIndex = courseSessions.findIndex((session) => session.id === params.sessionId);
  const nextSessionId = currentSessionIndex >= 0 && currentSessionIndex < courseSessions.length - 1
    ? courseSessions[currentSessionIndex + 1].id
    : null;
  const previousSessionId = currentSessionIndex > 0
    ? courseSessions[currentSessionIndex - 1].id
    : null;

  const userRole = (userSession.user as any).role as string;
  const isEnrolled = sessionRecord.module.course.enrollments.some(
    (enrollment) => enrollment.studentId === userSession.user.id,
  );

  if (userRole === 'STUDENT' && !isEnrolled) {
    redirect(`/student/courses/${params.courseId}`);
  }

  if (userRole === 'STUDENT') {
    const accessible = await canAccessSession(params.sessionId, userSession.user.id);
    if (!accessible) {
      redirect(`/student/courses/${params.courseId}`);
    }
  }

  const videoExpired = sessionRecord.video ? new Date() > sessionRecord.video.expiresAt : false;
  const videoUrl = sessionRecord.video && !videoExpired ? `/api/videos/${sessionRecord.video.id}` : null;

  const assignmentItems = await Promise.all(
    sessionRecord.assignments.map(async (assignment) => {
      const assignmentUrl = await getDownloadUrl(assignment.storageKey, 3600);
      const submission = assignment.submissions.length > 0 ? assignment.submissions[0] : null;
      const submissionUrl = submission ? await getDownloadUrl(submission.storageKey, 3600) : undefined;
      return {
        id: assignment.id,
        assignmentId: assignment.id,
        title: assignment.title,
        description: assignment.description,
        expiresAt: assignment.expiresAt.toISOString(),
        fileName: assignment.storageKey.split('/').pop() ?? assignment.title,
        downloadUrl: assignmentUrl,
        submission: submission
          ? {
              id: submission.id,
              submittedAt: submission.submittedAt.toISOString(),
              downloadUrl: submissionUrl,
            }
          : undefined,
      };
    }),
  );

  const assessmentItems = sessionRecord.assessments.map((assessment) => ({
    id: assessment.id,
    assessmentId: assessment.id,
    title: assessment.title,
    expiresAt: assessment.expiresAt.toISOString(),
    mcqQuestions: assessment.mcqQuestions,
    descriptiveQuestions: assessment.descriptiveQuestions,
    submission: assessment.submissions.length > 0
      ? {
          submittedAt: assessment.submissions[0].createdAt.toISOString(),
          score: assessment.submissions[0].score,
          status: assessment.submissions[0].status,
        }
      : undefined,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{sessionRecord.title}</h1>
          <p className="text-sm text-muted-foreground">Session recording and playback for this course module.</p>
        </div>
        <Button asChild>
          <Link href={`/student/courses/${params.courseId}`}>Back to course</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{sessionRecord.module.course.name}</CardTitle>
          <CardDescription>{sessionRecord.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            <span>{new Date(sessionRecord.date).toLocaleString()}</span>
          </div>
          <div>
            Hosted by <strong>{sessionRecord.host.name}</strong>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {assignmentItems.length > 0 ? (
          <section className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h2 className="text-2xl font-semibold">Assignments</h2>
              <p className="mt-2 text-sm text-slate-600">Download and submit assignment deliverables for this session.</p>
            </div>
            <div className="space-y-4">
              {assignmentItems.map((assignment) => (
                <AssignmentSubmissionForm key={assignment.id} {...assignment} />
              ))}
            </div>
          </section>
        ) : null}

        {assessmentItems.length > 0 ? (
          <section className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h2 className="text-2xl font-semibold">Assessments</h2>
              <p className="mt-2 text-sm text-slate-600">Complete the assessment questions and submit your answers before the deadline.</p>
            </div>
            <div className="space-y-4">
              {assessmentItems.map((assessment) => (
                <AssessmentSubmissionForm key={assessment.id} {...assessment} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {(previousSessionId || nextSessionId) ? (
        <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">Move to the previous or next session in this course roadmap.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {previousSessionId ? (
              <Button asChild variant="outline">
                <Link href={`/student/courses/${params.courseId}/sessions/${previousSessionId}`}>
                  Previous session
                </Link>
              </Button>
            ) : null}
            {nextSessionId ? (
              <Button asChild>
                <Link href={`/student/courses/${params.courseId}/sessions/${nextSessionId}`}>
                  Next session
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {sessionRecord.video ? (
        videoExpired ? (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700">
            This recording has expired and is no longer available for streaming.
          </div>
        ) : videoUrl ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <VideoPlayer videoId={sessionRecord.video.id} videoUrl={videoUrl} />
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Preparing the recording link. If this message persists, contact the course administrator.
          </div>
        )
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          The session recording is still pending upload. Check back once the instructor publishes the video.
        </div>
      )}
    </div>
  );
}
