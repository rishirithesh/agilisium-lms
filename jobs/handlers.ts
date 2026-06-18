import { redis } from '@/lib/redis';
import { prisma } from '@/lib/prisma';
import { sendEmailNotification } from '@/lib/mail';
import { generateCertificatePDF, generateUniqueCode } from '@/lib/certificate';
import { sendTemplateEmail } from '@/lib/email-templates';
import { getDownloadUrl, uploadFile, deleteFile } from '@/lib/storage';
import fs from 'fs';
import path from 'path';

export async function processVideoExpiration() {
  try {
    const now = new Date();
    const expiredVideos = await prisma.video.findMany({
      where: {
        expiresAt: {
          lte: now,
        },
      },
    });

    for (const video of expiredVideos) {
      try {
        await deleteFile(video.storageKey);
      } catch (error) {
        console.error(`Failed to delete expired video file ${video.storageKey}:`, error);
      }
      await prisma.video.delete({
        where: { id: video.id },
      });
    }

    console.log(`Processed ${expiredVideos.length} expired videos`);
  } catch (error) {
    console.error('Video expiration job failed:', error);
  }
}

export async function processAssignmentExpiration() {
  try {
    const now = new Date();
    const expiredAssignments = await prisma.assignment.findMany({
      where: {
        expiresAt: {
          lte: now,
        },
      },
      include: { session: { include: { module: { include: { course: true } } } } },
    });

    for (const assignment of expiredAssignments) {
      // Soft delete or mark as expired
      // For now, just mark in a tracking system
      await redis.setex(`expired-assignment:${assignment.id}`, 86400 * 30, JSON.stringify(assignment));
    }

    console.log(`Processed ${expiredAssignments.length} expired assignments`);
  } catch (error) {
    console.error('Assignment expiration job failed:', error);
  }
}

export async function processAssessmentExpiration() {
  try {
    const now = new Date();
    const expiredAssessments = await prisma.assessment.findMany({
      where: {
        expiresAt: {
          lte: now,
        },
      },
    });

    for (const assessment of expiredAssessments) {
      // Mark as expired
      await redis.setex(`expired-assessment:${assessment.id}`, 86400 * 30, JSON.stringify(assessment));
    }

    console.log(`Processed ${expiredAssessments.length} expired assessments`);
  } catch (error) {
    console.error('Assessment expiration job failed:', error);
  }
}

export async function processCertificateGeneration() {
  try {
    const submissions = await prisma.finalAssessmentSubmission.findMany({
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
      const existingCert = await prisma.certificate.findFirst({
        where: {
          studentId: submission.studentId,
          courseId: submission.finalAssessment.courseId,
        },
      });

      if (existingCert) continue;

      const certificateCode = generateUniqueCode();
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

      const pdfBuffer = await generateCertificatePDF(certificateData);

      const debugMode =
        process.env.DEBUG_CERT_JOB === 'true' || !process.env.MINIO_ENDPOINT || !process.env.SMTP_HOST;

      let storageKey = `certificates/${certificateCode}.pdf`;
      let downloadUrl: string | undefined = undefined;

      if (debugMode) {
        // Write PDF locally for debug/E2E verification and skip external uploads/emails
        const outDir = path.join(process.cwd(), 'tmp', 'certificates');
        try {
          fs.mkdirSync(outDir, { recursive: true });
          const outPath = path.join(outDir, `${certificateCode}.pdf`);
          fs.writeFileSync(outPath, pdfBuffer);
          downloadUrl = `file://${outPath}`;
          storageKey = outPath;
          console.log(`DEBUG: Wrote certificate to ${outPath}`);
        } catch (err) {
          console.error('DEBUG: Failed to write certificate locally:', err);
        }
      } else {
        // Upload PDF to storage
        await uploadFile(storageKey, pdfBuffer, 'application/pdf');
        downloadUrl = await getDownloadUrl(storageKey);
      }

      // Create certificate record in DB
      const cert = await prisma.certificate.create({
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
        await sendTemplateEmail(
          submission.student.email,
          'certificateIssued',
          submission.student.name,
          submission.finalAssessment.course.name,
          certificateCode,
        );
      } else {
        console.log(`DEBUG: Skipping email for ${submission.student.email}`);
      }
    }

    console.log(`Generated certificates for ${submissions.length} submissions`);
  } catch (error) {
    console.error('Certificate generation job failed:', error);
  }
}

export async function processEmailNotifications() {
  try {
    // Notifications are processed as they're queued
    // This job handles retry of failed notifications
    const failedNotifications = await redis.keys('notification:retry:*');

    for (const key of failedNotifications) {
      const notification = await redis.get(key);
      if (notification) {
        try {
          const data = JSON.parse(notification as string) as {
            to: string;
            subject: string;
            body: string;
          };
          await sendEmailNotification(data.to, data.subject, data.body);
          await redis.del(key);
        } catch (error) {
          console.error(`Failed to retry notification ${key}:`, error);
        }
      }
    }

    console.log(`Retried ${failedNotifications.length} failed notifications`);
  } catch (error) {
    console.error('Email notification job failed:', error);
  }
}

export async function cleanupExpiredOTPs() {
  try {
    const result = await prisma.emailOTP.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });

    console.log(`Cleaned up ${result.count} expired OTP records`);
  } catch (error) {
    console.error('OTP cleanup job failed:', error);
  }
}

export async function runAllJobs() {
  console.log('Running background jobs...');
  await Promise.all([
    processVideoExpiration(),
    processAssignmentExpiration(),
    processAssessmentExpiration(),
    processCertificateGeneration(),
    processEmailNotifications(),
    cleanupExpiredOTPs(),
  ]);
  console.log('Background jobs completed');
}
