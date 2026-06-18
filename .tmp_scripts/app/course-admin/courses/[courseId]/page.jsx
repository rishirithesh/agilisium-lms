"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CourseAdminCourseDetailPage;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const navigation_1 = require("next/navigation");
const course_detail_manager_1 = __importDefault(require("@/components/course-admin/course-detail-manager"));
const video_upload_form_1 = __importDefault(require("@/components/video/video-upload-form"));
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const link_1 = __importDefault(require("next/link"));
async function CourseAdminCourseDetailPage({ params }) {
    const course = await db_1.db.course.findUnique({
        where: { id: params.courseId },
    });
    if (!course) {
        (0, navigation_1.notFound)();
    }
    const courseSessions = await db_1.db.session.findMany({
        where: {
            courseId: params.courseId,
        },
        orderBy: { date: 'asc' },
        select: {
            id: true,
            title: true,
            date: true,
            course: {
                select: {
                    name: true,
                },
            },
        },
    });
    return (<div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
          <p className="text-sm text-muted-foreground">Review course metadata, update attributes, and manage module structure.</p>
        </div>
        <button_1.Button asChild>
          <link_1.default href="/course-admin/courses">Back to list</link_1.default>
        </button_1.Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <card_1.Card className="bg-white p-6">
          <card_1.CardHeader>
            <card_1.CardTitle>Course summary</card_1.CardTitle>
            <card_1.CardDescription>Core training information</card_1.CardDescription>
          </card_1.CardHeader>
          <card_1.CardContent>
            <div className="space-y-3 text-sm text-slate-700">
              <div>
                <div className="font-semibold">Description</div>
                <p className="text-sm text-slate-600">{course.description}</p>
              </div>
              <div>
                <div className="font-semibold">Dates</div>
                <p className="text-sm text-slate-600">{course.startDate.toDateString()} - {course.endDate.toDateString()}</p>
              </div>
              <div>
                <div className="font-semibold">Access code</div>
                <p className="text-sm text-slate-600">{course.passwordCode}</p>
              </div>
            </div>
          </card_1.CardContent>
        </card_1.Card>

        <card_1.Card className="bg-white p-6">
          <card_1.CardHeader>
            <card_1.CardTitle>Course activity</card_1.CardTitle>
            <card_1.CardDescription>Current session and enrollment totals</card_1.CardDescription>
          </card_1.CardHeader>
          <card_1.CardContent className="space-y-4 text-sm text-slate-700">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-semibold">Sessions</div>
              <div>{courseSessions.length}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-semibold">Learning pathways</div>
              <div>Sessions organized by date are listed above.</div>
            </div>
          </card_1.CardContent>
        </card_1.Card>
      </div>

      <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
        <div>
          <h2 className="text-2xl font-semibold">Session recordings</h2>
          <p className="text-sm text-muted-foreground">Upload or replace session videos for this course.</p>
        </div>
        {courseSessions.length > 0 ? (<video_upload_form_1.default sessions={courseSessions.map((session) => ({
                id: session.id,
                title: `${session.title} — ${new Date(session.date).toLocaleDateString()} (${session.course.name})`,
            }))}/>) : (<div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
            No sessions are available yet. Create a session before uploading recordings.
          </div>)}
      </section>

      <course_detail_manager_1.default course={course}/>
    </div>);
}
