import React from 'react';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, BookOpen, Video, Award, ClipboardCheck, FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage() {
  const [totalUsers, totalCourses, totalSessions, totalCertificates, totalAttendanceRecords, totalAssessmentSubmissions] = await Promise.all([
    db.user.count(),
    db.course.count(),
    db.session.count(),
    db.certificate.count({ where: { revokedAt: null } }),
    db.attendanceRecord.count(),
    db.assessmentSubmission.count(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="text-sm text-muted-foreground">Key platform activity metrics for the LMS administrator.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Users</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 text-3xl font-semibold">
            <Users className="h-6 w-6 text-primary" />
            {totalUsers}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Active Courses</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 text-3xl font-semibold">
            <BookOpen className="h-6 w-6 text-primary" />
            {totalCourses}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Scheduled Sessions</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 text-3xl font-semibold">
            <Video className="h-6 w-6 text-primary" />
            {totalSessions}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Certificates Issued</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 text-3xl font-semibold">
            <Award className="h-6 w-6 text-primary" />
            {totalCertificates}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Attendance Records</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 text-3xl font-semibold">
            <ClipboardCheck className="h-6 w-6 text-primary" />
            {totalAttendanceRecords}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Assessment Submissions</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 text-3xl font-semibold">
            <FileText className="h-6 w-6 text-primary" />
            {totalAssessmentSubmissions}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick insights</CardTitle>
          <CardDescription>These numbers reflect onboarding trends, learner activity, course reach, and certificate distribution.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          This page provides a high-level overview of platform growth and training operations. Drill into course and report pages to export raw datasets.
        </CardContent>
      </Card>
    </div>
  );
}
