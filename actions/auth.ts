'use server';

import { db } from '@/lib/db';
import { registerSchema, RegisterInput } from '@/schemas/auth';
import { sendTemplateEmail } from '@/lib/email-templates';
import * as bcrypt from 'bcryptjs';

export async function registerEmployee(input: RegisterInput) {
  const result = registerSchema.safeParse(input);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { name, email, password } = result.data;

  try {
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: 'An corporate account with this email already exists.' };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'STUDENT',
      },
    });

    try {
      await sendTemplateEmail(email, 'registrationSuccess', name);
    } catch (emailError) {
      console.error('Failed to send registration welcome email:', emailError);
    }

    return { success: 'Corporate account created successfully. Proceed to login.' };
  } catch (error) {
    return { error: 'An unexpected execution anomaly occurred while persisting profile.' };
  }
}