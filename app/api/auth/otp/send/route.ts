import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createOTP } from '@/lib/otp';
import { sendTemplateEmail } from '@/lib/email-templates';
import { normalizeEmail } from '@/lib/utils';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const { name } = body;

    console.log(`[OTP-SEND] OTP request for email: ${email}`);

    // Validate email format
    if (!email || typeof email !== 'string') {
      console.error(`[OTP-SEND] Invalid email provided`);
      return NextResponse.json(
        {
          success: false,
          error: 'Email address is required.',
          code: 'INVALID_EMAIL',
        },
        { status: 400 },
      );
    }

    if (!email.endsWith('@agilisium.com')) {
      console.error(`[OTP-SEND] Invalid domain for ${email}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Only @agilisium.com email addresses are allowed.',
          code: 'INVALID_DOMAIN',
        },
        { status: 400 },
      );
    }

    if (!name || typeof name !== 'string') {
      console.error(`[OTP-SEND] No name provided for ${email}`);
      return NextResponse.json(
        {
          success: false,
          error: 'User name is required.',
          code: 'INVALID_NAME',
        },
        { status: 400 },
      );
    }

    // Check if email is already registered
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.error(`[OTP-SEND] Email already registered: ${email}`);
      return NextResponse.json(
        {
          success: false,
          error: 'This email is already registered. Please try logging in or use a different email.',
          code: 'EMAIL_EXISTS',
        },
        { status: 409 },
      );
    }

    // Generate and store OTP
    console.log(`[OTP-SEND] Creating OTP for ${email}`);
    const otp = await createOTP(email, 10); // 10 minute expiry
    console.log(`[OTP-SEND] OTP created for ${email}`);

    // Send OTP via email
    try {
      console.log(`[OTP-SEND] Sending OTP email to ${email}`);
      await sendTemplateEmail(email, 'verifyEmailOTP', name, otp, 10);
      console.log(`[OTP-SEND] OTP email sent successfully to ${email}`);
    } catch (emailError) {
      console.error(`[OTP-SEND] Failed to send OTP email to ${email}:`, emailError);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to send verification code. Please try again.',
          code: 'EMAIL_SEND_FAILED',
        },
        { status: 500 },
      );
    }

    console.log(`[OTP-SEND] OTP process completed successfully for ${email}`);

    return NextResponse.json(
      {
        success: true,
        data: {
          email,
          message: 'Verification code sent successfully. Check your email.',
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('[OTP-SEND] Unexpected error:', error);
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
