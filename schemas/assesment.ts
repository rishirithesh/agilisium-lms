import { z } from 'zod';

export const assessmentSchema = z.object({
  courseId: z.string().uuid(),
  passPercentage: z.number().int().min(1).max(100),
  questions: z.array(
    z.object({
      questionText: z.string().min(5, 'Question text must be specific.'),
      options: z.array(z.string().min(1, 'Option string cannot be empty.')).min(2, 'Provide at least 2 choices.'),
      correctAnswerIndex: z.number().int().nonnegative(),
    })
  ).min(1, 'Assessment requires at least one question vector.'),
});

export type AssessmentInput = z.infer<typeof assessmentSchema>;

export const submissionSchema = z.object({
  assessmentId: z.string().uuid(),
  answers: z.array(z.number().int().nonnegative()),
});

export type SubmissionInput = z.infer<typeof submissionSchema>;