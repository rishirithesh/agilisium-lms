import React from 'react';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import ManualAttendanceManager from '@/components/attendance/manual-attendance-manager';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ClipboardSignature, CalendarDays } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function SessionHostAttendancePage() {
  const sessionUser = await auth();
  if (!sessionUser?.user) {
    redirect('/login');
  }

  const hostSessions = await db.session.findMany({
    where: { hostId: sessionUser.user.id },
    orderBy: { date: 'asc' },
    select: {
      id: true,
      title: true,
      date: true,
      module: {
        select: { course: { select: { id: true, name: true } } },
      },
    },
  });

  const uniqueCourses = Array.from(
    new Map(
      hostSessions.map((session) => [session.module.course.id, session.module.course]),
    ).values(),
  );

  const initialCourseId = uniqueCourses[0]?.id ?? '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance Register</h1>
        <p className="text-sm text-muted-foreground">Mark attendance manually for enrolled learners in your hosted sessions.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-muted-foreground">
            <ClipboardSignature className="h-5 w-5" />
            <span>Your hosted sessions</span>
          </div>
          {hostSessions.length > 0 ? (
            <div className="grid gap-4">
              {hostSessions.map((session) => (
                <Card key={session.id}>
                  <CardHeader>
                    <CardTitle>{session.title}</CardTitle>
                        <CardDescription>{session.module.course.name}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      <span>{new Date(session.date).toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
              No sessions are currently scheduled for your host profile.
            </div>
          )}
        </section>

        <ManualAttendanceManager initialCourseId={initialCourseId} courses={uniqueCourses} />
      </div>
    </div>
  );
}
