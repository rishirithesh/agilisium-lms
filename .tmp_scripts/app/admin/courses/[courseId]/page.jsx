"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AdminCourseDetailPage;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const navigation_1 = require("next/navigation");
const card_1 = require("@/components/ui/card");
const lucide_react_1 = require("lucide-react");
async function AdminCourseDetailPage({ params }) {
    const course = await db_1.db.course.findUnique({
        where: { id: params.courseId },
        include: {
            sessions: {
                orderBy: { date: 'asc' },
            },
            enrollments: true,
        },
    });
    if (!course) {
        (0, navigation_1.notFound)();
    }
    return (<div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
          <p className="text-sm text-muted-foreground">Platform course detail view for administrators.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <lucide_react_1.BookOpen className="h-5 w-5"/>
            <span>Course metadata and structure details.</span>
          </div>
          <div className="space-y-4 text-sm text-slate-700">
            <div>
              <div className="font-semibold">Description</div>
              <div>{course.description}</div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Sessions</div>
                <div className="mt-2 text-lg font-semibold">{course.sessions.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Enrollments</div>
                <div className="mt-2 text-lg font-semibold">{course.enrollments.length}</div>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            {course.sessions.map((session) => (<card_1.Card key={session.id}>
                <card_1.CardHeader>
                  <card_1.CardTitle>{session.title}</card_1.CardTitle>
                  <card_1.CardDescription>{new Date(session.date).toLocaleDateString()}</card_1.CardDescription>
                </card_1.CardHeader>
                <card_1.CardContent className="space-y-2 text-sm text-slate-600">
                  <div>{session.description}</div>
                  <div className="flex items-center gap-2">
                    <lucide_react_1.CalendarDays className="h-4 w-4"/>
                    <span>Hosted by session {session.id}</span>
                  </div>
                </card_1.CardContent>
              </card_1.Card>))}
          </div>
        </section>

        <aside className="space-y-6">
          <card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Statistics</card_1.CardTitle>
            </card_1.CardHeader>
            <card_1.CardContent className="space-y-3 text-sm text-slate-700">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Total sessions</div>
                <div>{course.sessions.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Total enrollments</div>
                <div>{course.enrollments.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Current course id</div>
                <div className="text-xs text-slate-500 break-all">{course.id}</div>
              </div>
            </card_1.CardContent>
          </card_1.Card>
          <card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Useful actions</card_1.CardTitle>
            </card_1.CardHeader>
            <card_1.CardContent className="space-y-3 text-sm text-slate-700">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Create session</div>
                <div>Add a session once the course modules are finalized.</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Audit course</div>
                <div>Use admin tools to review enrollments, attendance, and certifications.</div>
              </div>
            </card_1.CardContent>
          </card_1.Card>
        </aside>
      </div>
    </div>);
}
