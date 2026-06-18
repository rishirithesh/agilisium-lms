'use server';

import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { courseSchema, CourseInput, sessionSchema, SessionInput, moduleSchema, ModuleInput } from '@/schemas/course';
import { canManageCourse } from '@/lib/permissions';
import { revalidatePath } from 'next/cache';

async function verifyCourseAdmin() {
  const session = await auth();
  if (!session || !['OVERALL_ADMIN', 'COURSE_ADMIN'].includes((session.user as any)?.role)) {
    throw new Error('Unauthorized. Course Admin privileges required.');
  }
  return session.user;
}

export async function createCourse(input: CourseInput) {
  try {
    await verifyCourseAdmin();
    const result = courseSchema.safeParse(input);
    if (!result.success) return { error: result.error.errors[0].message };

    const course = await db.course.create({
      data: {
        name: result.data.name,
        description: result.data.description,
        thumbnailUrl: result.data.thumbnailUrl,
        startDate: new Date(result.data.startDate),
        endDate: new Date(result.data.endDate),
        passwordCode: result.data.passwordCode,
      },
    });

    revalidatePath('/course-admin/dashboard');
    return { success: 'Course created successfully.', courseId: course.id };
  } catch (error: any) {
    return { error: error.message || 'Failed to create course.' };
  }
}

export async function createModule(input: ModuleInput) {
  try {
    const user = await verifyCourseAdmin();
    const result = moduleSchema.safeParse(input);
    if (!result.success) return { error: result.error.errors[0].message };

    // Verify course exists
    const course = await db.course.findUnique({
      where: { id: result.data.courseId },
    });

    if (!course) {
      return { error: 'Course not found.' };
    }

    // Verify course admin permission
    if ((user as any).role === 'COURSE_ADMIN') {
      const hasPermission = await canManageCourse(result.data.courseId, (user as any).id);
      if (!hasPermission) {
        return { error: 'You do not manage this course.' };
      }
    }

    const module = await db.module.create({
      data: {
        courseId: result.data.courseId,
        title: result.data.title,
        description: result.data.description,
        order: result.data.order,
      },
    });

    revalidatePath(`/course-admin/courses/${result.data.courseId}`);
    return { success: 'Module created successfully.', moduleId: module.id };
  } catch (error: any) {
    return { error: error.message || 'Failed to create module.' };
  }
}

export async function createSession(input: SessionInput) {
  try {
    const user = await verifyCourseAdmin();
    const result = sessionSchema.safeParse(input);
    if (!result.success) return { error: result.error.errors[0].message };

    // Verify module exists and get the course
    const module = await db.module.findUnique({
      where: { id: result.data.moduleId },
      include: { course: true },
    });

    if (!module) {
      return { error: 'Module not found.' };
    }

    // Verify course admin permission
    if ((user as any).role === 'COURSE_ADMIN') {
      const hasPermission = await canManageCourse(module.courseId, (user as any).id);
      if (!hasPermission) {
        return { error: 'You do not manage this course.' };
      }
    }

    const session = await db.session.create({
      data: {
        moduleId: result.data.moduleId,
        hostId: result.data.hostId,
        title: result.data.title,
        description: result.data.description,
        date: new Date(result.data.date),
      },
    });

    revalidatePath(`/course-admin/courses/${module.courseId}`);
    return { success: 'Session created successfully.', sessionId: session.id };
  } catch (error: any) {
    return { error: error.message || 'Failed to create session.' };
  }
}