"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = AdminCoursesPage;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const card_1 = require("@/components/ui/card");
const link_1 = __importDefault(require("next/link"));
const button_1 = require("@/components/ui/button");
exports.dynamic = 'force-dynamic';
async function AdminCoursesPage() {
    const courses = await db_1.db.course.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            _count: {
                select: { enrollments: true, sessions: true },
            },
        },
    });
    return (<div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Courses</h1>
          <p className="text-sm text-muted-foreground">Review every published learning pathway across the platform.</p>
        </div>
        <button_1.Button asChild>
          <link_1.default href="/course-admin/courses">Manage Courses</link_1.default>
        </button_1.Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (<card_1.Card key={course.id} className="flex flex-col justify-between">
            <card_1.CardHeader>
              <card_1.CardTitle className="text-lg line-clamp-1">{course.name}</card_1.CardTitle>
              <card_1.CardDescription className="line-clamp-2 text-xs">{course.description}</card_1.CardDescription>
            </card_1.CardHeader>
            <card_1.CardContent>
              <div className="space-y-2 text-sm text-slate-600">
                <div>{course._count.sessions} session{course._count.sessions === 1 ? '' : 's'}</div>
                <div>{course._count.enrollments} enrollments</div>
              </div>
            </card_1.CardContent>
            <div className="p-4 bg-slate-50 border-t rounded-b-xl">
              <button_1.Button asChild variant="outline" className="w-full">
                <link_1.default href={`/course-admin/courses/${course.id}`}>Open in course admin</link_1.default>
              </button_1.Button>
            </div>
          </card_1.Card>))}
      </div>
    </div>);
}
