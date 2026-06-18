'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CourseSummaryCard;
const button_1 = require("@/components/ui/button");
const card_1 = require("@/components/ui/card");
const link_1 = __importDefault(require("next/link"));
const lucide_react_1 = require("lucide-react");
function CourseSummaryCard({ course }) {
    return (<card_1.Card className="flex flex-col justify-between">
      <card_1.CardHeader>
        <card_1.CardTitle className="text-lg line-clamp-1">{course.name}</card_1.CardTitle>
        <card_1.CardDescription className="line-clamp-2 text-xs">{course.description}</card_1.CardDescription>
      </card_1.CardHeader>
      <card_1.CardContent>
        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <lucide_react_1.BookOpen className="h-4 w-4"/>
            <span>{course.moduleCount} modules</span>
          </div>
          <div className="flex items-center gap-2">
            <lucide_react_1.Users className="h-4 w-4"/>
            <span>{course.enrollmentsCount} enrollments</span>
          </div>
        </div>
      </card_1.CardContent>
      <div className="p-4 bg-slate-50 border-t rounded-b-xl">
        <button_1.Button asChild size="sm" variant="outline" className="w-full">
          <link_1.default href={`/admin/courses/${course.id}`}>Open</link_1.default>
        </button_1.Button>
      </div>
    </card_1.Card>);
}
