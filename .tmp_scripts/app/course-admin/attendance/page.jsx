"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = CourseAdminAttendancePage;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const manual_attendance_manager_1 = __importDefault(require("@/components/attendance/manual-attendance-manager"));
const card_1 = require("@/components/ui/card");
exports.dynamic = 'force-dynamic';
async function CourseAdminAttendancePage() {
    const courses = await db_1.db.course.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
    });
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance Compliance</h1>
        <p className="text-sm text-muted-foreground">Review attendance status and mark student participation for each course session.</p>
      </div>

      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle>Course attendance register</card_1.CardTitle>
          <card_1.CardDescription>Use this interface to open attendance sheets, review enrolled learners, and mark attendance manually.</card_1.CardDescription>
        </card_1.CardHeader>
        <card_1.CardContent>
          {courses.length > 0 ? (<manual_attendance_manager_1.default initialCourseId={courses[0].id} courses={courses}/>) : (<div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500">
              There are no published courses yet. Create a course to begin tracking attendance metrics.
            </div>)}
        </card_1.CardContent>
      </card_1.Card>
    </div>);
}
