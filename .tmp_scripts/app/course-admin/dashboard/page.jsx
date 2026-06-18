"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = CourseAdminDashboard;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const link_1 = __importDefault(require("next/link"));
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const lucide_react_1 = require("lucide-react");
exports.dynamic = 'force-dynamic';
async function CourseAdminDashboard() {
    const courses = await db_1.db.course.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: { enrollments: true, sessions: true }
            }
        }
    });
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Control Blueprint</h1>
          <p className="text-sm text-muted-foreground">Author modules, sessions, monitor progress thresholds, and configure certification locks.</p>
        </div>
        <button_1.Button asChild>
          <link_1.default href="/course-admin/courses/create">
            <lucide_react_1.Plus className="mr-2 h-4 w-4"/> New Syllabus Path
          </link_1.default>
        </button_1.Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (<card_1.Card key={course.id} className="flex flex-col justify-between">
            <card_1.CardHeader>
              <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">
                Access Code: {course.passwordCode}
              </div>
              <card_1.CardTitle className="text-lg line-clamp-1">{course.name}</card_1.CardTitle>
              <card_1.CardDescription className="line-clamp-2 text-xs">{course.description}</card_1.CardDescription>
            </card_1.CardHeader>
            <card_1.CardContent>
              <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                <div className="flex items-center gap-1">
                  <lucide_react_1.BookOpen className="h-3.5 w-3.5"/>
                  <span>{course._count.sessions} Sessions</span>
                </div>
                <div className="flex items-center gap-1">
                  <lucide_react_1.Users className="h-3.5 w-3.5"/>
                  <span>{course._count.enrollments} Employees</span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                <lucide_react_1.CalendarCheck className="h-3.5 w-3.5"/>
                <span>Audit attendance from the course detail page.</span>
              </div>
            </card_1.CardContent>
            <div className="p-4 bg-slate-50 border-t flex gap-2 rounded-b-xl">
              <button_1.Button asChild size="sm" variant="outline" className="w-full">
                <link_1.default href={`/course-admin/courses/${course.id}`}>Click Here to Enter</link_1.default>
              </button_1.Button>
            </div>
          </card_1.Card>))}

        {courses.length === 0 && (<div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-slate-400">
            No training channels established yet. Click above to architect your first syllabus course stream.
          </div>)}
      </div>
    </div>);
}
