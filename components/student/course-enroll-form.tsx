'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  courseId: string;
  enrolled: boolean;
}

export default function CourseEnrollForm({ courseId, enrolled }: Props) {
  const router = useRouter();
  const [passwordCode, setPasswordCode] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');
    setSubmitting(true);

    try {
      const response = await fetch(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passwordCode }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || 'Enrollment failed.');
      } else {
        setStatus('Enrollment successful. Redirecting...');
        router.refresh();
      }
    } catch (error) {
      setStatus('Unable to enroll at this time.');
    } finally {
      setSubmitting(false);
    }
  }

  if (enrolled) {
    return (
      <div className="rounded-3xl border bg-emerald-50 p-6 text-sm text-emerald-800">
        You are already enrolled in this program. Your dashboard will show progress once you access the course.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border bg-white p-6 shadow-sm">
      <div>
        <div className="text-base font-semibold">Enroll in this course</div>
        <p className="text-sm text-muted-foreground">Enter the access code to join the training pathway.</p>
      </div>
      <div>
        <Label htmlFor="passwordCode">Course access code</Label>
        <Input
          id="passwordCode"
          name="passwordCode"
          value={passwordCode}
          onChange={(event) => setPasswordCode(event.target.value)}
          required
          placeholder="Enter the course password"
        />
      </div>
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="text-sm text-rose-600">{status}</div>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Enrolling...' : 'Enroll'}
        </Button>
      </div>
    </form>
  );
}
