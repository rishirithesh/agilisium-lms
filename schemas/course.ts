import { z } from 'zod';

export const courseSchema = z.object({
  name: z.string().min(2, 'Course name must be at least 2 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  thumbnailUrl: z.string().url('Provide a valid thumbnail image URL.'),
  startDate: z.string().min(1, 'Start date is required.'),
  endDate: z.string().min(1, 'End date is required.'),
  passwordCode: z.string().min(4, 'Password code must be at least 4 characters.'),
});

export type CourseInput = z.infer<typeof courseSchema>;

export const moduleSchema = z.object({
  courseId: z.string().uuid('Course ID must be a valid UUID.'),
  title: z.string().min(2, 'Module title is required.'),
  description: z.string().min(5, 'Module description is required.'),
  order: z.number().int().min(0).default(0),
});

export type ModuleInput = z.infer<typeof moduleSchema>;

export const sessionSchema = z.object({
  moduleId: z.string().uuid('Module ID must be a valid UUID.'),
  hostId: z.string().uuid('Host ID must be a valid UUID.'),
  title: z.string().min(2, 'Session title is required.'),
  description: z.string().min(5, 'Session description is required.'),
  date: z.string().min(1, 'Session date is required.'),
});

export type SessionInput = z.infer<typeof sessionSchema>;   