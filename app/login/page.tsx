'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Logo from '@/components/ui/logo';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Check for registration success
    if (searchParams.get('registered') === 'true') {
      setSuccessMessage('Account created successfully! Please log in with your credentials.');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      // Validate inputs
      if (!email.trim()) {
        setError('Email address is required.');
        setLoading(false);
        return;
      }

      if (!password) {
        setError('Password is required.');
        setLoading(false);
        return;
      }

      if (!email.includes('@')) {
        setError('Please enter a valid email address.');
        setLoading(false);
        return;
      }

      if (!email.endsWith('@agilisium.com')) {
        setError('Only @agilisium.com email addresses are allowed.');
        setLoading(false);
        return;
      }

      // Attempt sign in
      const result = await signIn('credentials', {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      });

      if (result?.error) {
        // Parse and display error message
        let errorMessage = 'An error occurred during sign in. Please try again.';

        // Check for specific error messages from NextAuth
        if (result.error.includes('Invalid email or password')) {
          errorMessage = 'Invalid email or password. Please check your credentials and try again.';
        } else if (result.error.includes('No account found')) {
          errorMessage =
            'No account found with this email. Please check your email or register a new account.';
        } else if (result.error.includes('Incorrect password')) {
          errorMessage = 'Incorrect password. Please try again.';
        } else if (result.error.includes('@agilisium.com domain')) {
          errorMessage = 'Access is restricted to @agilisium.com email addresses only.';
        } else if (result.error.includes('Email and password')) {
          errorMessage = 'Please provide both email and password.';
        } else if (result.error.includes('Unauthorized') || result.error.includes('permission')) {
          errorMessage = 'You are not authorized to access this account.';
        } else if (result.error.includes('inactive')) {
          errorMessage = 'Your account is inactive. Please contact support.';
        } else if (result.error.includes('unexpected error')) {
          errorMessage = 'An unexpected error occurred. Please try again later.';
        } else {
          // Use the error message from the server if it's readable
          errorMessage = result.error;
        }

        setError(errorMessage);
        return;
      }

      if (!result?.ok) {
        setError('Failed to sign in. Please try again.');
        return;
      }

      // Successful login - get session and redirect
      try {
        const sessionResponse = await fetch('/api/auth/session');
        const session = await sessionResponse.json();
        const userRole = (session?.user as any)?.role;

        let redirectPath = '/student/dashboard';
        if (userRole === 'OVERALL_ADMIN') {
          redirectPath = '/admin/dashboard';
        } else if (userRole === 'COURSE_ADMIN') {
          redirectPath = '/course-admin/dashboard';
        } else if (userRole === 'SESSION_HOST') {
          redirectPath = '/session-host/dashboard';
        }

        router.push(redirectPath);
      } catch (sessionError) {
        console.error('Failed to get session:', sessionError);
        // Redirect to default dashboard
        router.push('/student/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
        <div className="flex flex-col items-center mb-4">
          <Logo size={3} />
          <h2 className="text-lg font-semibold text-gray-700 mt-3">Agilisium LMS</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm font-medium">
              <p>{error}</p>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded text-sm font-medium">
              <p>{successMessage}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <Input
              type="email"
              placeholder="your.email@agilisium.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-center text-gray-600 text-sm">
            Don't have an account?{' '}
            <Link href="/register" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
          <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
            <div className="animate-pulse">
              <div className="h-12 bg-gray-200 rounded mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-8"></div>
              <div className="space-y-4">
                <div className="h-10 bg-gray-200 rounded"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
