"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.platformSettingsSchema = exports.createUserSchema = exports.userManagementSchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.userManagementSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid(),
    role: zod_1.z.nativeEnum(client_1.Role),
});
exports.createUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must contain at least 2 characters.'),
    email: zod_1.z.string().email('Provide a valid institutional email.').endsWith('@agilisium.com', 'Registration strictly allowed for @agilisium.com domain.'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters long.'),
    role: zod_1.z.nativeEnum(client_1.Role),
});
exports.platformSettingsSchema = zod_1.z.object({
    companyLogoUrl: zod_1.z.string().url().or(zod_1.z.string().min(1, 'Logo identifier is required')),
    defaultMinAttendance: zod_1.z.number().min(0).max(100),
    defaultMinVideoWatch: zod_1.z.number().min(0).max(100),
    domainRestriction: zod_1.z.string().min(1),
});
