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
exports.registerEmployee = registerEmployee;
const db_1 = require("@/lib/db");
const auth_1 = require("@/schemas/auth");
const bcrypt = __importStar(require("bcryptjs"));
async function registerEmployee(input) {
    const result = auth_1.registerSchema.safeParse(input);
    if (!result.success) {
        return { error: result.error.errors[0].message };
    }
    const { name, email, password } = result.data;
    try {
        const existingUser = await db_1.db.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            return { error: 'An corporate account with this email already exists.' };
        }
        const passwordHash = await bcrypt.hash(password, 12);
        await db_1.db.user.create({
            data: {
                name,
                email,
                passwordHash,
                role: 'STUDENT',
            },
        });
        return { success: 'Corporate account created successfully. Proceed to login.' };
    }
    catch (error) {
        return { error: 'An unexpected execution anomaly occurred while persisting profile.' };
    }
}
