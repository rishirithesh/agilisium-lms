export const emailTemplates = {
  videoUploaded: (studentName: string, courseName: string, sessionTitle: string) => ({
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

  assignmentReleased: (studentName: string, courseName: string, assignmentTitle: string, deadline: Date) => ({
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

  assessmentReleased: (studentName: string, courseName: string, assessmentTitle: string, deadline: Date) => ({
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

  upcomingDeadline: (studentName: string, courseName: string, itemType: string, itemName: string, deadline: Date) => ({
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

  resultsPublished: (studentName: string, courseName: string, assessmentTitle: string, score: number, maxScore: number) => ({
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

  certificateIssued: (studentName: string, courseName: string, certificateId: string) => ({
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

  certificateRevoked: (studentName: string, courseName: string, reason?: string) => ({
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

  registrationSuccess: (studentName: string) => ({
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

  userRoleUpdated: (studentName: string, newRole: string) => ({
    subject: 'Your Role Has Been Updated',
    body: `
Dear ${studentName},

Your role has been updated to: ${newRole}

Please log out and log back in to see your updated permissions.

Best regards,
Agilisium LMS Team
    `,
  }),

  verifyEmailOTP: (userName: string, otp: string, expiryMinutes: number = 10) => ({
    subject: 'Your Agilisium LMS Email Verification Code',
    body: `
Dear ${userName},

Welcome to Agilisium LMS! Your email verification code is:

${otp}

This code will expire in ${expiryMinutes} minutes. Do not share this code with anyone.

If you did not sign up for an Agilisium LMS account, please ignore this email.

Best regards,
Agilisium LMS Team

[This is an automated email. Please do not reply.]
    `,
  }),

  emailVerificationReminder: (userName: string) => ({
    subject: 'Complete Your Agilisium LMS Registration',
    body: `
Dear ${userName},

Please verify your email address to complete your Agilisium LMS registration.

If you did not receive a verification code, you can request a new one.

Complete Registration: ${process.env.NEXTAUTH_URL}/register

Best regards,
Agilisium LMS Team

[This is an automated email. Please do not reply.]
    `,
  }),
};

export async function sendTemplateEmail(to: string, template: keyof typeof emailTemplates, ...args: any[]) {
  const { sendEmailNotification } = await import('@/lib/mail');
  const emailTemplate = emailTemplates[template] as (...args: any[]) => { subject: string; body: string };
  if (!emailTemplate) {
    throw new Error(`Email template "${template}" not found`);
  }

  const { subject, body } = emailTemplate(...args);
  await sendEmailNotification(to, subject, body);
}
