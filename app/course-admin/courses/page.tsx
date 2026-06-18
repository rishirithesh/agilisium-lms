import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Users, Plus } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function CourseAdminCoursesPage() {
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
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Management</h1>
          <p className="text-sm text-muted-foreground">Maintain curriculum paths, enrollments, and module structures for your training programs.</p>
        </div>
        <Button asChild>
          <Link href="/course-admin/courses/create">
            <Plus className="mr-2 h-4 w-4" /> Create New Course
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
                {course.passwordCode || 'No access code'}
              </div>
              <CardTitle className="text-lg line-clamp-1">{course.name}</CardTitle>
              <CardDescription className="line-clamp-2 text-xs">{course.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                    <span>{sessionCount} session{sessionCount === 1 ? '' : 's'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>{course._count.enrollments} enrolled learner{course._count.enrollments === 1 ? '' : 's'}</span>
                </div>
              </div>
            </CardContent>
            <div className="p-4 bg-slate-50 border-t rounded-b-xl">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/course-admin/courses/${course.id}`}>Open Course</Link>
              </Button>
            </div>
          </Card>
          );
        })}

        {courses.length === 0 && (
          <div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-slate-400">
            No courses are available yet. Create the first program to begin building your training catalog.
          </div>
        )}
      </div>
    </div>
  );
}
