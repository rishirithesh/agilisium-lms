import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import * as bcrypt from 'bcryptjs';
import { registerSchema } from '@/schemas';
import { sendTemplateEmail } from '@/lib/email-templates';
import { removeOTP } from '@/lib/otp';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log(`[AUTH] Registration attempt for email: ${body.email}`);

    // Validate input schema
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      const errorMessage = validation.error.errors[0].message || 'Validation failed';
      console.error(`[AUTH] Registration validation failed:`, errorMessage);
      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          code: 'VALIDATION_ERROR',
        },
        { status: 400 },
      );
    }

    const { email, name, password } = validation.data;
    console.log(`[AUTH] Validation passed for ${email}`);

    // Verify email domain
    if (!email.endsWith('@agilisium.com')) {
      console.error(`[AUTH] Invalid domain for ${email}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Only @agilisium.com email addresses are allowed.',
          code: 'INVALID_DOMAIN',
        },
        { status: 400 },
      );
    }

    // Check if email is already registered
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.error(`[AUTH] Email already registered: ${email}`);
      return NextResponse.json(
        {
          success: false,
          error: 'This email address is already registered. Please sign in or contact support.',
          code: 'EMAIL_EXISTS',
        },
        { status: 409 },
      );
    }

    console.log(`[AUTH] Checking OTP verification for ${email}`);

    // Verify OTP before creating account
    const otpRecord = await db.emailOTP.findFirst({
      where: { email, verified: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      console.error(`[AUTH] Email not verified for ${email} - no verified OTP found`);
      return NextResponse.json(
        {
          success: false,
          error: 'Email verification required. Please verify your email address first.',
          code: 'EMAIL_NOT_VERIFIED',
        },
        { status: 400 },
      );
    }

    console.log(`[AUTH] OTP found and verified for ${email}`);

    // Check if OTP is still valid (not expired)
    if (new Date() > otpRecord.expiresAt) {
      console.error(`[AUTH] OTP expired for ${email}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Verification code has expired. Please request a new one.',
          code: 'OTP_EXPIRED',
        },
        { status: 400 },
      );
    }

    // Hash password
    let passwordHash: string;
    try {
      console.log(`[AUTH] Hashing password for ${email}`);
      passwordHash = await bcrypt.hash(password, 12);
    } catch (hashError) {
      console.error(`[AUTH] Password hashing error for ${email}:`, hashError);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to process password. Please try again.',
          code: 'PASSWORD_HASH_ERROR',
        },
        { status: 500 },
      );
    }

    // Create user
    let user;
    try {
      console.log(`[AUTH] Creating user account for ${email}`);
      user = await db.user.create({
        data: {
          email,
          name,
          passwordHash,
          role: 'STUDENT',
        },
      });
      console.log(`[AUTH] User account created successfully for ${email}. User ID: ${user.id}`);
    } catch (dbError) {
      console.error(`[AUTH] Database error during user creation for ${email}:`, dbError);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to create account. Please try again.',
          code: 'DB_ERROR',
        },
        { status: 500 },
      );
    }

    // Clean up OTP after successful registration
    try {
      console.log(`[AUTH] Cleaning up OTP for ${email}`);
      await removeOTP(email);
      console.log(`[AUTH] OTP cleaned up successfully for ${email}`);
    } catch (cleanupError) {
      console.error(`[AUTH] Failed to clean up OTP for ${email}:`, cleanupError);
      // Don't fail the registration if cleanup fails
    }

    // Send welcome email
    try {
      console.log(`[AUTH] Sending welcome email to ${email}`);
      await sendTemplateEmail(email, 'registrationSuccess', name);
      console.log(`[AUTH] Welcome email sent successfully to ${email}`);
    } catch (emailError) {
      console.error(`[AUTH] Failed to send welcome email to ${email}:`, emailError);
      // Don't fail the registration if email fails
    }

    console.log(`[AUTH] Registration completed successfully for ${email}`);

    return NextResponse.json(
      {
        success: true,
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        message: 'Account created successfully. Please log in.',
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('[AUTH] Unexpected registration error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred. Please try again later.',
        code: 'SERVER_ERROR',
      },
      { status: 500 },
    );
  }
}
