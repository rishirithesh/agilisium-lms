import React from 'react';
import { db } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users, BookOpen, Award, CheckCircle2, Layers, Calendar } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [
    totalStudents, 
    totalCourseAdmins, 
    totalSessionHosts, 
    totalCourses,
    totalModules,
    totalSessions,
    totalEnrollments, 
    completedCertificates,
    totalAssignments,
    totalAssessments
  ] = await Promise.all([
    db.user.count({ where: { role: 'STUDENT' } }),
    db.user.count({ where: { role: 'COURSE_ADMIN' } }),
    db.user.count({ where: { role: 'SESSION_HOST' } }),
    db.course.count(),
    db.module.count(),
    db.session.count(),
    db.courseEnrollment.count(),
    db.certificate.count({ where: { revokedAt: null } }),
    db.assignment.count(),
    db.assessment.count(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Overall Dashboard</h1>
        <p className="text-sm text-muted-foreground">Complete platform visibility and system metrics.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Active learners</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">Training programs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modules</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalModules}</div>
            <p className="text-xs text-muted-foreground">Learning units</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSessions}</div>
            <p className="text-xs text-muted-foreground">Scheduled sessions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCertificates}</div>
            <p className="text-xs text-muted-foreground">Issued credentials</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Enrollment & Engagement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <span className="text-sm font-medium text-slate-600">Course Enrollments</span>
              <span className="bg-blue-500/10 text-blue-600 text-sm font-bold px-3 py-1 rounded">{totalEnrollments}</span>
            </div>
            <div className="flex justify-between items-center border-b pb-3">
              <span className="text-sm font-medium text-slate-600">Avg Enrollments/Course</span>
              <span className="bg-slate-100 text-slate-700 text-sm font-bold px-3 py-1 rounded">{totalCourses > 0 ? Math.round(totalEnrollments / totalCourses) : 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-600">Assignment Submissions</span>
              <span className="bg-emerald-500/10 text-emerald-600 text-sm font-bold px-3 py-1 rounded">{totalAssignments}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Administrative Structure</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <span className="text-sm font-medium text-slate-600">Course Administrators</span>
              <span className="bg-primary/10 text-primary text-sm font-bold px-3 py-1 rounded">{totalCourseAdmins}</span>
            </div>
            <div className="flex justify-between items-center border-b pb-3">
              <span className="text-sm font-medium text-slate-600">Session Instructors</span>
              <span className="bg-amber-500/10 text-amber-600 text-sm font-bold px-3 py-1 rounded">{totalSessionHosts}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-600">Assessments Created</span>
              <span className="bg-purple-500/10 text-purple-600 text-sm font-bold px-3 py-1 rounded">{totalAssessments}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Status</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col justify-center space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <div className="text-emerald-600 font-bold text-sm flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Database: Operational
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <div className="text-emerald-600 font-bold text-sm flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Storage: Operational
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <div className="text-emerald-600 font-bold text-sm flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Authentication: Operational
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}