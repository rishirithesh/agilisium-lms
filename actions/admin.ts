'use server';

import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { userManagementSchema, UserManagementInput, createUserSchema, CreateUserInput } from '@/schemas/admin';
import * as bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';

async function verifyOverallAdmin() {
  const session = await auth();
  if (!session || (session.user as any)?.role !== 'OVERALL_ADMIN') {
    throw new Error('Access Denied. Operation reserved for global infrastructure administrators.');
  }
  return session.user;
}

export async function updateUserRole(input: UserManagementInput) {
  try {
    const actor = await verifyOverallAdmin();
    const result = userManagementSchema.safeParse(input);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const { userId, role } = result.data;

    const targetUser = await db.user.findUnique({ where: { id: userId } });
    if (!targetUser) return { error: 'Target user record not found.' };

    const oldChanges = { role: targetUser.role };
    await db.user.update({
      where: { id: userId },
      data: { role },
    });

    await db.auditLog.create({
      data: {
        userId,
        actorId: (actor as any).id,
        action: 'UPDATE_USER_ROLE',
        entityType: 'USER',
        entityId: userId,
        changes: JSON.stringify({ from: oldChanges, to: { role } }),
      },
    });

    revalidatePath('/admin/users');
    return { success: `Successfully updated user permissions to ${role}.` };
  } catch (error: any) {
    return { error: error.message || 'Failed to modify role parameters.' };
  }
}

export async function createUserAccount(input: CreateUserInput) {
  try {
    const actor = await verifyOverallAdmin();
    const validation = createUserSchema.safeParse(input);
    if (!validation.success) {
      return { error: validation.error.errors[0].message };
    }

    const { name, email, password, role } = validation.data;

    const existingUser = await db.user.findUnique({ where: { email } });
    if (existingUser) {
      return { error: 'A user with this email already exists.' };
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const createdUser = await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
    });

    await db.auditLog.create({
      data: {
        userId: createdUser.id,
        actorId: (actor as any).id,
        action: 'CREATE_USER_ACCOUNT',
        entityType: 'USER',
        entityId: createdUser.id,
        changes: JSON.stringify({ email, name, role }),
      },
    });

    revalidatePath('/admin/users');
    return { success: 'New internal user account created successfully.' };
  } catch (error: any) {
    return { error: error.message || 'Failed to create new user account.' };
  }
}

export async function deleteUserAccount(userId: string) {
  try {
    const actor = await verifyOverallAdmin();
    
    const targetUser = await db.user.findUnique({ where: { id: userId } });
    if (!targetUser) return { error: 'User does not exist.' };

    await db.user.delete({ where: { id: userId } });

    await db.auditLog.create({
      data: {
        actorId: (actor as any).id,
        action: 'DELETE_USER_ACCOUNT',
        entityType: 'USER',
        entityId: userId,
        changes: JSON.stringify({ email: targetUser.email, name: targetUser.name }),
      },
    });

    revalidatePath('/admin/users');
    return { success: 'User account removed from enterprise directory.' };
  } catch (error: any) {
    return { error: error.message || 'Deletion operation aborted due to backend exception.' };
  }
}