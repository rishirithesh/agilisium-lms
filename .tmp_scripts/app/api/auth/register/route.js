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
exports.POST = POST;
const server_1 = require("next/server");
const db_1 = require("@/lib/db");
const bcrypt = __importStar(require("bcryptjs"));
const schemas_1 = require("@/schemas");
const email_templates_1 = require("@/lib/email-templates");
async function POST(req) {
    try {
        const body = await req.json();
        const validation = schemas_1.registerSchema.safeParse(body);
        if (!validation.success) {
            return server_1.NextResponse.json({ success: false, error: 'Validation error', details: validation.error.errors }, { status: 400 });
        }
        const { email, name, password } = validation.data;
        // Check if email is @agilisium.com
        if (!email.endsWith('@agilisium.com')) {
            return server_1.NextResponse.json({ success: false, error: 'Only @agilisium.com email addresses are allowed' }, { status: 400 });
        }
        // Check if user already exists
        const existingUser = await db_1.db.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            return server_1.NextResponse.json({ success: false, error: 'Email already registered' }, { status: 409 });
        }
        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);
        // Create user
        const user = await db_1.db.user.create({
            data: {
                email,
                name,
                passwordHash,
                role: 'STUDENT',
            },
        });
        // Send welcome email
        try {
            await (0, email_templates_1.sendTemplateEmail)(email, 'registrationSuccess', name);
        }
        catch (emailError) {
            console.error('Failed to send welcome email:', emailError);
        }
        return server_1.NextResponse.json({
            success: true,
            data: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
            message: 'Registration successful',
        }, { status: 201 });
    }
    catch (error) {
        console.error('Registration error:', error);
        return server_1.NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
    }
}
