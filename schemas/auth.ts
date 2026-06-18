import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must contain at least 2 characters.'),
  email: z.string().email('Provide a valid institutional email.').endsWith('@agilisium.com', 'Registration strictly allowed for @agilisium.com domain.'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email('Provide a valid email address.').endsWith('@agilisium.com', 'Logins limited to @agilisium.com domains.'),
  password: z.string().min(1, 'Password credentials are required.'),
});

export type LoginInput = z.infer<typeof loginSchema>;