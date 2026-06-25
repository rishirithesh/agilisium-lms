import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CalendarCheck, Users, Award } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminAttendancePage() {
  const courses = await db.course.findMany({
    orderBy: { name: 'asc' },
    include: {
      enrollments: true,
      achievements: true,
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance Management</h1>
          <p className="text-sm text-muted-foreground">Review course attendance summaries and export compliance data to support training audits.</p>
        </div>
        <Button asChild>
          <Link href="/admin/reports">
            <CalendarCheck className="mr-2 h-4 w-4" /> Reporting Center
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Courses with Attendance</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{courses.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Enrollments</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{courses.reduce((sum, course) => sum + course.enrollments.length, 0)}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Achievements Earned</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{courses.reduce((sum, course) => sum + course.achievements.length, 0)}</CardContent>
        </Card>
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No courses found</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            There are no published courses available for attendance export. Create course content and enroll learners to begin tracking attendance.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>{course.name}</CardTitle>
                  <CardDescription className="text-sm text-slate-500">
                    {course.enrollments.length} enrolled learner{course.enrollments.length === 1 ? '' : 's'} · {course.achievements.length} achievement badge{course.achievements.length === 1 ? '' : 's'}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link href={`/api/attendance/export/${course.id}`}>
                      <CalendarCheck className="mr-2 h-4 w-4" /> Export CSV
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/reports`}>
                      <Award className="mr-2 h-4 w-4" /> Reports
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-slate-700">
                Export attendance data for the course and examine achievements earned by the enrolled cohort.
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
