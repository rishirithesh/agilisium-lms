'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Logo from '@/components/ui/logo';
import OTPVerificationModal from '@/components/auth/otp-verification-modal';

type RegistrationStep = 'form' | 'otp-verification' | 'loading';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<RegistrationStep>('form');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('[REGISTER] Form submission started');

      // Validation
      if (!formData.name.trim()) {
        setError('Full name is required.');
        setLoading(false);
        return;
      }

      if (formData.name.trim().length < 2) {
        setError('Full name must be at least 2 characters.');
        setLoading(false);
        return;
      }

      if (!formData.email.trim()) {
        setError('Email address is required.');
        setLoading(false);
        return;
      }

      if (!formData.email.endsWith('@agilisium.com')) {
        setError('Only @agilisium.com email addresses are allowed.');
        setLoading(false);
        return;
      }

      if (!formData.password) {
        setError('Password is required.');
        setLoading(false);
        return;
      }

      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long.');
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match. Please try again.');
        setLoading(false);
        return;
      }

      console.log(`[REGISTER] Validation passed for ${formData.email}`);

      // Request OTP
      console.log(`[REGISTER] Requesting OTP for ${formData.email}`);
      const otpResponse = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          name: formData.name,
        }),
      });

      const otpData = await otpResponse.json();

      console.log(`[REGISTER] OTP send response:`, otpResponse.status, otpData);

      if (!otpResponse.ok) {
        const errorMessage = otpData.error || 'Failed to send verification code. Please try again.';
        console.error(`[REGISTER] OTP send failed:`, otpData.code, errorMessage);
        setError(errorMessage);
      } else {
        console.log(`[REGISTER] OTP sent successfully for ${formData.email}`);
        // Move to OTP verification step
        setStep('otp-verification');
      }
    } catch (err) {
      console.error('[REGISTER] Form submission error:', err);
      setError('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerificationSuccess = async () => {
    setStep('loading');
    try {
      console.log(`[REGISTER] Starting account creation for ${formData.email}`);

      // Create the account after OTP verification
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      const data = await response.json();

      console.log(
        `[REGISTER] Account creation response for ${formData.email}:`,
        response.status,
        data,
      );

      if (!response.ok) {
        const errorMessage = data.error || 'Failed to create account. Please try again.';
        console.error(
          `[REGISTER] Account creation failed for ${formData.email}:`,
          data.code,
          errorMessage,
        );
        setError(errorMessage);
        setStep('otp-verification');
      } else {
        console.log(`[REGISTER] Account created successfully for ${formData.email}`);

        // Attempt an automatic login after successful registration
        const loginResult = await signIn('credentials', {
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          redirect: false,
        });

        if (loginResult?.ok) {
          console.log('[REGISTER] Auto login successful, redirecting to student dashboard');
          router.push('/student/dashboard');
        } else {
          console.warn('[REGISTER] Auto login failed, redirecting to login page instead', loginResult?.error);
          router.push('/login?registered=true');
        }
      }
    } catch (err) {
      console.error('[REGISTER] Account creation error:', err);
      setError('An error occurred while creating your account. Please try again.');
      setStep('otp-verification');
    }
  };

  const handleBackToForm = () => {
    setStep('form');
    setError('');
  };

  if (step === 'otp-verification') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
        <OTPVerificationModal
          email={formData.email}
          userName={formData.name}
          onVerificationSuccess={handleOTPVerificationSuccess}
          onBackClick={handleBackToForm}
        />
      </div>
    );
  }

  if (step === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
        <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-600 font-medium">Creating your account...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
        <div className="flex flex-col items-center mb-4">
          <Logo size={3} />
          <h2 className="text-lg font-semibold text-gray-700 mt-3">Create your Agilisium LMS account</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded text-sm font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <Input
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <Input
              type="email"
              name="email"
              placeholder="john.doe@agilisium.com"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">Only @agilisium.com email addresses allowed</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <Input
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">Minimum 8 characters</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <Input
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-center text-gray-600 text-sm">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
