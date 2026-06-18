"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailNotification = sendEmailNotification;
const nodemailer_1 = __importDefault(require("nodemailer"));
const db_1 = require("./db");
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '2525'),
    auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
    },
});
async function sendEmailNotification(to, subject, body) {
    try {
        await transporter.sendMail({
            from: process.env.SMTP_FROM || 'lms-noreply@agilisium.com',
            to,
            subject,
            text: body,
            html: `<div style="font-family: sans-serif; padding: 20px; color: #333;"><p>${body.replace(/\n/g, '<br>')}</p></div>`,
        });
        await db_1.db.notification.create({
            data: {
                email: to,
                subject,
                body,
            },
        });
    }
    catch (error) {
        console.error('Failed to send email execution log:', error);
    }
}
