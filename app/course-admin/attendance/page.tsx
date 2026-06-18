import React from 'react';
import { db } from '@/lib/db';
import ManualAttendanceManager from '@/components/attendance/manual-attendance-manager';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export const dynamic = 'force-dynamic';

export default async function CourseAdminAttendancePage() {
  const courses = await db.course.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance Compliance</h1>
        <p className="text-sm text-muted-foreground">Review attendance status and mark student participation for each course session.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Course attendance register</CardTitle>
          <CardDescription>Use this interface to open attendance sheets, review enrolled learners, and mark attendance manually.</CardDescription>
        </CardHeader>
        <CardContent>
          {courses.length > 0 ? (
            <ManualAttendanceManager initialCourseId={courses[0].id} courses={courses} />
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500">
              There are no published courses yet. Create a course to begin tracking attendance metrics.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
