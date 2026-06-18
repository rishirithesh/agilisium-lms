"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processVideoExpiration = processVideoExpiration;
exports.processAssignmentExpiration = processAssignmentExpiration;
exports.processAssessmentExpiration = processAssessmentExpiration;
exports.processCertificateGeneration = processCertificateGeneration;
exports.processEmailNotifications = processEmailNotifications;
exports.runAllJobs = runAllJobs;
const redis_1 = require("@/lib/redis");
const prisma_1 = require("@/lib/prisma");
const mail_1 = require("@/lib/mail");
const certificate_1 = require("@/lib/certificate");
const email_templates_1 = require("@/lib/email-templates");
const storage_1 = require("@/lib/storage");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
async function processVideoExpiration() {
    try {
        const now = new Date();
        const expiredVideos = await prisma_1.prisma.video.findMany({
            where: {
                expiresAt: {
                    lte: now,
                },
            },
        });
        for (const video of expiredVideos) {
            try {
                await (0, storage_1.deleteFile)(video.storageKey);
            }
            catch (error) {
                console.error(`Failed to delete expired video file ${video.storageKey}:`, error);
            }
            await prisma_1.prisma.video.delete({
                where: { id: video.id },
            });
        }
        console.log(`Processed ${expiredVideos.length} expired videos`);
    }
    catch (error) {
        console.error('Video expiration job failed:', error);
    }
}
async function processAssignmentExpiration() {
    try {
        const now = new Date();
        const expiredAssignments = await prisma_1.prisma.assignment.findMany({
            where: {
                expiresAt: {
                    lte: now,
                },
            },
            include: {
                session: {
                    include: {
                        course: true,
                    },
                },
            },
        });
        for (const assignment of expiredAssignments) {
            // Soft delete or mark as expired
            // For now, just mark in a tracking system
            await redis_1.redis.setex(`expired-assignment:${assignment.id}`, 86400 * 30, JSON.stringify(assignment));
        }
        console.log(`Processed ${expiredAssignments.length} expired assignments`);
    }
    catch (error) {
        console.error('Assignment expiration job failed:', error);
    }
}
async function processAssessmentExpiration() {
    try {
        const now = new Date();
        const expiredAssessments = await prisma_1.prisma.assessment.findMany({
            where: {
                expiresAt: {
                    lte: now,
                },
            },
        });
        for (const assessment of expiredAssessments) {
            // Mark as expired
            await redis_1.redis.setex(`expired-assessment:${assessment.id}`, 86400 * 30, JSON.stringify(assessment));
        }
        console.log(`Processed ${expiredAssessments.length} expired assessments`);
    }
    catch (error) {
        console.error('Assessment expiration job failed:', error);
    }
}
async function processCertificateGeneration() {
    try {
        const submissions = await prisma_1.prisma.finalAssessmentSubmission.findMany({
            where: {
                isPassed: true,
                status: 'EVALUATED',
            },
            include: {
                student: true,
                finalAssessment: {
                    include: {
                        course: true,
                    },
                },
            },
        });
        for (const submission of submissions) {
            const existingCert = await prisma_1.prisma.certificate.findFirst({
                where: {
                    studentId: submission.studentId,
                    courseId: submission.finalAssessment.courseId,
                },
            });
            if (existingCert)
                continue;
            const certificateCode = (0, certificate_1.generateUniqueCode)();
            const certificateData = {
                studentName: submission.student.name,
                studentEmail: submission.student.email,
                courseName: submission.finalAssessment.course.name,
                courseId: submission.finalAssessment.courseId,
                completionDate: new Date(),
                certificateId: certificateCode,
                passingScore: submission.score,
                qrCode: `${process.env.NEXTAUTH_URL}/verify-certificate/${certificateCode}`,
            };
            const pdfBuffer = await (0, certificate_1.generateCertificatePDF)(certificateData);
            const debugMode = process.env.DEBUG_CERT_JOB === 'true' || !process.env.MINIO_ENDPOINT || !process.env.SMTP_HOST;
            let storageKey = `certificates/${certificateCode}.pdf`;
            let downloadUrl = undefined;
            if (debugMode) {
                // Write PDF locally for debug/E2E verification and skip external uploads/emails
                const outDir = path_1.default.join(process.cwd(), 'tmp', 'certificates');
                try {
                    fs_1.default.mkdirSync(outDir, { recursive: true });
                    const outPath = path_1.default.join(outDir, `${certificateCode}.pdf`);
                    fs_1.default.writeFileSync(outPath, pdfBuffer);
                    downloadUrl = `file://${outPath}`;
                    storageKey = outPath;
                    console.log(`DEBUG: Wrote certificate to ${outPath}`);
                }
                catch (err) {
                    console.error('DEBUG: Failed to write certificate locally:', err);
                }
            }
            else {
                // Upload PDF to storage
                await (0, storage_1.uploadFile)(storageKey, pdfBuffer, 'application/pdf');
                downloadUrl = await (0, storage_1.getDownloadUrl)(storageKey);
            }
            // Create certificate record in DB
            const cert = await prisma_1.prisma.certificate.create({
                data: {
                    courseId: submission.finalAssessment.courseId,
                    studentId: submission.studentId,
                    uniqueCode: certificateCode,
                    passingScore: submission.score,
                    qrCodeUrl: `${process.env.NEXTAUTH_URL}/verify-certificate/${certificateCode}`,
                },
            });
            // Send email notification only when not in debug mode
            if (!debugMode) {
                await (0, email_templates_1.sendTemplateEmail)(submission.student.email, 'certificateIssued', submission.student.name, submission.finalAssessment.course.name, certificateCode);
            }
            else {
                console.log(`DEBUG: Skipping email for ${submission.student.email}`);
            }
        }
        console.log(`Generated certificates for ${submissions.length} submissions`);
    }
    catch (error) {
        console.error('Certificate generation job failed:', error);
    }
}
async function processEmailNotifications() {
    try {
        // Notifications are processed as they're queued
        // This job handles retry of failed notifications
        const failedNotifications = await redis_1.redis.keys('notification:retry:*');
        for (const key of failedNotifications) {
            const notification = await redis_1.redis.get(key);
            if (notification) {
                try {
                    const data = JSON.parse(notification);
                    await (0, mail_1.sendEmailNotification)(data.to, data.subject, data.body);
                    await redis_1.redis.del(key);
                }
                catch (error) {
                    console.error(`Failed to retry notification ${key}:`, error);
                }
            }
        }
        console.log(`Retried ${failedNotifications.length} failed notifications`);
    }
    catch (error) {
        console.error('Email notification job failed:', error);
    }
}
async function runAllJobs() {
    console.log('Running background jobs...');
    await Promise.all([
        processVideoExpiration(),
        processAssignmentExpiration(),
        processAssessmentExpiration(),
        processCertificateGeneration(),
        processEmailNotifications(),
    ]);
    console.log('Background jobs completed');
}
