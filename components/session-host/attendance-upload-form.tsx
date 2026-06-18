'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  sessions: { id: string; title: string }[];
  courseId: string;
}

export default function AttendanceUploadForm({ sessions, courseId }: Props) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? '');
  const [date, setDate] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [details, setDetails] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || !sessionId || !date) {
      setStatus('All fields are required.');
      return;
    }

    setStatus('');
    setSubmitting(true);

    const form = new FormData();
    form.append('file', file);
    form.append('sessionId', sessionId);
    form.append('courseId', courseId);
    form.append('date', date);

    try {
      const response = await fetch('/api/attendance/upload', {
        method: 'POST',
        body: form,
      });
      const result = await response.json();
      if (!response.ok) {
          setStatus(result.error || 'Upload failed.');
          setDetails(result.details ?? null);
      } else {
        setStatus('Attendance uploaded successfully.');
          setFile(null);
          setDate('');
          setDetails(result.data ?? null);
        router.refresh();
      }
    } catch (error) {
      setStatus('Unable to upload attendance data.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border bg-white p-6 shadow-sm">
      <div>
        <div className="text-base font-semibold">Upload attendance sheet</div>
        <p className="text-sm text-muted-foreground">Submit a CSV of attendees for the selected session.</p>
      </div>
      <div>
        <Label htmlFor="sessionId">Session</Label>
        <select
          id="sessionId"
          value={sessionId}
          onChange={(event) => setSessionId(event.target.value)}
          className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          {sessions.map((session) => (
            <option key={session.id} value={session.id}>{session.title}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="date">Attendance date</Label>
        <Input id="date" name="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
      </div>
      <div>
        <Label htmlFor="file">CSV file</Label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".csv"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
        />
      </div>
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="text-sm text-rose-600">{status}</div>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Uploading...' : 'Submit Attendance'}
        </Button>
      </div>
        {details && (
          <div className="mt-4 rounded-md border bg-slate-50 p-3 text-sm">
            <div className="font-semibold">Upload details</div>
            {details.missingEmails && details.missingEmails.length > 0 && (
              <div className="mt-2 text-rose-600">
                <div className="font-medium">Unknown emails:</div>
                <ul className="list-disc ml-5">
                  {details.missingEmails.map((e: string) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
            {details.perRow && (
              <div className="mt-2">
                <div className="font-medium">Parsed rows (first 10)</div>
                <ul className="list-decimal ml-5">
                  {details.perRow.slice(0, 10).map((r: any, idx: number) => (
                    <li key={idx}>{r.email} — {r.status} — {r.studentId ? 'mapped' : 'missing'}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
    </form>
  );
}
