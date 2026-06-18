'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  sessions: { id: string; title: string }[];
}

export default function VideoUploadForm({ sessions }: Props) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setStatus('Please select a video file.');
      return;
    }

    setStatus('');
    setSubmitting(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('sessionId', sessionId);
    formData.append('title', title || 'Session recording');

    try {
      const response = await fetch('/api/videos/upload', {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || 'Upload failed.');
      } else {
        setStatus('Video uploaded successfully.');
        setTitle('');
        setFile(null);
        router.refresh();
      }
    } catch (error) {
      setStatus('Unable to upload the file.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
      <div>
        <div className="text-base font-semibold">Upload session video</div>
        <p className="text-sm text-slate-600">Attach the recording file for this session so enrolled learners can stream it securely.</p>
      </div>

      <div>
        <Label htmlFor="sessionId">Session</Label>
        <select
          id="sessionId"
          value={sessionId}
          onChange={(event) => setSessionId(event.target.value)}
          className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          {sessions.map((session) => (
            <option key={session.id} value={session.id}>{session.title}</option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="title">Video title</Label>
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Session recording title"
        />
      </div>

      <div>
        <Label htmlFor="file">Video file</Label>
        <input
          id="file"
          name="file"
          type="file"
          accept="video/*"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm"
        />
      </div>

      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="text-sm text-rose-600">{status}</div>
        <Button type="submit" disabled={submitting || !sessionId}>
          {submitting ? 'Uploading…' : 'Upload Video'}
        </Button>
      </div>
    </form>
  );
}
