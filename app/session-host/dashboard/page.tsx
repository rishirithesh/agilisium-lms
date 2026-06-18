import React from 'react';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Video, ClipboardPlus, CalendarRange } from 'lucide-react';
import { format } from 'date-fns';

export const dynamic = 'force-dynamic';

export default async function SessionHostDashboardControl() {
  const sessionUser = await auth();
  const userId = sessionUser?.user?.id;

  const tasks = await db.session.findMany({
    where: { hostId: userId },
    orderBy: { date: 'asc' },
    include: { module: { include: { course: true } }, video: true, attendance: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Instructor Control Desk</h1>
        <p className="text-sm text-muted-foreground">Manage synchronizations, upload analytical VOD tracks, and log attendee compliance manifests.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map((sess) => (
          <Card key={sess.id} className="flex flex-col justify-between">
            <CardHeader className="pb-3">
              <span className="text-[10px] font-bold tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-200 w-max px-2 py-0.5 rounded uppercase mb-1">
                {sess.module.course.name}
              </span>
              <CardTitle className="text-base line-clamp-1">{sess.title}</CardTitle>
              <CardDescription className="text-xs line-clamp-2">{sess.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CalendarRange className="h-3.5 w-3.5 text-slate-400" />
                <span>{format(new Date(sess.date), 'PPPP p')}</span>
              </div>
              
              <div className="flex flex-col gap-1 text-[11px] font-medium pt-2 border-t">
                <div className="flex justify-between">
                  <span className="text-slate-500">Video Asset Stream:</span>
                  {sess.video ? (
                    <span className="text-emerald-600 font-bold">ONLINE_VOD_LOCKED</span>
                  ) : (
                    <span className="text-rose-600 font-bold">MISSING_UPLOADS</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Attendance Logged:</span>
                  {sess.attendance.length > 0 ? (
                    <span className="text-emerald-600 font-bold">{sess.attendance.length} staff records</span>
                  ) : (
                    <span className="text-amber-600 font-bold">PENDING_REGISTER</span>
                  )}
                </div>
              </div>
            </CardContent>
            <div className="p-3 bg-slate-50 border-t flex gap-2 rounded-b-xl">
              <Button asChild size="sm" variant="outline" className="w-full text-xs">
                <Link href="/session-host/upload-video">
                  <Video className="mr-1 h-3.5 w-3.5" /> Synchronize Stream
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="w-full text-xs">
                <Link href="/session-host/attendance/upload">
                  <ClipboardPlus className="mr-1 h-3.5 w-3.5" /> Attendance
                </Link>
              </Button>
            </div>
          </Card>
        ))}

        {tasks.length === 0 && (
          <div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-xs text-muted-foreground">
            No instructional sessions assigned to your profile identifier within active registries.
          </div>
        )}
      </div>
    </div>
  );
}