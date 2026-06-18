"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = SessionHostAttendancePage;
const react_1 = __importDefault(require("react"));
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const navigation_1 = require("next/navigation");
const manual_attendance_manager_1 = __importDefault(require("@/components/attendance/manual-attendance-manager"));
const card_1 = require("@/components/ui/card");
const lucide_react_1 = require("lucide-react");
exports.dynamic = 'force-dynamic';
async function SessionHostAttendancePage() {
    const sessionUser = await (0, auth_1.auth)();
    if (!sessionUser?.user) {
        (0, navigation_1.redirect)('/login');
    }
    const hostSessions = await db_1.db.session.findMany({
        where: { hostId: sessionUser.user.id },
        orderBy: { date: 'asc' },
        select: {
            id: true,
            title: true,
            date: true,
            course: {
                select: { id: true, name: true },
            },
        },
    });
    const uniqueCourses = Array.from(new Map(hostSessions.map((session) => [session.course.id, session.course])).values());
    const initialCourseId = uniqueCourses[0]?.id ?? '';
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance Register</h1>
        <p className="text-sm text-muted-foreground">Mark attendance manually for enrolled learners in your hosted sessions.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-muted-foreground">
            <lucide_react_1.ClipboardSignature className="h-5 w-5"/>
            <span>Your hosted sessions</span>
          </div>
          {hostSessions.length > 0 ? (<div className="grid gap-4">
              {hostSessions.map((session) => (<card_1.Card key={session.id}>
                  <card_1.CardHeader>
                    <card_1.CardTitle>{session.title}</card_1.CardTitle>
                    <card_1.CardDescription>{session.course.name}</card_1.CardDescription>
                  </card_1.CardHeader>
                  <card_1.CardContent className="text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <lucide_react_1.CalendarDays className="h-4 w-4"/>
                      <span>{new Date(session.date).toLocaleString()}</span>
                    </div>
                  </card_1.CardContent>
                </card_1.Card>))}
            </div>) : (<div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
              No sessions are currently scheduled for your host profile.
            </div>)}
        </section>

        <manual_attendance_manager_1.default initialCourseId={initialCourseId} courses={uniqueCourses}/>
      </div>
    </div>);
}
