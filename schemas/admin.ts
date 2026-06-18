import { z } from 'zod';
import { Role } from '@prisma/client';

export const userManagementSchema = z.object({
  userId: z.string().uuid(),
  role: z.nativeEnum(Role),
});

export type UserManagementInput = z.infer<typeof userManagementSchema>;

export const createUserSchema = z.object({
  name: z.string().min(2, 'Name must contain at least 2 characters.'),
  email: z.string().email('Provide a valid institutional email.').endsWith('@agilisium.com', 'Registration strictly allowed for @agilisium.com domain.'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
  role: z.nativeEnum(Role),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const platformSettingsSchema = z.object({
  companyLogoUrl: z.string().url().or(z.string().min(1, 'Logo identifier is required')),
  defaultMinAttendance: z.number().min(0).max(100),
  defaultMinVideoWatch: z.number().min(0).max(100),
  domainRestriction: z.string().min(1),
});

export type PlatformSettingsInput = z.infer<typeof platformSettingsSchema>;