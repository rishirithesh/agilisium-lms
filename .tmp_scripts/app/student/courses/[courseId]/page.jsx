"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = StudentCourseDetailPage;
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const navigation_1 = require("next/navigation");
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const course_enroll_form_1 = __importDefault(require("@/components/student/course-enroll-form"));
const course_session_timeline_1 = require("@/components/student/course-session-timeline");
const attendance_calendar_1 = require("@/components/course/attendance-calendar");
const lucide_react_1 = require("lucide-react");
async function StudentCourseDetailPage({ params }) {
    const session = await (0, auth_1.auth)();
    if (!session?.user) {
        (0, navigation_1.redirect)('/login');
    }
    const course = await db_1.db.course.findUnique({
        where: { id: params.courseId },
        include: {
            sessions: {
                include: {
                    video: true,
                    assignments: true,
                    assessments: true,
                },
                orderBy: { date: 'asc' },
            },
            enrollments: {
                where: { studentId: session.user.id },
            },
        },
    });
    if (!course) {
        (0, navigation_1.notFound)();
    }
    const studentAttendanceRecords = await db_1.db.attendanceRecord.findMany({
        where: {
            studentId: session.user.id,
            attendance: {
                attendanceCalendar: {
                    courseId: params.courseId,
                },
            },
        },
        include: {
            attendance: {
                include: {
                    attendanceCalendar: true,
                },
            },
        },
    });
    const attendanceMap = new Map();
    const attendancePriority = { present: 3, late: 2, absent: 1 };
    studentAttendanceRecords.forEach((record) => {
        const dateKey = record.attendance.attendanceCalendar.date.toISOString().slice(0, 10);
        const status = record.status.toLowerCase();
        const current = attendanceMap.get(dateKey);
        if (!current || attendancePriority[status] > attendancePriority[current]) {
            attendanceMap.set(dateKey, status);
        }
    });
    const attendanceRecords = Array.from(attendanceMap.entries()).map(([date, status]) => ({
        date,
        status,
    }));
    const enrolled = course.enrollments.length > 0;
    const sessionCount = course.sessions.length;
    const timelineSessions = course.sessions
        .map((session) => ({
        id: session.id,
        title: session.title,
        description: session.description,
        date: session.date,
        video: session.video ? { id: session.video.id } : null,
        assignments: session.assignments || [],
        assessments: session.assessments || [],
    }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());
    return (<div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
          <p className="text-sm text-muted-foreground">View course details and enroll to begin your learning track.</p>
        </div>
        <button_1.Button asChild>
          <link_1.default href="/student/courses">Back to catalog</link_1.default>
        </button_1.Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <lucide_react_1.GraduationCap className="h-4 w-4"/>
            Available training path
          </div>
          <div className="space-y-4">
            <div className="text-sm text-slate-600">{course.description}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Learning sessions</div>
                <div className="mt-2 text-lg font-semibold">{sessionCount}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Duration</div>
                <div className="mt-2 text-lg font-semibold">{Math.ceil((course.endDate.getTime() - course.startDate.getTime()) / (1000 * 60 * 60 * 24))} days</div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Start date</div>
              <div className="mt-2 text-sm text-slate-700">{course.startDate.toDateString()}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">End date</div>
              <div className="mt-2 text-sm text-slate-700">{course.endDate.toDateString()}</div>
            </div>
          </div>

          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <lucide_react_1.ClipboardList className="h-4 w-4"/> Course requirements
            </div>
            <p className="mt-2 text-sm text-slate-600">Complete all sessions and evaluations to earn certification for this learning program.</p>
          </div>
        </section>

        <aside className="space-y-6">
          <card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Action</card_1.CardTitle>
              <card_1.CardDescription>{enrolled ? 'You are enrolled in this course.' : 'Enter the access code to join.'}</card_1.CardDescription>
            </card_1.CardHeader>
            <card_1.CardContent>
              <course_enroll_form_1.default courseId={course.id} enrolled={enrolled}/>
            </card_1.CardContent>
          </card_1.Card>
          <card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Course details</card_1.CardTitle>
            </card_1.CardHeader>
            <card_1.CardContent>
              <div className="space-y-3 text-sm text-slate-600">
                <div>
                  <div className="font-semibold">Course duration</div>
                  <div>{course.startDate.toDateString()} — {course.endDate.toDateString()}</div>
                </div>
                <div>
                  <div className="font-semibold">Password code</div>
                  <div className="font-mono">-Get the Course Code from your Course Admin</div>
                </div>
              </div>
            </card_1.CardContent>
          </card_1.Card>
        </aside>
      </div>

      <section className="rounded-3xl border bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Attendance overview</h2>
            <p className="text-sm text-slate-600">This calendar reflects the attendance status recorded for you in this course.</p>
          </div>
        </div>
        {attendanceRecords.length > 0 ? (<div className="mt-6">
            <attendance_calendar_1.AttendanceCalendar records={attendanceRecords}/>
          </div>) : (<div className="mt-6 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500 text-center">
            No attendance records are available for you yet.
          </div>)}
      </section>

      <course_session_timeline_1.CourseSessionTimeline courseId={course.id} sessions={timelineSessions} enrolled={enrolled}/>
    </div>);
}
