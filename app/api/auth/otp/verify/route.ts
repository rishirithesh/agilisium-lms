import { NextResponse } from 'next/server';
import { verifyUserOTP } from '@/lib/otp';
import { normalizeEmail } from '@/lib/utils';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const { otp } = body;

    console.log(`[OTP-VERIFY] Verification attempt for email: ${email}`);

    // Validate inputs
    if (!email || typeof email !== 'string') {
      console.error(`[OTP-VERIFY] Invalid email provided`);
      return NextResponse.json(
        {
          success: false,
          error: 'Email address is required.',
          code: 'INVALID_EMAIL',
        },
        { status: 400 },
      );
    }

    if (!otp || typeof otp !== 'string') {
      console.error(`[OTP-VERIFY] No OTP provided for ${email}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Verification code is required.',
          code: 'INVALID_OTP',
        },
        { status: 400 },
      );
    }

    // Remove any spaces from OTP
    const cleanOTP = otp.replace(/\s/g, '');

    if (cleanOTP.length !== 6 || !/^\d+$/.test(cleanOTP)) {
      console.error(`[OTP-VERIFY] Invalid OTP format for ${email}: length=${cleanOTP.length}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Verification code must be 6 digits.',
          code: 'INVALID_OTP_FORMAT',
        },
        { status: 400 },
      );
    }

    console.log(`[OTP-VERIFY] Verifying OTP for ${email}`);

    // Verify OTP
    const result = await verifyUserOTP(email, cleanOTP, 5);

    if (!result.success) {
      console.error(`[OTP-VERIFY] OTP verification failed for ${email}: ${result.error}`);
      let errorCode = 'OTP_VERIFICATION_FAILED';
      let statusCode = 400;

      if (result.code === 'OTP_EXPIRED') {
        errorCode = 'OTP_EXPIRED';
      } else if (result.code === 'OTP_TOO_MANY_ATTEMPTS') {
        errorCode = 'OTP_TOO_MANY_ATTEMPTS';
      } else if (result.code === 'INVALID_OTP') {
        errorCode = 'INVALID_OTP';
      } else if (result.code === 'OTP_NOT_FOUND') {
        errorCode = 'OTP_NOT_FOUND';
      }

      return NextResponse.json(
        {
          success: false,
          error: result.error || 'Failed to verify OTP.',
          code: errorCode,
        },
        { status: statusCode },
      );
    }

    console.log(`[OTP-VERIFY] OTP verified successfully for ${email}`);

    return NextResponse.json(
      {
        success: true,
        data: {
          email,
          message: 'Email verified successfully. You can now create your account.',
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('[OTP-VERIFY] Unexpected error:', error);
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
