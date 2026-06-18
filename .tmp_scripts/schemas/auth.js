"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must contain at least 2 characters.'),
    email: zod_1.z.string().email('Provide a valid institutional email.').endsWith('@agilisium.com', 'Registration strictly allowed for @agilisium.com domain.'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters long.'),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Provide a valid email address.').endsWith('@agilisium.com', 'Logins limited to @agilisium.com domains.'),
    password: zod_1.z.string().min(1, 'Password credentials are required.'),
});
