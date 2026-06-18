import { db } from '@/lib/db';
import { Course, Prisma } from '@prisma/client';

export class CourseRepository {
  static async findByIdWithStructure(id: string) {
    return db.course.findUnique({
      where: { id },
      include: {
        modules: {
          orderBy: { title: 'asc' },
          include: {
            sessions: {
              orderBy: { date: 'asc' },
              include: { video: true, host: true }
            }
          }
        },
        finalAssessment: true,
      }
    });
  }

  static async enrollUser(userId: string, courseId: string) {
    return db.courseEnrollment.create({
      data: { studentId: userId, courseId }
    });
  }

  static async checkEnrollment(userId: string, courseId: string): Promise<boolean> {
    const enrollment = await db.courseEnrollment.findUnique({
      where: { courseId_studentId: { courseId, studentId: userId } }
    });
    return !!enrollment;
  }
}