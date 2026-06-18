'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ModuleCreatorProps {
  courseId: string;
  onModuleCreated?: () => void;
}

export default function ModuleCreator({ courseId, onModuleCreated }: ModuleCreatorProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [order, setOrder] = useState('0');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');

    if (!courseId || !title || !description) {
      setStatus('Please complete all required fields.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          title,
          description,
          order: parseInt(order, 10),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatus(result.error || 'Unable to create module.');
        return;
      }

      setStatus('Module created successfully. Refreshing…');
      setTitle('');
      setDescription('');
      setOrder('0');
      
      if (onModuleCreated) {
        onModuleCreated();
      } else {
        router.refresh();
      }
    } catch (error) {
      setStatus('Unable to create module.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold">Create a new module</h2>
        <p className="text-sm text-slate-600">Add a new module to organize sessions and content within your course.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4">
        <div>
          <Label htmlFor="module-title">Module title</Label>
          <Input
            id="module-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            placeholder="e.g., Fundamentals, Advanced Topics, Practical Exercise"
          />
        </div>

        <div>
          <Label htmlFor="module-description">Module description</Label>
          <textarea
            id="module-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            required
            placeholder="Describe the learning objectives and content covered in this module."
          />
        </div>

        <div>
          <Label htmlFor="module-order">Module order (sequence)</Label>
          <Input
            id="module-order"
            type="number"
            value={order}
            onChange={(event) => setOrder(event.target.value)}
            min="0"
            step="1"
            placeholder="0"
          />
          <p className="text-xs text-slate-500 mt-1">Lower numbers appear first in the course structure.</p>
        </div>

        {status ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{status}</div> : null}

        <div className="flex justify-end">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Creating module…' : 'Create module'}
          </Button>
        </div>
      </form>
    </section>
  );
}
