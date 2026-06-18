'use server';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selfEnrollInCourseTrack = selfEnrollInCourseTrack;
exports.updateVideoPlaybackTelemetry = updateVideoPlaybackTelemetry;
exports.refreshSessionProgressForStudent = refreshSessionProgressForStudent;
exports.submitAssessmentAttemptAnswers = submitAssessmentAttemptAnswers;
const db_1 = require("@/lib/db");
const auth_1 = require("@/lib/auth");
const cache_1 = require("next/cache");
const MINIMUM_VIDEO_COMPLETION_PERCENT = 90;
async function getSessionProgress(sessionId, studentId) {
    return db_1.db.studentSessionProgress.findUnique({
        where: { sessionId_studentId: { sessionId, studentId } },
    });
}
async function calculateSessionProgressMetrics(sessionId, studentId, watchedSeconds, durationSeconds) {
    const sessionRecord = await db_1.db.session.findUnique({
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
            ? db_1.db.submission.count({ where: { assignment: { sessionId }, studentId } })
            : Promise.resolve(0),
        assessmentCount > 0
            ? db_1.db.assessmentSubmission.count({ where: { assessment: { sessionId }, studentId } })
            : Promise.resolve(0),
    ]);
    const assignmentPercent = assignmentCount === 0 ? 100 : Math.round((assignmentSubmissions / assignmentCount) * 100);
    const assessmentPercent = assessmentCount === 0 ? 100 : Math.round((assessmentSubmissions / assessmentCount) * 100);
    let watchPercent = existingProgress?.watchPercent ?? 0;
    if (sessionRecord.video) {
        if (typeof watchedSeconds === 'number' && typeof durationSeconds === 'number' && durationSeconds > 0) {
            watchPercent = Math.max(watchPercent, Math.min(100, Math.round((watchedSeconds / durationSeconds) * 100)));
        }
    }
    else {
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
async function updateStudentCourseProgress(courseId, studentId) {
    const sessions = await db_1.db.session.findMany({
        where: { courseId },
        select: { id: true, video: { select: { id: true } } },
    });
    const sessionIds = sessions.map((session) => session.id);
    const sessionProgressRecords = await db_1.db.studentSessionProgress.findMany({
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
        : Math.round(sessions.reduce((sum, session) => {
            const record = progressMap.get(session.id);
            return sum + (record?.watchPercent ?? (session.video ? 0 : 100));
        }, 0) / totalSessions);
    const assignmentScorePercent = totalSessions === 0
        ? 0
        : Math.round(sessions.reduce((sum, session) => sum + (progressMap.get(session.id)?.assignmentPercent ?? 0), 0) / totalSessions);
    const assessmentScorePercent = totalSessions === 0
        ? 0
        : Math.round(sessions.reduce((sum, session) => sum + (progressMap.get(session.id)?.assessmentPercent ?? 0), 0) / totalSessions);
    await db_1.db.studentProgress.upsert({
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
    const courseCompletion = await db_1.db.courseCompletion.findUnique({
        where: { courseId_studentId: { courseId, studentId } },
    });
    if (courseCompletion && sessionProgressPercent === 100 && courseCompletion.status !== 'COMPLETED') {
        await db_1.db.courseCompletion.update({
            where: { id: courseCompletion.id },
            data: {
                status: 'COMPLETED',
                completedAt: new Date(),
            },
        });
    }
}
async function selfEnrollInCourseTrack(courseId, securityCode) {
    try {
        const sessionUser = await (0, auth_1.auth)();
        if (!sessionUser)
            return { error: 'Authentication failed.' };
        const userId = sessionUser.user.id;
        const courseTarget = await db_1.db.course.findUnique({ where: { id: courseId } });
        if (!courseTarget)
            return { error: 'Course not found.' };
        if (courseTarget.passwordCode?.trim() !== securityCode.trim()) {
            return { error: 'Invalid course password.' };
        }
        const existingEnrollment = await db_1.db.courseEnrollment.findUnique({
            where: { courseId_studentId: { courseId, studentId: userId } },
        });
        if (existingEnrollment) {
            return { error: 'Already enrolled in this course.' };
        }
        await db_1.db.courseEnrollment.create({ data: { studentId: userId, courseId } });
        await db_1.db.courseCompletion.upsert({
            where: { courseId_studentId: { courseId, studentId: userId } },
            create: { courseId, studentId: userId, status: 'IN_PROGRESS' },
            update: { status: 'IN_PROGRESS' },
        });
        await db_1.db.studentProgress.upsert({
            where: { courseId_studentId: { courseId, studentId: userId } },
            create: {
                courseId,
                studentId: userId,
            },
            update: {},
        });
        const courseSessions = await db_1.db.session.findMany({ where: { courseId }, select: { id: true } });
        if (courseSessions.length > 0) {
            await db_1.db.studentSessionProgress.createMany({
                data: courseSessions.map((session) => ({ sessionId: session.id, studentId: userId })),
                skipDuplicates: true,
            });
        }
        (0, cache_1.revalidatePath)('/student/dashboard');
        return { success: `Successfully enrolled in: ${courseTarget.name}` };
    }
    catch (error) {
        return { error: error.message || 'Enrollment failed.' };
    }
}
async function updateVideoPlaybackTelemetry(videoId, watchedSeconds, duration) {
    try {
        const sessionUser = await (0, auth_1.auth)();
        if (!sessionUser)
            return { error: 'Authentication failed.' };
        const userId = sessionUser.user.id;
        if (typeof duration !== 'number' || duration <= 0) {
            return { error: 'Invalid video duration.' };
        }
        const video = await db_1.db.video.findUnique({
            where: { id: videoId },
            include: { session: { select: { id: true, courseId: true } } },
        });
        if (!video) {
            return { error: 'Video not found.' };
        }
        const sessionId = video.session.id;
        const computedWatchPercent = Math.min(100, Math.round((watchedSeconds / duration) * 100));
        const existingProgress = await getSessionProgress(sessionId, userId);
        await db_1.db.studentSessionProgress.upsert({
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
        await db_1.db.studentSessionProgress.update({
            where: { sessionId_studentId: { sessionId, studentId: userId } },
            data: {
                watchPercent: metrics.watchPercent,
                assignmentPercent: metrics.assignmentPercent,
                assessmentPercent: metrics.assessmentPercent,
                isCompleted: metrics.isCompleted,
                completedAt: metrics.isCompleted && !existingProgress?.completedAt ? new Date() : existingProgress?.completedAt ?? null,
            },
        });
        await updateStudentCourseProgress(video.session.courseId, userId);
        (0, cache_1.revalidatePath)('/student/dashboard');
        return { success: true };
    }
    catch (error) {
        return { error: error.message || 'Video tracking failed.' };
    }
}
async function refreshSessionProgressForStudent(sessionId, studentId) {
    try {
        const metrics = await calculateSessionProgressMetrics(sessionId, studentId);
        const sessionRecord = await db_1.db.session.findUnique({ where: { id: sessionId }, select: { courseId: true } });
        if (!sessionRecord) {
            throw new Error('Session not found.');
        }
        const existingProgress = await getSessionProgress(sessionId, studentId);
        await db_1.db.studentSessionProgress.upsert({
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
        await updateStudentCourseProgress(sessionRecord.courseId, studentId);
        return { success: true };
    }
    catch (error) {
        return { error: error.message || 'Unable to refresh session progress.' };
    }
}
async function submitAssessmentAttemptAnswers(courseId, answers) {
    try {
        const sessionUser = await (0, auth_1.auth)();
        if (!sessionUser)
            return { error: 'Authentication failed.' };
        return { success: 'Submitted via API.' };
    }
    catch (error) {
        return { error: error.message || 'Submission failed.' };
    }
}
