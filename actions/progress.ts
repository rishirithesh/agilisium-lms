'use server';

import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { unlockFirstSessionForCourse, unlockNextSessionOnCompletion } from '@/lib/session-unlock';

const MINIMUM_VIDEO_COMPLETION_PERCENT = 90;

async function getSessionProgress(sessionId: string, studentId: string) {
  return db.studentSessionProgress.findUnique({
    where: { sessionId_studentId: { sessionId, studentId } },
  });
}

async function calculateSessionProgressMetrics(
  sessionId: string,
  studentId: string,
  watchedSeconds?: number,
  durationSeconds?: number,
) {
  const sessionRecord = await db.session.findUnique({
    where: { id: sessionId },
    include: {
      assignments: { select: { id: true } },
      assessments: { select: { id: true } },
      video: { select: { id: true } },
    },
  });

  if (!sessionRecord) {
    throw new Error('Session not found.');
  }

  const existingProgress = await getSessionProgress(sessionId, studentId);
  const assignmentCount = sessionRecord.assignments.length;
  const assessmentCount = sessionRecord.assessments.length;

  const [assignmentSubmissions, assessmentSubmissions] = await Promise.all([
    assignmentCount > 0
      ? db.submission.count({ where: { assignment: { sessionId }, studentId } })
      : Promise.resolve(0),
    assessmentCount > 0
      ? db.assessmentSubmission.count({ where: { assessment: { sessionId }, studentId } })
      : Promise.resolve(0),
  ]);

  const assignmentPercent = assignmentCount === 0 ? 100 : Math.round((assignmentSubmissions / assignmentCount) * 100);
  const assessmentPercent = assessmentCount === 0 ? 100 : Math.round((assessmentSubmissions / assessmentCount) * 100);

  let watchPercent = existingProgress?.watchPercent ?? 0;
  if (sessionRecord.video) {
    if (typeof watchedSeconds === 'number' && typeof durationSeconds === 'number' && durationSeconds > 0) {
      watchPercent = Math.max(watchPercent, Math.min(100, Math.round((watchedSeconds / durationSeconds) * 100)));
    }
  } else {
    watchPercent = 100;
  }

  const isCompleted = watchPercent >= MINIMUM_VIDEO_COMPLETION_PERCENT && assignmentPercent === 100 && assessmentPercent === 100;

  return {
    watchPercent,
    assignmentPercent,
    assessmentPercent,
    isCompleted,
  };
}

async function updateStudentCourseProgress(courseId: string, studentId: string) {
  // Get all modules for the course
  const modules = await db.module.findMany({
    where: { courseId },
    select: { id: true },
  });

  const moduleIds = modules.map((m) => m.id);

  // Get all sessions in those modules
  const sessions = await db.session.findMany({
    where: { moduleId: { in: moduleIds } },
    select: { id: true, video: { select: { id: true } } },
  });

  const sessionIds = sessions.map((session) => session.id);
  const sessionProgressRecords = await db.studentSessionProgress.findMany({
    where: {
      studentId,
      sessionId: { in: sessionIds },
    },
  });

  const progressMap = new Map(sessionProgressRecords.map((record) => [record.sessionId, record]));
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((session) => progressMap.get(session.id)?.isCompleted).length;

  const sessionProgressPercent = totalSessions === 0 ? 0 : Math.round((completedSessions / totalSessions) * 100);
  const videoWatchPercent = totalSessions === 0
    ? 0
    : Math.round(
        sessions.reduce((sum, session) => {
          const record = progressMap.get(session.id);
          return sum + (record?.watchPercent ?? (session.video ? 0 : 100));
        }, 0) / totalSessions,
      );
  const assignmentScorePercent = totalSessions === 0
    ? 0
    : Math.round(
        sessions.reduce((sum, session) => sum + (progressMap.get(session.id)?.assignmentPercent ?? 0), 0) / totalSessions,
      );
  const assessmentScorePercent = totalSessions === 0
    ? 0
    : Math.round(
        sessions.reduce((sum, session) => sum + (progressMap.get(session.id)?.assessmentPercent ?? 0), 0) / totalSessions,
      );

  await db.studentProgress.upsert({
    where: { courseId_studentId: { courseId, studentId } },
    create: {
      courseId,
      studentId,
      sessionProgressPercent,
      videoWatchPercent,
      assignmentScorePercent,
      assessmentScorePercent,
    },
    update: {
      sessionProgressPercent,
      videoWatchPercent,
      assignmentScorePercent,
      assessmentScorePercent,
    },
  });

  const courseCompletion = await db.courseCompletion.findUnique({
    where: { courseId_studentId: { courseId, studentId } },
  });

  if (courseCompletion && sessionProgressPercent === 100 && courseCompletion.status !== 'COMPLETED') {
    await db.courseCompletion.update({
      where: { id: courseCompletion.id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });
  }
}

export async function selfEnrollInCourseTrack(courseId: string, securityCode: string) {
  try {
    const sessionUser = await auth();
    if (!sessionUser) return { error: 'Authentication failed.' };
    const userId = (sessionUser.user as any).id;

    const courseTarget = await db.course.findUnique({ where: { id: courseId } });
    if (!courseTarget) return { error: 'Course not found.' };

    if (courseTarget.passwordCode?.trim() !== securityCode.trim()) {
      return { error: 'Invalid course password.' };
    }

    const existingEnrollment = await db.courseEnrollment.findUnique({
      where: { courseId_studentId: { courseId, studentId: userId } },
    });

    if (existingEnrollment) {
      return { error: 'Already enrolled in this course.' };
    }

    await db.courseEnrollment.create({ data: { studentId: userId, courseId } });

    await db.courseCompletion.upsert({
      where: { courseId_studentId: { courseId, studentId: userId } },
      create: { courseId, studentId: userId, status: 'IN_PROGRESS' },
      update: { status: 'IN_PROGRESS' },
    });

    await db.studentProgress.upsert({
      where: { courseId_studentId: { courseId, studentId: userId } },
      create: {
        courseId,
        studentId: userId,
      },
      update: {},
    });

    // Get all modules for the course, then get all sessions in those modules
    const modules = await db.module.findMany({
      where: { courseId },
      select: { id: true },
    });

    const moduleIds = modules.map((m) => m.id);
    const courseSessions = moduleIds.length > 0
      ? await db.session.findMany({
          where: { moduleId: { in: moduleIds } },
          select: { id: true },
        })
      : [];

    // Create session progress records but DO NOT unlock them yet
    if (courseSessions.length > 0) {
      await db.studentSessionProgress.createMany({
        data: courseSessions.map((session) => ({ sessionId: session.id, studentId: userId })),
        skipDuplicates: true,
      });
    }

    // Now unlock only the first session
    await unlockFirstSessionForCourse(courseId, userId);

    revalidatePath('/student/dashboard');
    return { success: `Successfully enrolled in: ${courseTarget.name}` };
  } catch (error: any) {
    return { error: error.message || 'Enrollment failed.' };
  }
}

export async function updateVideoPlaybackTelemetry(videoId: string, watchedSeconds: number, duration: number) {
  try {
    const sessionUser = await auth();
    if (!sessionUser) return { error: 'Authentication failed.' };
    const userId = (sessionUser.user as any).id;

    if (typeof duration !== 'number' || duration <= 0) {
      return { error: 'Invalid video duration.' };
    }

    const video = await db.video.findUnique({
      where: { id: videoId },
      include: {
        session: {
          select: {
            id: true,
            moduleId: true,
            module: { select: { courseId: true } },
          },
        },
      },
    });

    if (!video) {
      return { error: 'Video not found.' };
    }

    const sessionId = video.session.id;
    const courseId = video.session.module.courseId;
    const computedWatchPercent = Math.min(100, Math.round((watchedSeconds / duration) * 100));
    const existingProgress = await getSessionProgress(sessionId, userId);

    await db.studentSessionProgress.upsert({
      where: { sessionId_studentId: { sessionId, studentId: userId } },
      create: {
        sessionId,
        studentId: userId,
        watchedSeconds,
        watchPercent: computedWatchPercent,
      },
      update: {
        watchedSeconds: Math.max(existingProgress?.watchedSeconds ?? 0, watchedSeconds),
        watchPercent: Math.max(existingProgress?.watchPercent ?? 0, computedWatchPercent),
      },
    });

    const metrics = await calculateSessionProgressMetrics(sessionId, userId, watchedSeconds, duration);
    await db.studentSessionProgress.update({
      where: { sessionId_studentId: { sessionId, studentId: userId } },
      data: {
        watchPercent: metrics.watchPercent,
        assignmentPercent: metrics.assignmentPercent,
        assessmentPercent: metrics.assessmentPercent,
        isCompleted: metrics.isCompleted,
        completedAt: metrics.isCompleted && !existingProgress?.completedAt ? new Date() : existingProgress?.completedAt ?? null,
      },
    });

    // If session just completed, unlock the next session
    if (metrics.isCompleted && !existingProgress?.isCompleted) {
      await unlockNextSessionOnCompletion(sessionId, userId);
    }

    await updateStudentCourseProgress(courseId, userId);
    revalidatePath('/student/dashboard');

    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Video tracking failed.' };
  }
}

export async function refreshSessionProgressForStudent(sessionId: string, studentId: string) {
  try {
    const metrics = await calculateSessionProgressMetrics(sessionId, studentId);
    const sessionRecord = await db.session.findUnique({
      where: { id: sessionId },
      select: {
        moduleId: true,
        module: { select: { courseId: true } },
      },
    });

    if (!sessionRecord) {
      throw new Error('Session not found.');
    }

    const courseId = sessionRecord.module.courseId;
    const existingProgress = await getSessionProgress(sessionId, studentId);
    
    await db.studentSessionProgress.upsert({
      where: { sessionId_studentId: { sessionId, studentId } },
      create: {
        sessionId,
        studentId,
        watchPercent: metrics.watchPercent,
        assignmentPercent: metrics.assignmentPercent,
        assessmentPercent: metrics.assessmentPercent,
        isCompleted: metrics.isCompleted,
        completedAt: metrics.isCompleted ? new Date() : undefined,
      },
      update: {
        watchPercent: metrics.watchPercent,
        assignmentPercent: metrics.assignmentPercent,
        assessmentPercent: metrics.assessmentPercent,
        isCompleted: metrics.isCompleted,
        completedAt: metrics.isCompleted ? existingProgress?.completedAt ?? new Date() : null,
      },
    });

    // If session just completed, unlock the next session
    if (metrics.isCompleted && !existingProgress?.isCompleted) {
      await unlockNextSessionOnCompletion(sessionId, studentId);
    }

    await updateStudentCourseProgress(courseId, studentId);

    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Unable to refresh session progress.' };
  }
}

export async function submitAssessmentAttemptAnswers(courseId: string, answers: number[]) {
  try {
    const sessionUser = await auth();
    if (!sessionUser) return { error: 'Authentication failed.' };

    return { success: 'Submitted via API.' };
  } catch (error: any) {
    return { error: error.message || 'Submission failed.' };
  }
}

export async function createAchievementOnCourseCompletion(courseId: string, studentId: string, finalScore: number) {
  try {
    // Check if student has already earned this achievement
    const existingAchievement = await db.achievement.findUnique({
      where: { courseId_studentId: { courseId, studentId } },
    });

    if (existingAchievement) {
      return { success: false, message: 'Achievement already exists for this course' };
    }

    // Create new achievement
    const achievement = await db.achievement.create({
      data: {
        courseId,
        studentId,
        completionDate: new Date(),
        finalScore,
        badgeUrl: 'https://via.placeholder.com/100x100?text=Achievement+Badge',
      },
      include: {
        course: { select: { name: true } },
        student: { select: { name: true } },
      },
    });

    return { success: true, data: achievement };
  } catch (error: any) {
    return { error: error.message || 'Failed to create achievement.' };
  }
}
