import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function StudentCoursesPage() {
  const courses = await db.course.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, description: true, thumbnailUrl: true, passwordCode: true, startDate: true, endDate: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Course Catalog</h1>
          <p className="text-sm text-muted-foreground">Browse available training pathways and enroll using the course access code.</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                <GraduationCap className="h-4 w-4" />
                <span>{course.startDate.toDateString()} - {course.endDate.toDateString()}</span>
              </div>
              <CardTitle className="text-lg line-clamp-1">{course.name}</CardTitle>
              <CardDescription className="line-clamp-2 text-xs">{course.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">Course access code: {course.passwordCode}</div>
            </CardContent>
            <div className="p-4 bg-slate-50 border-t rounded-b-xl">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/student/courses/${course.id}`}>View details</Link>
              </Button>
            </div>
          </Card>
        ))}

        {courses.length === 0 && (
          <div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-slate-400">
            There are no training programs visible right now. Check back after your administrator publishes the next course.
          </div>
        )}
      </div>
    </div>
  );
}
