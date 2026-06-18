"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluationSchema = exports.certificationSettingsSchema = exports.attendanceCSVSchema = exports.assessmentSubmissionSchema = exports.finalAssessmentSchema = exports.assessmentSchema = exports.descriptiveQuestionSchema = exports.mcqQuestionSchema = exports.assignmentSchema = exports.sessionSchema = exports.moduleSchema = exports.courseSchema = exports.changePasswordSchema = exports.registerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
// Auth Schemas
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format').endsWith('@agilisium.com', 'Only @agilisium.com emails allowed'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format').endsWith('@agilisium.com', 'Only @agilisium.com emails allowed'),
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(100),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: zod_1.z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string(),
    newPassword: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: zod_1.z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
// Course Schemas
exports.courseSchema = zod_1.z.object({
    name: zod_1.z.string().min(3, 'Course name must be at least 3 characters').max(255),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters'),
    passwordCode: zod_1.z.string().min(4, 'Password code must be at least 4 characters').max(20),
    startDate: zod_1.z.date(),
    endDate: zod_1.z.date(),
    thumbnail: zod_1.z.instanceof(File, { message: 'Thumbnail must be a valid file' }).optional(),
}).refine((data) => data.endDate > data.startDate, {
    message: 'End date must be after start date',
    path: ['endDate'],
});
// Module Schemas
exports.moduleSchema = zod_1.z.object({
    title: zod_1.z.string().min(2, 'Module title required').max(255),
    description: zod_1.z.string().min(5, 'Description required'),
    order: zod_1.z.number().int().min(0),
    courseId: zod_1.z.string().uuid('Invalid course ID'),
});
// Session Schemas
exports.sessionSchema = zod_1.z.object({
    title: zod_1.z.string().min(2, 'Session title required').max(255),
    description: zod_1.z.string().min(5, 'Description required'),
    date: zod_1.z.date(),
    hostId: zod_1.z.string().uuid('Invalid host ID'),
});
// Assignment Schemas
exports.assignmentSchema = zod_1.z.object({
    title: zod_1.z.string().min(2, 'Assignment title required').max(255),
    description: zod_1.z.string().min(5, 'Description required'),
    file: zod_1.z.instanceof(File, { message: 'File is required' }),
});
// Assessment Schemas
exports.mcqQuestionSchema = zod_1.z.object({
    question: zod_1.z.string().min(5, 'Question required'),
    options: zod_1.z.array(zod_1.z.string()).min(2, 'At least 2 options required').max(10),
    correctIndex: zod_1.z.number().int().min(0).max(9),
    marks: zod_1.z.number().int().min(1).max(100),
});
exports.descriptiveQuestionSchema = zod_1.z.object({
    question: zod_1.z.string().min(5, 'Question required'),
    expectedAnswer: zod_1.z.string().min(10, 'Expected answer required'),
    marks: zod_1.z.number().int().min(1).max(100),
});
exports.assessmentSchema = zod_1.z.object({
    title: zod_1.z.string().min(2, 'Assessment title required').max(255),
    questions: zod_1.z.array(zod_1.z.union([exports.mcqQuestionSchema, exports.descriptiveQuestionSchema])).min(1, 'At least one question required'),
});
// Final Assessment Schemas
exports.finalAssessmentSchema = zod_1.z.object({
    title: zod_1.z.string().min(2, 'Assessment title required').max(255),
    type: zod_1.z.enum(['MCQ', 'DESCRIPTIVE', 'MIXED']),
    passingPercentage: zod_1.z.number().min(0).max(100),
    attemptsAllowed: zod_1.z.number().int().min(1).max(10),
    timeLimit: zod_1.z.number().int().min(5).max(480),
    totalMarks: zod_1.z.number().int().min(10).max(1000),
    randomize: zod_1.z.boolean().default(false),
    questions: zod_1.z.array(zod_1.z.union([exports.mcqQuestionSchema, exports.descriptiveQuestionSchema])).min(1, 'At least one question required'),
});
// Assessment Submission Schema
exports.assessmentSubmissionSchema = zod_1.z.object({
    answers: zod_1.z.record(zod_1.z.union([zod_1.z.string(), zod_1.z.number(), zod_1.z.array(zod_1.z.string())])),
});
// Attendance CSV Schema
exports.attendanceCSVSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    isPresent: zod_1.z.union([zod_1.z.literal('true'), zod_1.z.literal('false'), zod_1.z.literal('1'), zod_1.z.literal('0')]).transform((val) => val === 'true' || val === '1'),
});
// Certification Schemas
exports.certificationSettingsSchema = zod_1.z.object({
    passingPercentage: zod_1.z.number().min(0).max(100),
    attemptsAllowed: zod_1.z.number().int().min(1),
    timeLimit: zod_1.z.number().int().min(5),
    minAttendance: zod_1.z.number().min(0).max(100),
    minVideoCompletion: zod_1.z.number().min(0).max(100),
});
// Submission Evaluation
exports.evaluationSchema = zod_1.z.object({
    submissionId: zod_1.z.string().uuid(),
    score: zod_1.z.number().int().min(0),
    feedback: zod_1.z.string().optional(),
});
