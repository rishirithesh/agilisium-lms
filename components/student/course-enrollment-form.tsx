'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface CourseEnrollmentProps {
  courseId: string;
  courseName: string;
  courseDescription: string;
  studentId: string;
}

type EnrollmentState = 'idle' | 'loading' | 'success' | 'error';

export default function CourseEnrollmentForm({
  courseId,
  courseName,
  courseDescription,
  studentId,
}: CourseEnrollmentProps) {
  const router = useRouter();
  const [courseCode, setCourseCode] = useState('');
  const [state, setState] = useState<EnrollmentState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('loading');
    setErrorMessage('');

    try {
      const response = await fetch('/api/courses/catalog/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          courseCode,
          studentId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || 'Enrollment failed. Please check the course code and try again.');
        setState('error');
        return;
      }

      setState('success');
      setCourseCode('');

      // Redirect after 2 seconds
      setTimeout(() => {
        router.push('/student/dashboard');
        router.refresh();
      }, 2000);
    } catch (error) {
      setErrorMessage('An error occurred. Please try again.');
      setState('error');
    }
  };

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="text-lg font-semibold">{courseName}</h3>
        <p className="text-sm text-slate-600 mt-1">{courseDescription}</p>
      </div>

      {state === 'success' ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 flex items-start gap-3">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-green-900">Enrollment successful!</p>
              <p className="text-sm text-green-800 mt-1">Redirecting to your dashboard...</p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="course-code">Course Enrollment Code</Label>
            <Input
              id="course-code"
              type="password"
              placeholder="Enter the code provided by your administrator"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              disabled={state === 'loading'}
              required
              className="mt-2"
            />
            <p className="text-xs text-slate-500 mt-2">
              Your administrator has shared a course code. Enter it below to enroll.
            </p>
          </div>

          {state === 'error' && errorMessage && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Enrollment failed</p>
                <p className="text-sm text-red-800 mt-1">{errorMessage}</p>
              </div>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={state === 'loading' || !courseCode.trim()}
          >
            {state === 'loading' ? 'Enrolling...' : 'Enroll in Course'}
          </Button>
        </form>
      )}
    </div>
  );
}
