'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Course } from '@prisma/client';

interface Props {
  course: Course;
}

export default function CourseDetailManager({ course }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState<string>('');
  const [isPending, startTransition] = useTransition();

  async function handleUpdateCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const form = new FormData(event.currentTarget);

    const payload = {
      name: form.get('name')?.toString() ?? '',
      description: form.get('description')?.toString() ?? '',
      passwordCode: form.get('passwordCode')?.toString() ?? '',
      startDate: form.get('startDate')?.toString() ?? '',
      endDate: form.get('endDate')?.toString() ?? '',
      thumbnailUrl: form.get('thumbnailUrl')?.toString() ?? '',
    };

    const response = await fetch(`/api/courses/${course.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      setMessage(result.error || 'Unable to update course.');
      return;
    }

    startTransition(() => {
      router.refresh();
      setMessage('Course updated successfully.');
    });
  }

  return (
    <section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
      <div>
        <h2 className="text-2xl font-semibold">Edit Course Details</h2>
        <p className="text-sm text-muted-foreground">Update course information, access code, and enrollment period.</p>
      </div>

      <form onSubmit={handleUpdateCourse} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Course name</Label>
            <Input id="name" name="name" defaultValue={course.name} required />
          </div>
          <div>
            <Label htmlFor="passwordCode">Access code</Label>
            <Input id="passwordCode" name="passwordCode" defaultValue={course.passwordCode} required />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="startDate">Start date</Label>
            <Input id="startDate" name="startDate" type="date" defaultValue={course.startDate.toISOString().slice(0, 10)} required />
          </div>
          <div>
            <Label htmlFor="endDate">End date</Label>
            <Input id="endDate" name="endDate" type="date" defaultValue={course.endDate.toISOString().slice(0, 10)} required />
          </div>
        </div>

        <div>
          <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
          <Input id="thumbnailUrl" name="thumbnailUrl" type="url" defaultValue={course.thumbnailUrl ?? ''} required />
        </div>

        <div>
          <Label htmlFor="description">Course description</Label>
          <textarea
            id="description"
            name="description"
            rows={5}
            defaultValue={course.description}
            className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        <div className="flex items-center justify-between gap-4 pt-4">
          <div className="text-sm text-emerald-600">{message}</div>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Updating…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </section>
  );
}
