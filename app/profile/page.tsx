import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, ShieldCheck, User, Video, Award } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      courseEnrollments: { include: { course: true } },
      achievements: { include: { course: true } },
      hostedSessions: {
        include: {
            module: {
              include: { course: true }
            }
        },
      },
    },
  });

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile Overview</h1>
          <p className="text-sm text-muted-foreground">Your authenticated LMS account details and role-based activity summaries.</p>
        </div>
        <Button asChild>
          <Link href="/">Return Home</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_0.9fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Role</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold">{user.role.replace('_', ' ')}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Member since</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold">{new Date(user.createdAt).toDateString()}</div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 text-sm text-slate-700">
            <p>
              This page shows your current authenticated profile details. Use the navigation sidebar to access role-specific dashboards, course tools, and platform administration areas.
            </p>
            {user.role === 'STUDENT' && (
              <p className="text-slate-600">
                As a student, enroll in published pathways from the catalog and complete courses to earn achievement badges.
              </p>
            )}
            {user.role === 'SESSION_HOST' && (
              <p className="text-slate-600">
                As a session host, upload video recordings and register attendance for your assigned session events.
              </p>
            )}
            {user.role === 'COURSE_ADMIN' && (
              <p className="text-slate-600">
                As a course administrator, manage curriculum, create course paths, and ensure student access to your learning programs.
              </p>
            )}
            {user.role === 'OVERALL_ADMIN' && (
              <p className="text-slate-600">
                As the overall administrator, manage user roles, review platform analytics, and maintain training operations.
              </p>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick profile summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              {user.courseEnrollments.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-semibold flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" /> Enrolled courses
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.courseEnrollments.length}</div>
                </div>
              )}

              {user.achievements.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-semibold flex items-center gap-2">
                    <Award className="h-4 w-4" /> Achievements earned
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.achievements.length}</div>
                </div>
              )}

              {user.hostedSessions.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-semibold flex items-center gap-2">
                    <Video className="h-4 w-4" /> Hosted sessions
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.hostedSessions.length}</div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Account status
                </div>
                <div className="mt-2 text-sm text-slate-600">Active internal user with access to role-based LMS experiences.</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-700">
              {user.role === 'STUDENT' ? (
                <p>Continue learning by visiting the catalog and enrolling in your next pathway.</p>
              ) : user.role === 'SESSION_HOST' ? (
                <p>Review your schedule and ensure the next session recordings and attendance sheets are ready.</p>
              ) : user.role === 'COURSE_ADMIN' ? (
                <p>Check the course admin dashboard for content publishing and module management tools.</p>
              ) : (
                <p>Use the admin panel to manage users, track platform activity, and verify achievement issuance.</p>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {user.courseEnrollments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Enrolled course</CardTitle>
              <CardDescription>{user.courseEnrollments[0].course.name}</CardDescription>
            </CardHeader>
          </Card>
        )}
        {user.achievements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Latest achievement</CardTitle>
              <CardDescription>{user.achievements[0].course.name}</CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  );
}
