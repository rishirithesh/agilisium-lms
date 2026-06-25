import Link from 'next/link';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

interface TimelineSession {
  id: string;
  title: string;
  description: string;
  date: Date;
  video: { id: string } | null;
  assignments: { id: string }[];
  assessments: { id: string }[];
  accessible?: boolean;
  unlocked?: boolean;
  expired?: boolean;
  expiresAt?: Date | null;
}

interface CourseSessionTimelineProps {
  courseId: string;
  sessions: TimelineSession[];
  enrolled: boolean;
}

export function CourseSessionTimeline({ courseId, sessions, enrolled }: CourseSessionTimelineProps) {
  const now = new Date();
  const totalAssignments = sessions.reduce((count, session) => count + session.assignments.length, 0);
  const totalAssessments = sessions.reduce((count, session) => count + session.assessments.length, 0);

  return (
    <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Course timeline</p>
          <h2 className="text-2xl font-semibold tracking-tight">Track your upcoming sessions</h2>
          <p className="mt-2 text-sm text-slate-600">Sessions are displayed in chronological order. Enroll to unlock video recordings, assignments, and assessments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">{sessions.length} sessions</Badge>
          <Badge variant="secondary">{totalAssignments} assignments</Badge>
          <Badge variant="secondary">{totalAssessments} assessments</Badge>
        </div>
      </div>

      <div className="space-y-4">
        {sessions.length > 0 ? (
          sessions.map((session) => {
            const upcoming = session.date.getTime() > now.getTime();
            const accessible = session.accessible ?? false;
            const expired = session.expired ?? false;
            const locked = enrolled && !accessible && !expired;

            const statusBadge = !enrolled
              ? { label: 'Locked', variant: 'default' as const }
              : accessible
                ? { label: 'Available', variant: 'success' as const }
                : expired
                  ? { label: 'Expired', variant: 'warning' as const }
                  : { label: 'Locked', variant: 'warning' as const };

            return (
              <article key={session.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {format(session.date, 'EEEE, MMM d')}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold leading-tight text-slate-900">{session.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                    {session.video ? (
                      <Badge variant="secondary">Video ready</Badge>
                    ) : (
                      <Badge variant="default">Recording pending</Badge>
                    )}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-600">{session.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge variant={session.assignments.length > 0 ? 'success' : 'default'}>
                    {session.assignments.length} assignment{session.assignments.length === 1 ? '' : 's'}
                  </Badge>
                  <Badge variant={session.assessments.length > 0 ? 'success' : 'default'}>
                    {session.assessments.length} assessment{session.assessments.length === 1 ? '' : 's'}
                  </Badge>
                </div>

                <div className="mt-4 text-sm text-slate-600">
                  {enrolled ? (
                    accessible ? (
                      session.expiresAt ? `This session is unlocked until ${format(session.expiresAt, 'MMM d, yyyy')}.` : 'This session is available for you to review.'
                    ) : expired ? (
                      'This session access window has expired. Contact your administrator to request a reset.'
                    ) : (
                      'This session is locked until you complete the previous unlocked session.'
                    )
                  ) : (
                    'Enroll to unlock session content, watch recordings, and complete deadlines on time.'
                  )}
                </div>
                {enrolled && accessible && session.video ? (
                  <div className="mt-4">
                    <Link
                      href={`/student/courses/${courseId}/sessions/${session.id}`}
                      className="inline-flex items-center rounded-full bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Watch recording
                    </Link>
                  </div>
                ) : null}
              </article>
            );
          })
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            There are no scheduled sessions for this course yet.
          </div>
        )}
      </div>
    </section>
  );
}
