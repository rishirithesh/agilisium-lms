import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminAchievementsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const achievements = await db.achievement.findMany({
    include: {
      student: true,
      course: true,
    },
    orderBy: { completionDate: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Achievement Registry</h1>
          <p className="text-sm text-muted-foreground">Review active achievements awarded across all courses and share verification details with learners.</p>
        </div>
        <Button asChild>
          <Link href="/admin/reports">
            <ShieldCheck className="mr-2 h-4 w-4" /> Export Reports
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total achievements</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{achievements.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Verification access</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">All achievements shown here are active and available for learner verification.</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Most recent award</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            {achievements[0] ? new Date(achievements[0].completionDate).toLocaleDateString() : 'No achievements awarded yet.'}
          </CardContent>
        </Card>
      </div>

      {achievements.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No active achievements</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">Learners who complete final assessments and meet badge requirements will be listed here.</CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {achievements.map((achievement) => (
            <Card key={achievement.id}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle>{achievement.course.name}</CardTitle>
                  <CardDescription className="text-sm text-slate-500">Awarded to {achievement.student.name}</CardDescription>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Verified
                  </span>
                </div>
              </CardHeader>

              <CardContent className="grid gap-4 sm:grid-cols-2 text-sm text-slate-700">
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Learner</div>
                  <div className="font-semibold">{achievement.student.name}</div>
                  <div className="text-xs text-slate-500">{achievement.student.email}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Awarded</div>
                  <div className="font-semibold">{new Date(achievement.completionDate).toLocaleDateString()}</div>
                  <div className="text-xs text-slate-500">Badge URL: {achievement.badgeUrl ?? 'N/A'}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
