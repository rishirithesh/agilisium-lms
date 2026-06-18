import React from 'react';
import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import CourseDetailManager from '@/components/course-admin/course-detail-manager';
import ModuleCreator from '@/components/course-admin/module-creator';
import SessionCreator from '@/components/course-admin/session-creator';
import SessionHostAssigner from '@/components/course-admin/session-host-assigner';
import AssignmentReleaser from '@/components/course-admin/assignment-releaser';
import AssessmentReleaser from '@/components/course-admin/assessment-releaser';
import VideoUploadForm from '@/components/video/video-upload-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface CoursePageProps {
  params: {
    courseId: string;
  };
}

export default async function CourseAdminCourseDetailPage({ params }: CoursePageProps) {
  const course = await db.course.findUnique({
    where: { id: params.courseId },
  });

  if (!course) {
    notFound();
  }

  const modules = await db.module.findMany({
    where: { courseId: params.courseId },
    include: {
      sessions: {
        orderBy: { date: 'asc' },
        include: { 
          module: { include: { course: { select: { name: true } } } },
          host: { select: { id: true, name: true, email: true } }
        },
      },
    },
  });

  const courseSessions = modules.flatMap((m) => m.sessions);

  const sessionHosts = await db.user.findMany({
    where: { role: 'SESSION_HOST' },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
          <p className="text-sm text-muted-foreground">Review course metadata, update attributes, and manage module structure.</p>
        </div>
        <Button asChild>
          <Link href="/course-admin/courses">Back to list</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="bg-white p-6">
          <CardHeader>
            <CardTitle>Course summary</CardTitle>
            <CardDescription>Core training information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-slate-700">
              <div>
                <div className="font-semibold">Description</div>
                <p className="text-sm text-slate-600">{course.description}</p>
              </div>
              <div>
                <div className="font-semibold">Dates</div>
                <p className="text-sm text-slate-600">{course.startDate.toDateString()} - {course.endDate.toDateString()}</p>
              </div>
              <div>
                <div className="font-semibold">Access code</div>
                <p className="text-sm text-slate-600">{course.passwordCode}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white p-6">
          <CardHeader>
            <CardTitle>Course activity</CardTitle>
            <CardDescription>Current session and enrollment totals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-700">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-semibold">Sessions</div>
              <div>{courseSessions.length}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-semibold">Learning pathways</div>
              <div>Sessions organized by date are listed above.</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <ModuleCreator courseId={params.courseId} />
        <SessionCreator modules={modules.map((m) => ({ id: m.id, title: m.title }))} hosts={sessionHosts} />
      </div>

      {courseSessions.length > 0 && (
        <>
          <SessionHostAssigner 
            sessions={courseSessions.map((session) => ({ 
              id: session.id, 
              title: session.title, 
              date: session.date.toISOString(),
              hostId: session.hostId
            }))} 
            hosts={sessionHosts} 
          />

          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <AssignmentReleaser sessions={courseSessions.map((session) => ({ id: session.id, title: `${session.title} — ${new Date(session.date).toLocaleDateString()}` }))} />
            <AssessmentReleaser sessions={courseSessions.map((session) => ({ id: session.id, title: `${session.title} — ${new Date(session.date).toLocaleDateString()}` }))} />
          </div>
        </>
      )}

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Course modules & sessions</CardTitle>
            <CardDescription>View and manage all modules and their sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {modules.length > 0 ? (
              <div className="space-y-4">
                {modules.map((module) => (
                  <details key={module.id} className="rounded-lg border p-4">
                    <summary className="cursor-pointer font-semibold text-sm hover:text-primary">
                      {module.title} ({module.sessions.length} sessions)
                    </summary>
                    {module.sessions.length > 0 ? (
                      <div className="mt-3 ml-4 space-y-2 border-l-2 border-slate-200 pl-4">
                        {module.sessions.map((session) => (
                          <div key={session.id} className="text-sm">
                            <p className="font-medium">{session.title}</p>
                            <p className="text-xs text-slate-500">{new Date(session.date).toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-slate-500">No sessions in this module yet.</p>
                    )}
                  </details>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600">No modules created yet. Create your first module above.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <AssessmentReleaser sessions={courseSessions.map((session) => ({ id: session.id, title: `${session.title} — ${new Date(session.date).toLocaleDateString()}` }))} />

      <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
        <div>
          <h2 className="text-2xl font-semibold">Session recordings</h2>
          <p className="text-sm text-muted-foreground">Upload or replace session videos for this course.</p>
        </div>
        {courseSessions.length > 0 ? (
          <VideoUploadForm
            sessions={courseSessions.map((session) => ({
              id: session.id,
              title: `${session.title} — ${new Date(session.date).toLocaleDateString()} (${session.module.course.name})`,
            }))}
          />
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
            No sessions are available yet. Create a session before uploading recordings.
          </div>
        )}
      </section>

      <CourseDetailManager course={course} />
    </div>
  );
}
