import React from 'react';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Eye } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function CourseAdminCodesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const userRole = (session.user as any).role;

  // Only OVERALL_ADMIN and COURSE_ADMIN can view this page
  if (userRole !== 'OVERALL_ADMIN' && userRole !== 'COURSE_ADMIN') {
    redirect('/');
  }

  let courses;

  if (userRole === 'OVERALL_ADMIN') {
    // Admins see all course codes
    courses = await db.course.findMany({
      select: {
        id: true,
        name: true,
        passwordCode: true,
        description: true,
        createdAt: true,
        enrollments: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  } else {
    // Course admins see only their assigned courses
    courses = await db.course.findMany({
      where: {
        courseAdmins: {
          some: {
            userId: session.user.id,
          },
        },
      },
      select: {
        id: true,
        name: true,
        passwordCode: true,
        description: true,
        createdAt: true,
        enrollments: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Access Codes</h1>
          <p className="text-sm text-muted-foreground">
            Manage course enrollment codes. Share these codes with learners through secure offline channels.
          </p>
        </div>
      </div>

      {courses.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="pt-6 text-center text-sm text-muted-foreground">
            <p>No courses found. Create a course first to manage access codes.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardHeader>
                <CardTitle className="text-lg">{course.name}</CardTitle>
                <CardDescription>{course.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                      Access Code
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <code className="flex-1 rounded bg-slate-100 px-3 py-2 font-mono text-sm font-semibold">
                        {course.passwordCode}
                      </code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(course.passwordCode);
                        }}
                        title="Copy code"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">
                      {course.enrollments.length} student{course.enrollments.length !== 1 ? 's' : ''} enrolled using this code
                    </p>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-100 p-3 text-xs text-blue-700">
                    <Eye className="h-4 w-4 flex-shrink-0" />
                    <p>
                      This code is visible only to course administrators and must be shared with learners through secure offline channels.
                      Learners will never see this code in the platform.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
