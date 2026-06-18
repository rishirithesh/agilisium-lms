'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function CourseAdminCreateCoursePage() {
  const router = useRouter();
  const [status, setStatus] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus('');

    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get('name')?.toString() ?? '',
      description: form.get('description')?.toString() ?? '',
      thumbnailUrl: form.get('thumbnailUrl')?.toString() ?? '',
      passwordCode: form.get('passwordCode')?.toString() ?? '',
      startDate: form.get('startDate')?.toString() ?? '',
      endDate: form.get('endDate')?.toString() ?? '',
    };

    try {
      const response = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || 'Failed to create the course.');
      } else {
        router.push('/course-admin/courses');
      }
    } catch (error) {
      setStatus('Unable to create course. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create New Course</h1>
        <p className="text-sm text-muted-foreground">Define a training course that classroom and remote employees can enroll into.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 bg-white rounded-3xl border p-8 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Course name</Label>
            <Input id="name" name="name" required placeholder="Enterprise Data Fundamentals" />
          </div>
          <div>
            <Label htmlFor="passwordCode">Access code</Label>
            <Input id="passwordCode" name="passwordCode" required placeholder="AGI-2026" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="startDate">Start date</Label>
            <Input id="startDate" name="startDate" type="date" required />
          </div>
          <div>
            <Label htmlFor="endDate">End date</Label>
            <Input id="endDate" name="endDate" type="date" required />
          </div>
        </div>

        <div>
          <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
          <Input id="thumbnailUrl" name="thumbnailUrl" type="url" required placeholder="https://..." />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            name="description"
            rows={5}
            className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            required
            placeholder="Describe the course and what learners will master."
          />
        </div>

        <div className="flex items-center justify-between gap-4 pt-4">
          <div className="text-sm text-rose-600">{status}</div>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Course'}
          </Button>
        </div>
      </form>
    </div>
  );
}
