"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseSessionTimeline = CourseSessionTimeline;
const link_1 = __importDefault(require("next/link"));
const date_fns_1 = require("date-fns");
const badge_1 = require("@/components/ui/badge");
function CourseSessionTimeline({ courseId, sessions, enrolled }) {
    const now = new Date();
    const totalAssignments = sessions.reduce((count, session) => count + session.assignments.length, 0);
    const totalAssessments = sessions.reduce((count, session) => count + session.assessments.length, 0);
    return (<section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Course timeline</p>
          <h2 className="text-2xl font-semibold tracking-tight">Track your upcoming sessions</h2>
          <p className="mt-2 text-sm text-slate-600">Sessions are displayed in chronological order. Enroll to unlock video recordings, assignments, and assessments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <badge_1.Badge variant="secondary">{sessions.length} sessions</badge_1.Badge>
          <badge_1.Badge variant="secondary">{totalAssignments} assignments</badge_1.Badge>
          <badge_1.Badge variant="secondary">{totalAssessments} assessments</badge_1.Badge>
        </div>
      </div>

      <div className="space-y-4">
        {sessions.length > 0 ? (sessions.map((session) => {
            const upcoming = session.date.getTime() > now.getTime();
            return (<article key={session.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {(0, date_fns_1.format)(session.date, 'EEEE, MMM d')}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold leading-tight text-slate-900">{session.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <badge_1.Badge variant={upcoming ? 'warning' : 'success'}>
                      {upcoming ? 'Upcoming' : 'Available'}
                    </badge_1.Badge>
                    {session.video ? (<badge_1.Badge variant="secondary">Video ready</badge_1.Badge>) : (<badge_1.Badge variant="default">Recording pending</badge_1.Badge>)}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-600">{session.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <badge_1.Badge variant={session.assignments.length > 0 ? 'success' : 'default'}>
                    {session.assignments.length} assignment{session.assignments.length === 1 ? '' : 's'}
                  </badge_1.Badge>
                  <badge_1.Badge variant={session.assessments.length > 0 ? 'success' : 'default'}>
                    {session.assessments.length} assessment{session.assessments.length === 1 ? '' : 's'}
                  </badge_1.Badge>
                </div>

                <div className="mt-4 text-sm text-slate-600">
                  {enrolled ? ('This session is part of your active course roadmap. You can access materials once available.') : ('Enroll to unlock session content, watch recordings, and complete deadlines on time.')}
                </div>
                {enrolled && session.video ? (<div className="mt-4">
                    <link_1.default href={`/student/courses/${courseId}/sessions/${session.id}`} className="inline-flex items-center rounded-full bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
                      Watch recording
                    </link_1.default>
                  </div>) : null}
              </article>);
        })) : (<div className="rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            There are no scheduled sessions for this course yet.
          </div>)}
      </div>
    </section>);
}
