import * as bcrypt from 'bcryptjs';
import { db } from './db';
import { normalizeEmail } from './utils';

/**
 * Generate a random 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Hash OTP for secure storage
 */
export async function hashOTP(otp: string): Promise<string> {
  return bcrypt.hash(otp, 12);
}

/**
 * Compare OTP with hashed value
 */
export async function verifyOTP(otp: string, hashedOTP: string): Promise<boolean> {
  return bcrypt.compare(otp, hashedOTP);
}

/**
 * Create and store OTP for an email address
 * @param email - User email address
 * @param expiryMinutes - OTP expiry time in minutes (default: 10)
 * @returns The plain OTP to be sent via email
 */
export async function createOTP(email: string, expiryMinutes: number = 10): Promise<string> {
  const normalizedEmail = normalizeEmail(email);

  // Generate plain OTP
  const plainOTP = generateOTP();
  const hashedOTP = await hashOTP(plainOTP);

  // Calculate expiry time
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  // Delete any existing OTPs for this email
  await db.emailOTP.deleteMany({
    where: { email: normalizedEmail },
  });

  // Create new OTP record
  await db.emailOTP.create({
    data: {
      email: normalizedEmail,
      otp: hashedOTP,
      expiresAt,
      verified: false,
      attempts: 0,
    },
  });

  return plainOTP;
}

/**
 * Verify OTP for an email address
 * @param email - User email address
 * @param otp - OTP to verify
 * @param maxAttempts - Maximum failed attempts allowed (default: 5)
 * @returns Object with success flag and error message if any
 */
export async function verifyUserOTP(
  email: string,
  otp: string,
  maxAttempts: number = 5,
): Promise<{ success: boolean; error?: string; code?: string }> {
  try {
    const normalizedEmail = normalizeEmail(email);

    // Find OTP record
    const otpRecord = await db.emailOTP.findFirst({
      where: { email: normalizedEmail },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      console.log(`[OTP] No OTP record found for email: ${email}`);
      return {
        success: false,
        error: 'No OTP found for this email. Please request a new OTP.',
        code: 'OTP_NOT_FOUND',
      };
    }

    console.log(`[OTP] Found OTP record for ${email}. Verified: ${otpRecord.verified}, Attempts: ${otpRecord.attempts}`);

    // Check if OTP is expired
    if (new Date() > otpRecord.expiresAt) {
      console.log(`[OTP] OTP expired for ${email}`);
      await db.emailOTP.delete({ where: { id: otpRecord.id } });
      return {
        success: false,
        error: 'OTP has expired. Please request a new OTP.',
        code: 'OTP_EXPIRED',
      };
    }

    // Check attempts
    if (otpRecord.attempts >= maxAttempts) {
      console.log(`[OTP] Max attempts (${maxAttempts}) exceeded for ${email}`);
      await db.emailOTP.delete({ where: { id: otpRecord.id } });
      return {
        success: false,
        error: 'Too many failed attempts. Please request a new OTP.',
        code: 'OTP_TOO_MANY_ATTEMPTS',
      };
    }

    // Verify OTP
    const isValid = await verifyOTP(otp, otpRecord.otp);

    if (!isValid) {
      const newAttempts = otpRecord.attempts + 1;
      await db.emailOTP.update({
        where: { id: otpRecord.id },
        data: { attempts: newAttempts },
      });

      console.log(`[OTP] Invalid OTP for ${email}. Attempts: ${newAttempts}/${maxAttempts}`);
      if (newAttempts >= maxAttempts) {
        return {
          success: false,
          error: 'Invalid OTP. Too many invalid attempts. Please request a new OTP.',
          code: 'OTP_TOO_MANY_ATTEMPTS',
        };
      }

      return {
        success: false,
        error: 'Invalid OTP. Please try again.',
        code: 'INVALID_OTP',
      };
    }

    // Mark as verified
    console.log(`[OTP] OTP verified successfully for ${email}`);
    await db.emailOTP.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    return { success: true };
  } catch (error) {
    console.error(`[OTP] Error verifying OTP for ${email}:`, error);
    return {
      success: false,
      error: 'An error occurred during verification. Please try again.',
      code: 'OTP_VERIFICATION_ERROR',
    };
  }
}

/**
 * Mark OTP as used and clean up after successful verification
 */
export async function removeOTP(email: string): Promise<void> {
  try {
    const normalizedEmail = normalizeEmail(email);
    const result = await db.emailOTP.deleteMany({
      where: { email: normalizedEmail },
    });
    console.log(`[OTP] Removed ${result.count} OTP record(s) for ${normalizedEmail}`);
  } catch (error) {
    console.error(`[OTP] Error removing OTP for ${email}:`, error);
    throw error;
  }
}

/**
 * Clean up expired OTPs (should be run periodically)
 */
export async function cleanupExpiredOTPs(): Promise<number> {
  const result = await db.emailOTP.deleteMany({
    where: {
      expiresAt: {
        lt: new Date(),
      },
    },
  });

  return result.count;
}
