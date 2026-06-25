import React from 'react';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { GraduationCap, Award, Calendar, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

export const dynamic = 'force-dynamic';

export default async function StudentDashboardPage() {
  const sessionUser = await auth();
  const userId = sessionUser?.user?.id;

  if (!userId) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-12 text-center">
        <h2 className="text-2xl font-semibold">Authentication required</h2>
        <p className="mt-3 text-sm text-slate-600">Please sign in again to access your student dashboard.</p>
      </div>
    );
  }

  const enrollments = await db.courseEnrollment.findMany({
    where: { studentId: userId },
    include: {
      course: {
        include: {
          modules: {
            include: {
              sessions: {
                include: { video: true }
              }
            }
          },
          achievements: {
            where: { studentId: userId }
          }
        }
      }
    }
  });

  // Enrich enrollments with computed progress based on StudentSessionProgress
  const enriched: Array<any> = [];
  for (const enr of enrollments) {
    const course = enr.course as any;
    const sessions = course.modules?.flatMap((m: any) => m.sessions) ?? [];
    const sessionIds = sessions.map((s: any) => s.id);

    let avgWatchPercent = 0;
    if (sessionIds.length > 0) {
      const progresses = await db.studentSessionProgress.findMany({
        where: { studentId: userId, sessionId: { in: sessionIds } },
        select: { watchPercent: true },
      });
      if (progresses.length > 0) {
        const sum = progresses.reduce((acc, p) => acc + (p.watchPercent || 0), 0);
        avgWatchPercent = Math.round(sum / progresses.length);
      }
    }

    const hasAchievement = (course.achievements || []).length > 0;
    const progressValue = hasAchievement ? 100 : avgWatchPercent;

    enriched.push({ enrollment: enr, course, progressValue });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {sessionUser?.user?.name}</h1>
        <p className="text-sm text-muted-foreground">Monitor technical learning trajectories, watch required session records, and unlock qualification credentials.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {enriched.map((item) => {
          const enr = item.enrollment;
          const course = item.course;
          const progressValue = item.progressValue as number;

          return (
            <Card key={enr.id} className="flex flex-col justify-between">
              <CardHeader>
                <CardTitle className="text-lg line-clamp-1">{course.name}</CardTitle>
                <CardDescription className="text-xs line-clamp-2">{course.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">Track Completion</span>
                    <span>{progressValue}%</span>
                  </div>
                  <Progress value={progressValue} className="h-1.5" />
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                  <Calendar className="h-4 w-4" />
                  <span>Ends {format(new Date(course.endDate), 'MMM dd, yyyy')}</span>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50/50 border-t p-4 rounded-b-xl flex justify-between items-center">
                {progressValue >= 100 ? (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" /> Achievement earned
                  </span>
                ) : (
                  <span className="text-xs text-amber-600 font-medium">In Progress</span>
                )}
                <Button asChild size="sm">
                  <Link href={`/student/courses/${course.id}`}>
                    Enter Track <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          );
        })}

        {enriched.length === 0 && (
          <div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-xs text-muted-foreground">
            No active educational course paths matched to your corporate account. Visit the Catalog tab to enroll.
          </div>
        )}
      </div>
    </div>
  );
}