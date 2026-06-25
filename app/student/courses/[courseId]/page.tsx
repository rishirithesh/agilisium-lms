import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import CourseEnrollForm from '@/components/student/course-enroll-form';
import { CourseSessionTimeline } from '@/components/student/course-session-timeline';
import { AttendanceCalendar } from '@/components/course/attendance-calendar';
import { GraduationCap, ClipboardList } from 'lucide-react';

interface CourseDetailPageProps {
  params: {
    courseId: string;
  };
}

export default async function StudentCourseDetailPage({ params }: CourseDetailPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const course = await db.course.findUnique({
    where: { id: params.courseId },
    include: {
      modules: {
        include: {
          sessions: {
            include: {
              video: true,
              assignments: true,
              assessments: true,
              studentSessionProgress: {
                where: { studentId: session.user.id },
              },
            },
            orderBy: { date: 'asc' },
          },
        },
        orderBy: { order: 'asc' },
      },
      enrollments: {
        where: { studentId: session.user.id },
      },
    },
  });

  if (!course) {
    notFound();
  }

  const studentAttendanceRecords = await db.attendanceRecord.findMany({
    where: {
      studentId: session.user.id,
      attendance: {
        attendanceCalendar: {
          courseId: params.courseId,
        },
      },
    },
    include: {
      attendance: {
        include: {
          attendanceCalendar: true,
        },
      },
    },
  });

  const attendanceMap = new Map<string, 'present' | 'absent' | 'late'>();
  const attendancePriority = { present: 3, late: 2, absent: 1 };

  studentAttendanceRecords.forEach((record) => {
    const dateKey = record.attendance.attendanceCalendar.date.toISOString().slice(0, 10);
    const status = record.status.toLowerCase() as 'present' | 'absent' | 'late';
    const current = attendanceMap.get(dateKey);
    if (!current || attendancePriority[status] > attendancePriority[current]) {
      attendanceMap.set(dateKey, status);
    }
  });

  const attendanceRecords = Array.from(attendanceMap.entries()).map(([date, status]) => ({
    date,
    status,
  }));

  const enrolled = course.enrollments.length > 0;
  const allSessions = course.modules.flatMap((m) => m.sessions);
  const sessionCount = allSessions.length;

  const timelineSessions = allSessions
    .map((session) => {
      const progress = session.studentSessionProgress?.[0];
      const unlocked = !!progress?.unlockedAt;
      const expiresAt = progress?.expiresAt ?? null;
      const expired = expiresAt ? new Date() > expiresAt : false;
      const accessible = unlocked && !expired;

      return {
        id: session.id,
        title: session.title,
        description: session.description,
        date: session.date,
        video: session.video ? { id: session.video.id } : null,
        assignments: session.assignments || [],
        assessments: session.assessments || [],
        accessible,
        unlocked,
        expired,
        expiresAt,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.name}</h1>
          <p className="text-sm text-muted-foreground">View course details and enroll to begin your learning track.</p>
        </div>
        <Button asChild>
          <Link href="/student/courses">Back to catalog</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <GraduationCap className="h-4 w-4" />
            Available training path
          </div>
          <div className="space-y-4">
            <div className="text-sm text-slate-600">{course.description}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Learning sessions</div>
                <div className="mt-2 text-lg font-semibold">{sessionCount}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Duration</div>
                <div className="mt-2 text-lg font-semibold">{Math.ceil((course.endDate.getTime() - course.startDate.getTime()) / (1000 * 60 * 60 * 24))} days</div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Start date</div>
              <div className="mt-2 text-sm text-slate-700">{course.startDate.toDateString()}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">End date</div>
              <div className="mt-2 text-sm text-slate-700">{course.endDate.toDateString()}</div>
            </div>
          </div>

          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ClipboardList className="h-4 w-4" /> Course requirements
            </div>
            <p className="mt-2 text-sm text-slate-600">Complete all sessions and evaluations to earn an achievement badge for this learning program.</p>
          </div>
        </section>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Action</CardTitle>
              <CardDescription>{enrolled ? 'You are enrolled in this course.' : 'Enter the access code to join.'}</CardDescription>
            </CardHeader>
            <CardContent>
              <CourseEnrollForm courseId={course.id} enrolled={enrolled} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Course details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-slate-600">
                <div>
                  <div className="font-semibold">Course duration</div>
                  <div>{course.startDate.toDateString()} — {course.endDate.toDateString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      <section className="rounded-3xl border bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Attendance overview</h2>
            <p className="text-sm text-slate-600">This calendar reflects the attendance status recorded for you in this course.</p>
          </div>
        </div>
        {attendanceRecords.length > 0 ? (
          <div className="mt-6">
            <AttendanceCalendar records={attendanceRecords} />
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500 text-center">
            No attendance records are available for you yet.
          </div>
        )}
      </section>

      <CourseSessionTimeline courseId={course.id} sessions={timelineSessions} enrolled={enrolled} />
    </div>
  );
}
