'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SessionOption {
  id: string;
  title: string;
}

interface AssignmentReleaserProps {
  sessions: SessionOption[];
}

export default function AssignmentReleaser({ sessions }: AssignmentReleaserProps) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');

    if (!sessionId || !title || !description || !file) {
      setStatus('Please complete all assignment fields and attach a file.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('sessionId', sessionId);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('file', file);

      const response = await fetch('/api/assignments', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || 'Unable to create assignment.');
        return;
      }

      setStatus('Assignment created and distributed successfully.');
      setTitle('');
      setDescription('');
      setFile(null);
      router.refresh();
    } catch (error) {
      setStatus('Unable to create assignment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold">Publish assignment</h2>
        <p className="text-sm text-slate-600">Upload an assignment file for a scheduled session and notify learners.</p>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Create a session before you publish assignments.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <Label htmlFor="assignment-session">Session</Label>
            <select
              id="assignment-session"
              value={sessionId}
              onChange={(event) => setSessionId(event.target.value)}
              className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="assignment-title">Assignment title</Label>
            <Input
              id="assignment-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              placeholder="Week 2 practical exercise"
            />
          </div>

          <div>
            <Label htmlFor="assignment-description">Description</Label>
            <textarea
              id="assignment-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              required
              placeholder="Explain the task and the deliverables expected for this assignment."
            />
          </div>

          <div>
            <Label htmlFor="assignment-file">Assignment file</Label>
            <input
              id="assignment-file"
              type="file"
              accept="*/*"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm"
            />
          </div>

          {status ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{status}</div> : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting || sessions.length === 0}>
              {submitting ? 'Publishing assignment…' : 'Publish assignment'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
