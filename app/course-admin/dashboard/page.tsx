import React from 'react';
import { db } from '@/lib/db';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, BookOpen, Users, CalendarCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function CourseAdminDashboard() {
  const courses = await db.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      modules: {
        select: {
          sessions: {
            select: { id: true }
          }
        }
      },
      _count: {
        select: { enrollments: true }
      }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Control Blueprint</h1>
          <p className="text-sm text-muted-foreground">Author modules, sessions, monitor progress thresholds, and configure certification locks.</p>
        </div>
        <Button asChild>
          <Link href="/course-admin/courses/create">
            <Plus className="mr-2 h-4 w-4" /> New Syllabus Path
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => {
          const sessionCount = course.modules.reduce((acc, m) => acc + m.sessions.length, 0);
          return (
            <Card key={course.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">
                  Access Code: {course.passwordCode}
                </div>
                <CardTitle className="text-lg line-clamp-1">{course.name}</CardTitle>
                <CardDescription className="line-clamp-2 text-xs">{course.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                  <div className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{sessionCount} Sessions</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    <span>{course._count.enrollments} Employees</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                  <CalendarCheck className="h-3.5 w-3.5" />
                  <span>Audit attendance from the course detail page.</span>
                </div>
              </CardContent>
              <div className="p-4 bg-slate-50 border-t flex gap-2 rounded-b-xl">
                <Button asChild size="sm" variant="outline" className="w-full">
                  <Link href={`/course-admin/courses/${course.id}`}>Click here to Enter</Link>
                </Button>
              </div>
            </Card>
          );
        })}

        {courses.length === 0 && (
          <div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-slate-400">
            No training channels established yet. Click above to architect your first syllabus course stream.
          </div>
        )}
      </div>
    </div>
  );
}