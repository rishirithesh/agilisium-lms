"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = SessionVideoPage;
const link_1 = __importDefault(require("next/link"));
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const navigation_1 = require("next/navigation");
const storage_1 = require("@/lib/storage");
const video_player_1 = require("@/components/course/video-player");
const assignment_submission_form_1 = __importDefault(require("@/components/student/assignment-submission-form"));
const assessment_submission_form_1 = __importDefault(require("@/components/student/assessment-submission-form"));
const button_1 = require("@/components/ui/button");
const card_1 = require("@/components/ui/card");
const lucide_react_1 = require("lucide-react");
exports.dynamic = 'force-dynamic';
async function SessionVideoPage({ params }) {
    const userSession = await (0, auth_1.auth)();
    if (!userSession?.user) {
        (0, navigation_1.redirect)('/login');
    }
    const sessionRecord = await db_1.db.session.findUnique({
        where: { id: params.sessionId },
        include: {
            course: {
                include: {
                    enrollments: true,
                },
            },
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
    if (!sessionRecord || sessionRecord.courseId !== params.courseId) {
        (0, navigation_1.notFound)();
    }
    const userRole = userSession.user.role;
    const isEnrolled = sessionRecord.course.enrollments.some((enrollment) => enrollment.studentId === userSession.user.id);
    if (userRole === 'STUDENT' && !isEnrolled) {
        (0, navigation_1.redirect)(`/student/courses/${params.courseId}`);
    }
    const videoExpired = sessionRecord.video ? new Date() > sessionRecord.video.expiresAt : false;
    const videoUrl = sessionRecord.video && !videoExpired ? `/api/videos/${sessionRecord.video.id}` : null;
    const assignmentItems = await Promise.all(sessionRecord.assignments.map(async (assignment) => {
        const assignmentUrl = await (0, storage_1.getDownloadUrl)(assignment.storageKey, 3600);
        const submission = assignment.submissions.length > 0 ? assignment.submissions[0] : null;
        const submissionUrl = submission ? await (0, storage_1.getDownloadUrl)(submission.storageKey, 3600) : undefined;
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
    }));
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
    return (<div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{sessionRecord.title}</h1>
          <p className="text-sm text-muted-foreground">Session recording and playback for this course module.</p>
        </div>
        <button_1.Button asChild>
          <link_1.default href={`/student/courses/${params.courseId}`}>Back to course</link_1.default>
        </button_1.Button>
      </div>

      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle>{sessionRecord.course.name}</card_1.CardTitle>
          <card_1.CardDescription>{sessionRecord.description}</card_1.CardDescription>
        </card_1.CardHeader>
        <card_1.CardContent className="space-y-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <lucide_react_1.CalendarDays className="h-4 w-4"/>
            <span>{new Date(sessionRecord.date).toLocaleString()}</span>
          </div>
          <div>
            Hosted by <strong>{sessionRecord.host.name}</strong>
          </div>
        </card_1.CardContent>
      </card_1.Card>

      <div className="space-y-6">
        {assignmentItems.length > 0 ? (<section className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h2 className="text-2xl font-semibold">Assignments</h2>
              <p className="mt-2 text-sm text-slate-600">Download and submit assignment deliverables for this session.</p>
            </div>
            <div className="space-y-4">
              {assignmentItems.map((assignment) => (<assignment_submission_form_1.default key={assignment.id} {...assignment}/>))}
            </div>
          </section>) : null}

        {assessmentItems.length > 0 ? (<section className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h2 className="text-2xl font-semibold">Assessments</h2>
              <p className="mt-2 text-sm text-slate-600">Complete the assessment questions and submit your answers before the deadline.</p>
            </div>
            <div className="space-y-4">
              {assessmentItems.map((assessment) => (<assessment_submission_form_1.default key={assessment.id} {...assessment}/>))}
            </div>
          </section>) : null}
      </div>

      {sessionRecord.video ? (videoExpired ? (<div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700">
            This recording has expired and is no longer available for streaming.
          </div>) : videoUrl ? (<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <video_player_1.VideoPlayer videoId={sessionRecord.video.id} videoUrl={videoUrl}/>
          </div>) : (<div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Preparing the recording link. If this message persists, contact the course administrator.
          </div>)) : (<div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          The session recording is still pending upload. Check back once the instructor publishes the video.
        </div>)}
    </div>);
}
