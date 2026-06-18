import { z } from 'zod';

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email format').endsWith('@agilisium.com', 'Only @agilisium.com emails allowed'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email format').endsWith('@agilisium.com', 'Only @agilisium.com emails allowed'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Course Schemas
export const courseSchema = z.object({
  name: z.string().min(3, 'Course name must be at least 3 characters').max(255),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  passwordCode: z.string().min(4, 'Password code must be at least 4 characters').max(20),
  startDate: z.date(),
  endDate: z.date(),
  thumbnail: z.instanceof(File, { message: 'Thumbnail must be a valid file' }).optional(),
}).refine((data) => data.endDate > data.startDate, {
  message: 'End date must be after start date',
  path: ['endDate'],
});

// Module Schemas
export const moduleSchema = z.object({
  title: z.string().min(2, 'Module title required').max(255),
  description: z.string().min(5, 'Description required'),
  order: z.number().int().min(0),
  courseId: z.string().uuid('Invalid course ID'),
});

// Session Schemas
export const sessionSchema = z.object({
  title: z.string().min(2, 'Session title required').max(255),
  description: z.string().min(5, 'Description required'),
  date: z.date(),
  hostId: z.string().uuid('Invalid host ID'),
});

// Assignment Schemas
export const assignmentSchema = z.object({
  title: z.string().min(2, 'Assignment title required').max(255),
  description: z.string().min(5, 'Description required'),
  file: z.instanceof(File, { message: 'File is required' }),
});

// Assessment Schemas
export const mcqQuestionSchema = z.object({
  question: z.string().min(5, 'Question required'),
  options: z.array(z.string()).min(2, 'At least 2 options required').max(10),
  correctIndex: z.number().int().min(0).max(9),
  marks: z.number().int().min(1).max(100),
});

export const descriptiveQuestionSchema = z.object({
  question: z.string().min(5, 'Question required'),
  expectedAnswer: z.string().min(10, 'Expected answer required'),
  marks: z.number().int().min(1).max(100),
});

export const assessmentSchema = z.object({
  title: z.string().min(2, 'Assessment title required').max(255),
  questions: z.array(z.union([mcqQuestionSchema, descriptiveQuestionSchema])).min(1, 'At least one question required'),
});

// Final Assessment Schemas
export const finalAssessmentSchema = z.object({
  title: z.string().min(2, 'Assessment title required').max(255),
  type: z.enum(['MCQ', 'DESCRIPTIVE', 'MIXED']),
  passingPercentage: z.number().min(0).max(100),
  attemptsAllowed: z.number().int().min(1).max(10),
  timeLimit: z.number().int().min(5).max(480),
  totalMarks: z.number().int().min(10).max(1000),
  randomize: z.boolean().default(false),
  questions: z.array(z.union([mcqQuestionSchema, descriptiveQuestionSchema])).min(1, 'At least one question required'),
});

// Assessment Submission Schema
export const assessmentSubmissionSchema = z.object({
  answers: z.record(z.union([z.string(), z.number(), z.array(z.string())])),
});

// Attendance CSV Schema
export const attendanceCSVSchema = z.object({
  email: z.string().email(),
  isPresent: z.union([z.literal('true'), z.literal('false'), z.literal('1'), z.literal('0')]).transform((val) => val === 'true' || val === '1'),
});

// Certification Schemas
export const certificationSettingsSchema = z.object({
  passingPercentage: z.number().min(0).max(100),
  attemptsAllowed: z.number().int().min(1),
  timeLimit: z.number().int().min(5),
  minAttendance: z.number().min(0).max(100),
  minVideoCompletion: z.number().min(0).max(100),
});

// Submission Evaluation
export const evaluationSchema = z.object({
  submissionId: z.string().uuid(),
  score: z.number().int().min(0),
  feedback: z.string().optional(),
});
