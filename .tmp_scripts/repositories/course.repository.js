"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseRepository = void 0;
const db_1 = require("@/lib/db");
class CourseRepository {
    static async findByIdWithStructure(id) {
        return db_1.db.course.findUnique({
            where: { id },
            include: {
                sessions: {
                    orderBy: { date: 'asc' },
                    include: { video: true, host: true }
                },
                finalAssessment: true,
            }
        });
    }
    static async enrollUser(userId, courseId) {
        return db_1.db.courseEnrollment.create({
            data: { studentId: userId, courseId }
        });
    }
    static async checkEnrollment(userId, courseId) {
        const enrollment = await db_1.db.courseEnrollment.findUnique({
            where: { courseId_studentId: { courseId, studentId: userId } }
        });
        return !!enrollment;
    }
}
exports.CourseRepository = CourseRepository;
