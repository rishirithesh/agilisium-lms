'use server';

import { db } from '@/lib/db';

const SESSION_UNLOCK_DURATION_DAYS = 7;

/**
 * Get all sessions for a module in order
 */
export async function getModuleSessionsInOrder(moduleId: string) {
  return db.session.findMany({
    where: { moduleId },
    orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    include: {
      module: { select: { courseId: true } },
    },
  });
}

/**
 * Get the position of a session within its module
 */
export async function getSessionPositionInModule(sessionId: string): Promise<{ position: number; total: number } | null> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: { moduleId: true },
  });

  if (!session) return null;

  const sessions = await getModuleSessionsInOrder(session.moduleId);
  const position = sessions.findIndex((s) => s.id === sessionId);

  if (position === -1) return null;

  return {
    position: position + 1, // 1-indexed
    total: sessions.length,
  };
}

/**
 * Check if a session is currently unlocked for a student
 */
export async function isSessionUnlocked(sessionId: string, studentId: string): Promise<boolean> {
  const progress = await db.studentSessionProgress.findUnique({
    where: { sessionId_studentId: { sessionId, studentId } },
  });

  if (!progress) return false;
  if (!progress.unlockedAt) return false;

  // Check if still within the 7-day window
  const now = new Date();
  if (progress.expiresAt && now > progress.expiresAt) {
    return false; // Session has expired
  }

  return true;
}

/**
 * Check if a session has expired
 */
export async function isSessionExpired(sessionId: string, studentId: string): Promise<boolean> {
  const progress = await db.studentSessionProgress.findUnique({
    where: { sessionId_studentId: { sessionId, studentId } },
  });

  if (!progress || !progress.expiresAt) return false;

  return new Date() > progress.expiresAt;
}

/**
 * Get when a session will expire (or null if not unlocked)
 */
export async function getSessionExpiryDate(sessionId: string, studentId: string): Promise<Date | null> {
  const progress = await db.studentSessionProgress.findUnique({
    where: { sessionId_studentId: { sessionId, studentId } },
  });

  return progress?.expiresAt ?? null;
}

/**
 * Unlock the first session for a student in a course
 * Called when student enrolls in a course
 */
export async function unlockFirstSessionForCourse(courseId: string, studentId: string) {
  // Get all modules for the course
  const modules = await db.module.findMany({
    where: { courseId },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    select: { id: true },
  });

  if (modules.length === 0) return;

  // Get the first session from the first module
  const firstSession = await db.session.findFirst({
    where: { moduleId: modules[0].id },
    orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    select: { id: true },
  });

  if (!firstSession) return;

  // Unlock this session for the student
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_UNLOCK_DURATION_DAYS * 24 * 60 * 60 * 1000);

  await db.studentSessionProgress.update({
    where: { sessionId_studentId: { sessionId: firstSession.id, studentId } },
    data: {
      unlockedAt: now,
      expiresAt,
    },
  });
}

/**
 * Unlock the next session when the current session is completed
 */
export async function unlockNextSessionOnCompletion(sessionId: string, studentId: string) {
  // Get current session and module
  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: { moduleId: true, module: { select: { courseId: true } } },
  });

  if (!session) return;

  const sessions = await getModuleSessionsInOrder(session.moduleId);
  const currentIndex = sessions.findIndex((s) => s.id === sessionId);

  if (currentIndex === -1) return;

  // Check if there's a next session in the same module
  if (currentIndex + 1 < sessions.length) {
    const nextSession = sessions[currentIndex + 1];
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_UNLOCK_DURATION_DAYS * 24 * 60 * 60 * 1000);

    await db.studentSessionProgress.update({
      where: { sessionId_studentId: { sessionId: nextSession.id, studentId } },
      data: {
        unlockedAt: now,
        expiresAt,
      },
    });
    return;
  }

  // If no next session in this module, check if there's a next module
  const currentModule = await db.module.findUnique({
    where: { id: session.moduleId },
    select: { courseId: true, order: true },
  });

  if (!currentModule) return;

  const nextModule = await db.module.findFirst({
    where: {
      courseId: currentModule.courseId,
      order: { gt: currentModule.order },
    },
    orderBy: { order: 'asc' },
    select: { id: true },
  });

  if (!nextModule) return;

  // Unlock first session in next module
  const firstSessionInNextModule = await db.session.findFirst({
    where: { moduleId: nextModule.id },
    orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    select: { id: true },
  });

  if (!firstSessionInNextModule) return;

  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_UNLOCK_DURATION_DAYS * 24 * 60 * 60 * 1000);

  await db.studentSessionProgress.update({
    where: { sessionId_studentId: { sessionId: firstSessionInNextModule.id, studentId } },
    data: {
      unlockedAt: now,
      expiresAt,
    },
  });
}

/**
 * Get accessible sessions for a student in a course
 * (Returns only sessions that are currently unlocked and not expired)
 */
export async function getAccessibleSessions(courseId: string, studentId: string) {
  const modules = await db.module.findMany({
    where: { courseId },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
  });

  const sessionProgresses = await db.studentSessionProgress.findMany({
    where: { studentId },
    include: {
      session: true,
    },
  });

  const accessibleSessions = [];
  const now = new Date();

  for (const progress of sessionProgresses) {
    if (modules.some((m) => m.id === progress.session.moduleId)) {
      // Check if unlocked and not expired
      if (progress.unlockedAt && (!progress.expiresAt || now <= progress.expiresAt)) {
        accessibleSessions.push(progress.session);
      }
    }
  }

  return accessibleSessions.sort((a, b) => {
    const aModule = modules.find((m) => m.id === a.moduleId);
    const bModule = modules.find((m) => m.id === b.moduleId);
    if (!aModule || !bModule) return 0;
    if (aModule.order !== bModule.order) return aModule.order - bModule.order;
    return a.date.getTime() - b.date.getTime();
  });
}

/**
 * Check if student can access a session (is it unlocked and not expired?)
 */
export async function canAccessSession(sessionId: string, studentId: string): Promise<boolean> {
  const progress = await db.studentSessionProgress.findUnique({
    where: { sessionId_studentId: { sessionId, studentId } },
  });

  if (!progress) return false;

  // Not unlocked yet
  if (!progress.unlockedAt) return false;

  // Check expiry
  const now = new Date();
  if (progress.expiresAt && now > progress.expiresAt) {
    return false;
  }

  return true;
}

/**
 * Get session access information for a student
 */
export async function getSessionAccessInfo(sessionId: string, studentId: string) {
  const progress = await db.studentSessionProgress.findUnique({
    where: { sessionId_studentId: { sessionId, studentId } },
  });

  if (!progress) {
    return {
      unlocked: false,
      expired: false,
      accessible: false,
      unlockedAt: null,
      expiresAt: null,
    };
  }

  const now = new Date();
  const expired = progress.expiresAt ? now > progress.expiresAt : false;
  const unlocked = progress.unlockedAt !== null;
  const accessible = unlocked && !expired;

  return {
    unlocked,
    expired,
    accessible,
    unlockedAt: progress.unlockedAt,
    expiresAt: progress.expiresAt,
  };
}
