"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = StudentDashboardPage;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const auth_1 = require("@/lib/auth");
const link_1 = __importDefault(require("next/link"));
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const progress_1 = require("@/components/ui/progress");
const lucide_react_1 = require("lucide-react");
const date_fns_1 = require("date-fns");
exports.dynamic = 'force-dynamic';
async function StudentDashboardPage() {
    const sessionUser = await (0, auth_1.auth)();
    const userId = sessionUser?.user?.id;
    if (!userId) {
        return (<div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-12 text-center">
        <h2 className="text-2xl font-semibold">Authentication required</h2>
        <p className="mt-3 text-sm text-slate-600">Please sign in again to access your student dashboard.</p>
      </div>);
    }
    const enrollments = await db_1.db.courseEnrollment.findMany({
        where: { studentId: userId },
        include: {
            course: {
                include: {
                    sessions: {
                        include: { video: true }
                    },
                    certificates: {
                        where: { studentId: userId }
                    }
                }
            }
        }
    });
    return (<div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {sessionUser?.user?.name}</h1>
        <p className="text-sm text-muted-foreground">Monitor technical learning trajectories, watch required session records, and unlock qualification credentials.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {enrollments.map((enr) => {
            const course = enr.course;
            // Compute crude progress based on completed video assets out of total available
            let totalVideos = 0;
            const sessions = (course.sessions ?? []);
            sessions.forEach((s) => { if (s.video)
                totalVideos++; });
            const isCertified = course.certificates.length > 0;
            const progressValue = isCertified ? 100 : (totalVideos > 0 ? 50 : 0);
            return (<card_1.Card key={enr.id} className="flex flex-col justify-between">
              <card_1.CardHeader>
                <card_1.CardTitle className="text-lg line-clamp-1">{course.name}</card_1.CardTitle>
                <card_1.CardDescription className="text-xs line-clamp-2">{course.description}</card_1.CardDescription>
              </card_1.CardHeader>
              <card_1.CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">Track Completion</span>
                    <span>{progressValue}%</span>
                  </div>
                  <progress_1.Progress value={progressValue} className="h-1.5"/>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                  <lucide_react_1.Calendar className="h-4 w-4"/>
                  <span>Ends {(0, date_fns_1.format)(new Date(course.endDate), 'MMM dd, yyyy')}</span>
                </div>
              </card_1.CardContent>
              <card_1.CardFooter className="bg-slate-50/50 border-t p-4 rounded-b-xl flex justify-between items-center">
                {isCertified ? (<span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded flex items-center gap-1">
                    <lucide_react_1.Award className="h-3.5 w-3.5"/> Qualified
                  </span>) : (<span className="text-xs text-amber-600 font-medium">In Progress</span>)}
                <button_1.Button asChild size="sm">
                  <link_1.default href={`/student/courses/${course.id}`}>
                    Enter Track <lucide_react_1.ChevronRight className="ml-1 h-4 w-4"/>
                  </link_1.default>
                </button_1.Button>
              </card_1.CardFooter>
            </card_1.Card>);
        })}

        {enrollments.length === 0 && (<div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-xs text-muted-foreground">
            No active educational course paths matched to your corporate account. Visit the Catalog tab to enroll.
          </div>)}
      </div>
    </div>);
}
