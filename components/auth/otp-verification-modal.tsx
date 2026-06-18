'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface OTPVerificationModalProps {
  email: string;
  userName?: string;
  onVerificationSuccess: () => void;
  onBackClick: () => void;
}

export default function OTPVerificationModal({
  email,
  userName,
  onVerificationSuccess,
  onBackClick,
}: OTPVerificationModalProps) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // Handle OTP input - only allow digits and max 6 characters
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 6) {
      value = value.slice(0, 6);
    }
    setOtp(value);
    setError('');
  };

  // Format OTP for display (e.g., "123 456")
  const formatOtpDisplay = (value: string) => {
    if (value.length <= 3) return value;
    return `${value.slice(0, 3)} ${value.slice(3)}`;
  };

  // Verify OTP
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otp.length !== 6) {
      setError('Please enter a 6-digit verification code.');
      return;
    }

    setLoading(true);
    console.log(`[OTP-MODAL] Verifying OTP for ${email}`);

    try {
      const response = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await response.json();

      console.log(`[OTP-MODAL] OTP verification response:`, response.status, data);

      if (!response.ok) {
        const errorMessage = data.error || 'Verification failed. Please try again.';
        console.error(`[OTP-MODAL] Verification failed:`, data.code, errorMessage);
        setError(errorMessage);
        setOtp('');
      } else {
        console.log(`[OTP-MODAL] OTP verification successful for ${email}`);
        onVerificationSuccess();
      }
    } catch (err) {
      console.error('[OTP-MODAL] OTP verification error:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setError('');
    setResendSuccess(false);
    setResendLoading(true);
    console.log(`[OTP-MODAL] Resending OTP for ${email}`);

    try {
      const response = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          name: userName || 'User',
        }),
      });

      const data = await response.json();

      console.log(`[OTP-MODAL] Resend OTP response:`, response.status, data);

      if (!response.ok) {
        const errorMessage = data.error || 'Failed to resend verification code.';
        console.error(`[OTP-MODAL] Resend failed:`, data.code, errorMessage);
        setError(errorMessage);
      } else {
        console.log(`[OTP-MODAL] OTP resent successfully for ${email}`);
        setResendSuccess(true);
        setOtp('');
        // Start cooldown timer - 30 seconds
        setResendTimer(30);
        const timer = setInterval(() => {
          setResendTimer((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (err) {
      console.error('[OTP-MODAL] Resend OTP error:', err);
      setError('Failed to resend verification code. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Verify Email Address</h2>
      <p className="text-sm text-gray-600 mb-6">
        We've sent a verification code to{' '}
        <span className="font-semibold text-gray-800">{email}</span>
      </p>

      <form onSubmit={handleVerifyOTP} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm font-medium">
            {error}
          </div>
        )}

        {resendSuccess && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded text-sm font-medium">
            Verification code resent successfully. Check your email.
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Verification Code
          </label>
          <div className="relative">
            <Input
              type="text"
              inputMode="numeric"
              placeholder="000 000"
              value={formatOtpDisplay(otp)}
              onChange={handleOtpChange}
              maxLength={7}
              disabled={loading}
              className="text-center text-2xl font-bold tracking-widest text-gray-800 py-6"
              autoComplete="off"
            />
            <p className="text-xs text-gray-500 mt-2">
              Enter the 6-digit code sent to your email
            </p>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2"
          disabled={loading || otp.length !== 6}
        >
          {loading ? 'Verifying...' : 'Verify Email'}
        </Button>

        <div className="flex items-center justify-between pt-4">
          <button
            type="button"
            onClick={onBackClick}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            disabled={loading}
          >
            Back to Registration
          </button>

          <button
            type="button"
            onClick={handleResendOTP}
            disabled={resendLoading || resendTimer > 0 || loading}
            className="text-sm font-medium transition-colors disabled:text-gray-400 disabled:cursor-not-allowed text-indigo-600 hover:text-indigo-700"
          >
            {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
          </button>
        </div>
      </form>

      <p className="text-xs text-gray-500 mt-6 text-center">
        Didn't receive the code? Check your spam folder or{' '}
        <button
          onClick={onBackClick}
          className="text-indigo-600 hover:underline font-medium"
          disabled={loading}
        >
          try a different email
        </button>
      </p>
    </div>
  );
}
