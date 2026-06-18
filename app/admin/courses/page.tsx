import React from 'react';
import { db } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function AdminCoursesPage() {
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
        select: { enrollments: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Courses</h1>
          <p className="text-sm text-muted-foreground">Review every published learning pathway across the platform.</p>
        </div>
        <Button asChild>
          <Link href="/course-admin/courses">Manage Courses</Link>
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => {
          const sessionCount = course.modules.reduce((acc, m) => acc + m.sessions.length, 0);
          return (
          <Card key={course.id} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-lg line-clamp-1">{course.name}</CardTitle>
              <CardDescription className="line-clamp-2 text-xs">{course.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-slate-600">
                  <div>{sessionCount} session{sessionCount === 1 ? '' : 's'}</div>
                <div>{course._count.enrollments} enrollments</div>
              </div>
            </CardContent>
            <div className="p-4 bg-slate-50 border-t rounded-b-xl">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/course-admin/courses/${course.id}`}>Open in course admin</Link>
              </Button>
            </div>
          </Card>
          );
        })}
      </div>
    </div>
  );
}
