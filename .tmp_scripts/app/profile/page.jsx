"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = ProfilePage;
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
const auth_1 = require("@/lib/auth");
const db_1 = require("@/lib/db");
const navigation_1 = require("next/navigation");
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const lucide_react_1 = require("lucide-react");
exports.dynamic = 'force-dynamic';
async function ProfilePage() {
    const session = await (0, auth_1.auth)();
    if (!session?.user) {
        (0, navigation_1.redirect)('/login');
    }
    const user = await db_1.db.user.findUnique({
        where: { id: session.user.id },
        include: {
            courseEnrollments: { include: { course: true } },
            certificates: { include: { course: true } },
            hostedSessions: {
                include: {
                    course: true,
                },
            },
        },
    });
    if (!user) {
        (0, navigation_1.redirect)('/login');
    }
    return (<div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile Overview</h1>
          <p className="text-sm text-muted-foreground">Your authenticated LMS account details and role-based activity summaries.</p>
        </div>
        <button_1.Button asChild>
          <link_1.default href="/">Return Home</link_1.default>
        </button_1.Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_0.9fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <lucide_react_1.User className="h-5 w-5 text-primary"/>
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <card_1.Card>
              <card_1.CardHeader>
                <card_1.CardTitle className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Role</card_1.CardTitle>
              </card_1.CardHeader>
              <card_1.CardContent>
                <div className="text-lg font-semibold">{user.role.replace('_', ' ')}</div>
              </card_1.CardContent>
            </card_1.Card>
            <card_1.Card>
              <card_1.CardHeader>
                <card_1.CardTitle className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Member since</card_1.CardTitle>
              </card_1.CardHeader>
              <card_1.CardContent>
                <div className="text-lg font-semibold">{new Date(user.createdAt).toDateString()}</div>
              </card_1.CardContent>
            </card_1.Card>
          </div>

          <div className="space-y-4 text-sm text-slate-700">
            <p>
              This page shows your current authenticated profile details. Use the navigation sidebar to access role-specific dashboards, course tools, and platform administration areas.
            </p>
            {user.role === 'STUDENT' && (<p className="text-slate-600">
                As a student, enroll in published pathways from the catalog and complete courses to earn certificates.
              </p>)}
            {user.role === 'SESSION_HOST' && (<p className="text-slate-600">
                As a session host, upload video recordings and register attendance for your assigned session events.
              </p>)}
            {user.role === 'COURSE_ADMIN' && (<p className="text-slate-600">
                As a course administrator, manage curriculum, create course paths, and ensure student access to your learning programs.
              </p>)}
            {user.role === 'OVERALL_ADMIN' && (<p className="text-slate-600">
                As the overall administrator, manage user roles, review platform analytics, and maintain training operations.
              </p>)}
          </div>
        </section>

        <aside className="space-y-6">
          <card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Quick profile summary</card_1.CardTitle>
            </card_1.CardHeader>
            <card_1.CardContent className="space-y-3 text-sm text-slate-700">
              {user.courseEnrollments.length > 0 && (<div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-semibold flex items-center gap-2">
                    <lucide_react_1.GraduationCap className="h-4 w-4"/> Enrolled courses
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.courseEnrollments.length}</div>
                </div>)}

              {user.certificates.length > 0 && (<div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-semibold flex items-center gap-2">
                    <lucide_react_1.Award className="h-4 w-4"/> Certificates earned
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.certificates.length}</div>
                </div>)}

              {user.hostedSessions.length > 0 && (<div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-semibold flex items-center gap-2">
                    <lucide_react_1.Video className="h-4 w-4"/> Hosted sessions
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.hostedSessions.length}</div>
                </div>)}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold flex items-center gap-2">
                  <lucide_react_1.ShieldCheck className="h-4 w-4"/> Account status
                </div>
                <div className="mt-2 text-sm text-slate-600">Active internal user with access to role-based LMS experiences.</div>
              </div>
            </card_1.CardContent>
          </card_1.Card>

          <card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Recent activity</card_1.CardTitle>
            </card_1.CardHeader>
            <card_1.CardContent className="text-sm text-slate-700">
              {user.role === 'STUDENT' ? (<p>Continue learning by visiting the catalog and enrolling in your next pathway.</p>) : user.role === 'SESSION_HOST' ? (<p>Review your schedule and ensure the next session recordings and attendance sheets are ready.</p>) : user.role === 'COURSE_ADMIN' ? (<p>Check the course admin dashboard for content publishing and module management tools.</p>) : (<p>Use the admin panel to manage users, track platform activity, and verify certificate issuance.</p>)}
            </card_1.CardContent>
          </card_1.Card>
        </aside>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {user.courseEnrollments.length > 0 && (<card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Enrolled course</card_1.CardTitle>
              <card_1.CardDescription>{user.courseEnrollments[0].course.name}</card_1.CardDescription>
            </card_1.CardHeader>
          </card_1.Card>)}
        {user.certificates.length > 0 && (<card_1.Card>
            <card_1.CardHeader>
              <card_1.CardTitle>Latest certificate</card_1.CardTitle>
              <card_1.CardDescription>{user.certificates[0].course.name}</card_1.CardDescription>
            </card_1.CardHeader>
          </card_1.Card>)}
      </div>
    </div>);
}
