"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CourseAdminAssessmentsReviewPage;
const react_1 = __importDefault(require("react"));
const assessments_review_1 = __importDefault(require("@/components/course-admin/assessments-review"));
async function CourseAdminAssessmentsReviewPage() {
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Assessment Review</h1>
        <p className="text-sm text-muted-foreground">Review assessment submissions and evaluation status for course participants.</p>
      </div>
      <assessments_review_1.default />
    </div>);
}
