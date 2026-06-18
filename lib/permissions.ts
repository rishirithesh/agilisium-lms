import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
import { Role } from '@prisma/client';

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }
  return session.user;
}

export async function requireRole(...roles: Role[]) {
  const session = await auth();
  const userRole = (session?.user as any)?.role;
  if (!userRole || !roles.includes(userRole)) {
    throw new Error('Forbidden');
  }
  return session.user;
}

export async function isAdmin() {
  const session = await auth();
  return (session?.user as any)?.role === 'OVERALL_ADMIN';
}

export async function isCourseAdminOrAbove() {
  const session = await auth();
  const role = (session?.user as any)?.role;
  return role === 'OVERALL_ADMIN' || role === 'COURSE_ADMIN';
}

export async function isSessionHostOrAbove() {
  const session = await auth();
  const role = (session?.user as any)?.role;
  return role === 'OVERALL_ADMIN' || role === 'COURSE_ADMIN' || role === 'SESSION_HOST';
}

export function hasPermission(userRole: Role, requiredRole: Role | Role[]): boolean {
  const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  return requiredRoles.includes(userRole);
}

export async function canManageCourse(courseId: string, userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) return false;
  if (user.role === 'OVERALL_ADMIN') return true;
  if (user.role !== 'COURSE_ADMIN') return false;

  // Check if user is assigned as course admin for this course
  const courseAdmin = await (prisma as any).courseAdmin.findUnique({
    where: {
      courseId_userId: {
        courseId,
        userId,
      },
    },
  });

  return !!courseAdmin;
}

export async function canHostSession(sessionId: string, userId: string): Promise<boolean> {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
  });

  if (!session) return false;
  return session.hostId === userId;
}

export async function createErrorResponse(error: any, status: number = 500) {
  const message = error instanceof Error ? error.message : 'Internal server error';
  return NextResponse.json({ success: false, error: message }, { status });
}

export async function createSuccessResponse<T>(data: T, status: number = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

export function calculateProgress(progress: any): number {
  const weights = {
    sessionProgressPercent: 0.25,
    videoWatchPercent: 0.25,
    assignmentScorePercent: 0.2,
    assessmentScorePercent: 0.2,
    attendancePercent: 0.1,
  };

  let total = 0;
  let count = 0;

  for (const [key, weight] of Object.entries(weights)) {
    if (progress[key] !== undefined) {
      total += (progress[key] as number) * (weight as number);
      count++;
    }
  }

  return count > 0 ? Math.round(total) : 0;
}

export function getPaginationParams(page?: number, limit?: number) {
  const p = Math.max(1, page || 1);
  const l = Math.min(100, limit || 10);
  return {
    page: p,
    limit: l,
    skip: (p - 1) * l,
  };
}
