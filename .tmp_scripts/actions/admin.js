'use server';
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserRole = updateUserRole;
exports.createUserAccount = createUserAccount;
exports.deleteUserAccount = deleteUserAccount;
const db_1 = require("@/lib/db");
const auth_1 = require("@/lib/auth");
const admin_1 = require("@/schemas/admin");
const bcrypt = __importStar(require("bcryptjs"));
const cache_1 = require("next/cache");
async function verifyOverallAdmin() {
    const session = await (0, auth_1.auth)();
    if (!session || session.user?.role !== 'OVERALL_ADMIN') {
        throw new Error('Access Denied. Operation reserved for global infrastructure administrators.');
    }
    return session.user;
}
async function updateUserRole(input) {
    try {
        const actor = await verifyOverallAdmin();
        const result = admin_1.userManagementSchema.safeParse(input);
        if (!result.success) {
            return { error: result.error.errors[0].message };
        }
        const { userId, role } = result.data;
        const targetUser = await db_1.db.user.findUnique({ where: { id: userId } });
        if (!targetUser)
            return { error: 'Target user record not found.' };
        const oldChanges = { role: targetUser.role };
        await db_1.db.user.update({
            where: { id: userId },
            data: { role },
        });
        await db_1.db.auditLog.create({
            data: {
                userId,
                actorId: actor.id,
                action: 'UPDATE_USER_ROLE',
                entityType: 'USER',
                entityId: userId,
                changes: JSON.stringify({ from: oldChanges, to: { role } }),
            },
        });
        (0, cache_1.revalidatePath)('/admin/users');
        return { success: `Successfully updated user permissions to ${role}.` };
    }
    catch (error) {
        return { error: error.message || 'Failed to modify role parameters.' };
    }
}
async function createUserAccount(input) {
    try {
        const actor = await verifyOverallAdmin();
        const validation = admin_1.createUserSchema.safeParse(input);
        if (!validation.success) {
            return { error: validation.error.errors[0].message };
        }
        const { name, email, password, role } = validation.data;
        const existingUser = await db_1.db.user.findUnique({ where: { email } });
        if (existingUser) {
            return { error: 'A user with this email already exists.' };
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const createdUser = await db_1.db.user.create({
            data: {
                name,
                email,
                passwordHash,
                role,
            },
        });
        await db_1.db.auditLog.create({
            data: {
                userId: createdUser.id,
                actorId: actor.id,
                action: 'CREATE_USER_ACCOUNT',
                entityType: 'USER',
                entityId: createdUser.id,
                changes: JSON.stringify({ email, name, role }),
            },
        });
        (0, cache_1.revalidatePath)('/admin/users');
        return { success: 'New internal user account created successfully.' };
    }
    catch (error) {
        return { error: error.message || 'Failed to create new user account.' };
    }
}
async function deleteUserAccount(userId) {
    try {
        const actor = await verifyOverallAdmin();
        const targetUser = await db_1.db.user.findUnique({ where: { id: userId } });
        if (!targetUser)
            return { error: 'User does not exist.' };
        await db_1.db.user.delete({ where: { id: userId } });
        await db_1.db.auditLog.create({
            data: {
                actorId: actor.id,
                action: 'DELETE_USER_ACCOUNT',
                entityType: 'USER',
                entityId: userId,
                changes: JSON.stringify({ email: targetUser.email, name: targetUser.name }),
            },
        });
        (0, cache_1.revalidatePath)('/admin/users');
        return { success: 'User account removed from enterprise directory.' };
    }
    catch (error) {
        return { error: error.message || 'Deletion operation aborted due to backend exception.' };
    }
}
