import React from 'react';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import VideoUploadForm from '@/components/session-host/video-upload-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Video, CalendarDays, ClipboardList } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function SessionHostUploadVideoPage() {
  const sessionUser = await auth();
  if (!sessionUser?.user) {
    redirect('/login');
  }

  const sessions = await db.session.findMany({
    where: { hostId: sessionUser.user.id },
    orderBy: { date: 'asc' },
    select: { id: true, title: true, date: true, module: { select: { course: { select: { name: true } } } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Upload Video for Sessions</h1>
        <p className="text-sm text-muted-foreground">Upload video assets for sessions you host and notify enrolled learners.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Video className="h-5 w-5" />
            <span>Active sessions assigned to you</span>
          </div>
          {sessions.length > 0 ? (
            <div className="grid gap-4">
              {sessions.map((session) => (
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
              You do not have any assigned sessions yet. Once a course admin schedules a session, it will appear here.
            </div>
          )}
        </section>

        <VideoUploadForm sessions={sessions.map((item) => ({ id: item.id, title: `${item.title} — ${item.module.course.name}` }))} />
      </div>
    </div>
  );
}
