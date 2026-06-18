import React from 'react';
import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { BookOpen, Users, CalendarDays, ClipboardList } from 'lucide-react';

interface PageProps {
  params: { courseId: string };
}

export default async function AdminCourseDetailPage({ params }: PageProps) {
  const course = await db.course.findUnique({
    where: { id: params.courseId },
    include: {
      modules: {
        include: {
          sessions: {
            orderBy: { date: 'asc' },
            include: { host: { select: { id: true, name: true, email: true } } },
          },
        },
        orderBy: { order: 'asc' },
      },
      enrollments: true,
    },
  });

  if (!course) {
    notFound();
  }

  // Flatten sessions from all modules for display
  const allSessions = course.modules.flatMap((m) => m.sessions);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
          <p className="text-sm text-muted-foreground">Platform course detail view for administrators.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <BookOpen className="h-5 w-5" />
            <span>Course metadata and structure details.</span>
          </div>
          <div className="space-y-4 text-sm text-slate-700">
            <div>
              <div className="font-semibold">Description</div>
              <div>{course.description}</div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Sessions</div>
                <div className="mt-2 text-lg font-semibold">{allSessions.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Enrollments</div>
                <div className="mt-2 text-lg font-semibold">{course.enrollments.length}</div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {course.modules.length > 0 ? (
              course.modules.map((module) => (
                <div key={module.id} className="space-y-3">
                  <div className="rounded-lg border-2 border-primary/20 bg-primary/5 p-4">
                    <h3 className="text-lg font-semibold text-slate-900">{module.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{module.description}</p>
                    <p className="text-xs text-slate-500 mt-2">Sessions: {module.sessions.length}</p>
                  </div>
                  
                  {module.sessions.length > 0 ? (
                    <div className="space-y-2 ml-4 border-l-2 border-slate-200 pl-4">
                      {module.sessions.map((session) => (
                        <Card key={session.id}>
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="text-base">{session.title}</CardTitle>
                                <CardDescription>{new Date(session.date).toLocaleString()}</CardDescription>
                              </div>
                              {session.host && (
                                <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-1 rounded">
                                  {session.host.name || session.host.email}
                                </span>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className="text-sm text-slate-600">
                            {session.description}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 italic ml-4">No sessions scheduled in this module yet.</p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 italic">No modules created for this course.</p>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Structure Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Modules</div>
                <div className="text-2xl font-bold text-primary">{course.modules.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Sessions</div>
                <div className="text-2xl font-bold text-blue-600">{allSessions.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Student Enrollments</div>
                <div className="text-2xl font-bold text-emerald-600">{course.enrollments.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold">Course ID</div>
                <div className="text-xs text-slate-500 break-all font-mono">{course.id}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Access Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <div className="font-semibold text-slate-700">Password Code</div>
                <div className="text-lg font-mono font-bold text-amber-600 mt-1">{course.passwordCode}</div>
              </div>
              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded">
                This code is used for student self-enrollment and should not be publicly displayed.
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
