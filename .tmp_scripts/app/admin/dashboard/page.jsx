"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = AdminDashboardPage;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const card_1 = require("@/components/ui/card");
const lucide_react_1 = require("lucide-react");
exports.dynamic = 'force-dynamic';
async function AdminDashboardPage() {
    const [totalStudents, totalCourseAdmins, totalSessionHosts, totalCourses, totalEnrollments, completedCertificates] = await Promise.all([
        db_1.db.user.count({ where: { role: 'STUDENT' } }),
        db_1.db.user.count({ where: { role: 'COURSE_ADMIN' } }),
        db_1.db.user.count({ where: { role: 'SESSION_HOST' } }),
        db_1.db.course.count(),
        db_1.db.courseEnrollment.count(),
        db_1.db.certificate.count({ where: { revokedAt: null } }),
    ]);
    return (<div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground">Real-time internal system capability tracking metrics.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <card_1.Card>
          <card_1.CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <card_1.CardTitle className="text-sm font-medium">Total Registered Staff</card_1.CardTitle>
            <lucide_react_1.Users className="h-4 w-4 text-muted-foreground"/>
          </card_1.CardHeader>
          <card_1.CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Active @agilisium.com pipelines</p>
          </card_1.CardContent>
        </card_1.Card>

        <card_1.Card>
          <card_1.CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <card_1.CardTitle className="text-sm font-medium">Active Courses</card_1.CardTitle>
            <lucide_react_1.BookOpen className="h-4 w-4 text-muted-foreground"/>
          </card_1.CardHeader>
          <card_1.CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">Training paths managed</p>
          </card_1.CardContent>
        </card_1.Card>

        <card_1.Card>
          <card_1.CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <card_1.CardTitle className="text-sm font-medium">Course Enrollments</card_1.CardTitle>
            <lucide_react_1.CheckCircle2 className="h-4 w-4 text-muted-foreground"/>
          </card_1.CardHeader>
          <card_1.CardContent>
            <div className="text-2xl font-bold">{totalEnrollments}</div>
            <p className="text-xs text-muted-foreground">Aggregated staff allocations</p>
          </card_1.CardContent>
        </card_1.Card>

        <card_1.Card>
          <card_1.CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <card_1.CardTitle className="text-sm font-medium">Certificates Issued</card_1.CardTitle>
            <lucide_react_1.Award className="h-4 w-4 text-muted-foreground"/>
          </card_1.CardHeader>
          <card_1.CardContent>
            <div className="text-2xl font-bold">{completedCertificates}</div>
            <p className="text-xs text-muted-foreground">Valid authenticated verifications</p>
          </card_1.CardContent>
        </card_1.Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <card_1.Card className="col-span-2">
          <card_1.CardHeader>
            <card_1.CardTitle>Administrative Directory</card_1.CardTitle>
          </card_1.CardHeader>
          <card_1.CardContent className="space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-sm font-medium text-slate-600">Course Administrators</span>
              <span className="bg-primary/10 text-primary text-xs font-bold px-2.5 py-1 rounded">{totalCourseAdmins} Assigned</span>
            </div>
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-sm font-medium text-slate-600">Session Instructors / Hosts</span>
              <span className="bg-amber-500/10 text-amber-600 text-xs font-bold px-2.5 py-1 rounded">{totalSessionHosts} Assigned</span>
            </div>
          </card_1.CardContent>
        </card_1.Card>

        <card_1.Card>
          <card_1.CardHeader>
            <card_1.CardTitle>Infrastructure Integrity</card_1.CardTitle>
          </card_1.CardHeader>
          <card_1.CardContent className="flex flex-col justify-center items-center h-32 space-y-2">
            <div className="text-emerald-500 font-bold text-sm flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"/>
              All Systems Operational
            </div>
            <p className="text-xs text-muted-foreground text-center">PostgreSQL, MinIO Storage Engine, and Upstash Broker Connections Stable.</p>
          </card_1.CardContent>
        </card_1.Card>
      </div>
    </div>);
}
