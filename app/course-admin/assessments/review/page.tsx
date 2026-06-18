import React from 'react';
import AssessmentsReview from '@/components/course-admin/assessments-review';

export default async function CourseAdminAssessmentsReviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Assessment Review</h1>
        <p className="text-sm text-muted-foreground">Review assessment submissions and evaluation status for course participants.</p>
      </div>
      <AssessmentsReview />
    </div>
  );
}
