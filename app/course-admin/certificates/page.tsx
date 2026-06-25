import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function CourseAdminCertificatesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const achievements = await db.achievement.findMany({
    where: {
      course: {
        courseAdmins: {
          some: {
            userId: session.user.id,
          },
        },
      },
    },
    include: {
      student: true,
      course: true,
    },
    orderBy: { completionDate: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Achievement Registry</h1>
        <p className="text-sm text-muted-foreground">Review achievements awarded for the courses you manage and share badge details with learners.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Issued Achievements</CardTitle>
            <CardDescription>{achievements.length} achievements awarded</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Achievements are generated once learners complete the course requirements and pass final assessment checks.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Verification Status</CardTitle>
            <CardDescription>Only active achievements are displayed in this list.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            Use the student verification portal to confirm achievement badge authenticity and completion details.
          </CardContent>
        </Card>
      </div>

      {achievements.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No achievements found</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            No achievements have been created for the courses you manage yet. Once learners complete training, achievements will appear here.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {achievements.map((achievement) => (
            <Card key={achievement.id}>
              <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <CardTitle>{achievement.course.name}</CardTitle>
                  <CardDescription className="text-sm text-slate-500">Awarded to {achievement.student.name}</CardDescription>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Verified
                  </span>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
                <div>
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Learner</div>
                  <div className="font-semibold">{achievement.student.name}</div>
                  <div className="text-xs text-slate-500">{achievement.student.email}</div>
                </div>
                <div>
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
