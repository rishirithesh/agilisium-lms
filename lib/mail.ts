import nodemailer from 'nodemailer';
import { db } from './db';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '2525'),
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

export async function sendEmailNotification(to: string, subject: string, body: string) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'lms-noreply@agilisium.com',
      to,
      subject,
      text: body,
      html: `<div style="font-family: sans-serif; padding: 20px; color: #333;"><p>${body.replace(/\n/g, '<br>')}</p></div>`,
    });

    await db.notification.create({
      data: {
        email: to,
        subject,
        body,
      },
    });
  } catch (error) {
    console.error('Failed to send email execution log:', error);
  }
}