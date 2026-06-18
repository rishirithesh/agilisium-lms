"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = StudentCoursesPage;
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
const db_1 = require("@/lib/db");
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const lucide_react_1 = require("lucide-react");
exports.dynamic = 'force-dynamic';
async function StudentCoursesPage() {
    const courses = await db_1.db.course.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, description: true, thumbnailUrl: true, passwordCode: true, startDate: true, endDate: true },
    });
    return (<div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Catalog</h1>
          <p className="text-sm text-muted-foreground">Browse available training pathways and enroll using the course access code.</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (<card_1.Card key={course.id} className="flex flex-col justify-between">
            <card_1.CardHeader>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                <lucide_react_1.GraduationCap className="h-4 w-4"/>
                <span>{course.startDate.toDateString()} - {course.endDate.toDateString()}</span>
              </div>
              <card_1.CardTitle className="text-lg line-clamp-1">{course.name}</card_1.CardTitle>
              <card_1.CardDescription className="line-clamp-2 text-xs">{course.description}</card_1.CardDescription>
            </card_1.CardHeader>
            <card_1.CardContent>
              <div className="text-xs text-muted-foreground">Course access code: {course.passwordCode}</div>
            </card_1.CardContent>
            <div className="p-4 bg-slate-50 border-t rounded-b-xl">
              <button_1.Button asChild variant="outline" className="w-full">
                <link_1.default href={`/student/courses/${course.id}`}>View details</link_1.default>
              </button_1.Button>
            </div>
          </card_1.Card>))}

        {courses.length === 0 && (<div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-slate-400">
            There are no training programs visible right now. Check back after your administrator publishes the next course.
          </div>)}
      </div>
    </div>);
}
