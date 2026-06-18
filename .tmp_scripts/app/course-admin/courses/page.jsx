"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = CourseAdminCoursesPage;
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
const db_1 = require("@/lib/db");
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const lucide_react_1 = require("lucide-react");
exports.dynamic = 'force-dynamic';
async function CourseAdminCoursesPage() {
    const courses = await db_1.db.course.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: { sessions: true, enrollments: true },
            },
        },
    });
    return (<div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Management</h1>
          <p className="text-sm text-muted-foreground">Maintain curriculum paths, enrollments, and module structures for your training programs.</p>
        </div>
        <button_1.Button asChild>
          <link_1.default href="/course-admin/courses/create">
            <lucide_react_1.Plus className="mr-2 h-4 w-4"/> Create New Course
          </link_1.default>
        </button_1.Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (<card_1.Card key={course.id} className="flex flex-col justify-between">
            <card_1.CardHeader>
              <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">
                {course.passwordCode || 'No access code'}
              </div>
              <card_1.CardTitle className="text-lg line-clamp-1">{course.name}</card_1.CardTitle>
              <card_1.CardDescription className="line-clamp-2 text-xs">{course.description}</card_1.CardDescription>
            </card_1.CardHeader>
            <card_1.CardContent>
              <div className="space-y-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <lucide_react_1.BookOpen className="h-4 w-4"/>
                  <span>{course._count.sessions} session{course._count.sessions === 1 ? '' : 's'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <lucide_react_1.Users className="h-4 w-4"/>
                  <span>{course._count.enrollments} enrolled learner{course._count.enrollments === 1 ? '' : 's'}</span>
                </div>
              </div>
            </card_1.CardContent>
            <div className="p-4 bg-slate-50 border-t rounded-b-xl">
              <button_1.Button asChild variant="outline" className="w-full">
                <link_1.default href={`/course-admin/courses/${course.id}`}>Open Course</link_1.default>
              </button_1.Button>
            </div>
          </card_1.Card>))}

        {courses.length === 0 && (<div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-slate-400">
            No courses are available yet. Create the first program to begin building your training catalog.
          </div>)}
      </div>
    </div>);
}
