"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailTemplates = void 0;
exports.sendTemplateEmail = sendTemplateEmail;
exports.emailTemplates = {
    videoUploaded: (studentName, courseName, sessionTitle) => ({
        subject: `New Video Available: ${sessionTitle}`,
        body: `
Dear ${studentName},

A new video has been uploaded for the session "${sessionTitle}" in the course "${courseName}".

Please log in to the LMS to watch the video. Note that videos are available for only 7 days from the date of upload.

Watch Now: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `,
    }),
    assignmentReleased: (studentName, courseName, assignmentTitle, deadline) => ({
        subject: `New Assignment: ${assignmentTitle}`,
        body: `
Dear ${studentName},

A new assignment has been released for the course "${courseName}".

Assignment: ${assignmentTitle}
Deadline: ${deadline.toLocaleString()}

Please submit your work before the deadline. Submissions after the deadline will not be accepted.

Submit Now: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `,
    }),
    assessmentReleased: (studentName, courseName, assessmentTitle, deadline) => ({
        subject: `Assessment Available: ${assessmentTitle}`,
        body: `
Dear ${studentName},

A new assessment has been released for the course "${courseName}".

Assessment: ${assessmentTitle}
Deadline: ${deadline.toLocaleString()}

Complete the assessment before the deadline to have your responses evaluated.

Start Assessment: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `,
    }),
    upcomingDeadline: (studentName, courseName, itemType, itemName, deadline) => ({
        subject: `Reminder: ${itemType} Deadline Approaching`,
        body: `
Dear ${studentName},

This is a reminder that your ${itemType} "${itemName}" for the course "${courseName}" is due soon.

Deadline: ${deadline.toLocaleString()}

Please complete and submit your work before the deadline.

Go to Course: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `,
    }),
    resultsPublished: (studentName, courseName, assessmentTitle, score, maxScore) => ({
        subject: `Results Published: ${assessmentTitle}`,
        body: `
Dear ${studentName},

Your results for the assessment "${assessmentTitle}" in the course "${courseName}" have been published.

Your Score: ${score}/${maxScore} (${Math.round((score / maxScore) * 100)}%)

Review Feedback: ${process.env.NEXTAUTH_URL}/student/courses

Best regards,
Agilisium LMS Team
    `,
    }),
    certificateIssued: (studentName, courseName, certificateId) => ({
        subject: `Certificate Issued: ${courseName}`,
        body: `
Dear ${studentName},

Congratulations! You have successfully completed the course "${courseName}" and have been issued a certificate.

Certificate ID: ${certificateId}

Download Certificate: ${process.env.NEXTAUTH_URL}/student/certificates

Best regards,
Agilisium LMS Team
    `,
    }),
    certificateRevoked: (studentName, courseName, reason) => ({
        subject: `Certificate Revoked: ${courseName}`,
        body: `
Dear ${studentName},

Your certificate for the course "${courseName}" has been revoked.

${reason ? `Reason: ${reason}` : ''}

If you have any questions, please contact the course administrator.

Best regards,
Agilisium LMS Team
    `,
    }),
    registrationSuccess: (studentName) => ({
        subject: 'Welcome to Agilisium LMS',
        body: `
Dear ${studentName},

Welcome to the Agilisium Learning Management System. Your account has been created successfully.

You can now log in and browse available courses.

Login: ${process.env.NEXTAUTH_URL}/login

If you have any questions or issues, please contact our support team.

Best regards,
Agilisium LMS Team

[This is an automated e-mail, please do not reply. Begin a new support ticket if you need assistance.]
    `,
    }),
    userRoleUpdated: (studentName, newRole) => ({
        subject: 'Your Role Has Been Updated',
        body: `
Dear ${studentName},

Your role has been updated to: ${newRole}

Please log out and log back in to see your updated permissions.

Login: ${process.env.NEXTAUTH_URL}/login

Best regards,
Agilisium LMS Team
    `,
    }),
};
async function sendTemplateEmail(to, template, ...args) {
    const { sendEmailNotification } = await Promise.resolve().then(() => __importStar(require('@/lib/mail')));
    const emailTemplate = exports.emailTemplates[template];
    if (!emailTemplate) {
        throw new Error(`Email template "${template}" not found`);
    }
    const { subject, body } = emailTemplate(...args);
    await sendEmailNotification(to, subject, body);
}
