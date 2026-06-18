import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, Award } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminReportsPage() {
  const courses = await db.course.findMany({
    orderBy: { name: 'asc' },
    include: {
      enrollments: true,
      certificates: true,
    },
  });

  const totalCertificates = await db.certificate.count({ where: { revokedAt: null } });
  const totalEnrollments = await db.courseEnrollment.count();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Exports</h1>
          <p className="text-sm text-muted-foreground">Download attendance and certificate datasets for audit, compliance, and training analytics.</p>
        </div>
        <Button asChild>
          <Link href="/admin/certificates" className="text-sm">
            <Award className="mr-2 h-4 w-4" /> View Certificates
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Total Certificates</CardTitle>
            <CardDescription>Valid certificates currently in the system.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{totalCertificates}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Enrollment Volume</CardTitle>
            <CardDescription>Active learners across all published courses.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{totalEnrollments}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Course Export Matrix</CardTitle>
            <CardDescription>Download attendance exports for each course and review certificate issuance counts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {courses.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500">
                No courses are available for reporting. Create or publish a course to generate exports.
              </div>
            ) : (
              <div className="space-y-3">
                {courses.map((course) => (
                  <div key={course.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <div className="font-semibold">{course.name}</div>
                      <div className="text-xs text-slate-500">Enrollments: {course.enrollments.length} · Certificates: {course.certificates.length}</div>
                    </div>
                    <div className="mt-3 flex gap-2 sm:mt-0">
                      <Button asChild size="sm">
                        <Link href={`/api/attendance/export/${course.id}`}>
                          <Download className="mr-2 h-4 w-4" /> Attendance CSV
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter className="text-xs text-slate-500">Attendance export files are generated with all recorded student attendance entries per course.</CardFooter>
        </Card>
      </div>
    </div>
  );
}
