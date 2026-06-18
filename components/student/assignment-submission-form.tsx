'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SubmissionInfo {
  id: string;
  submittedAt: string;
  downloadUrl?: string;
}

interface AssignmentSubmissionFormProps {
  assignmentId: string;
  title: string;
  description: string;
  expiresAt: string;
  fileName: string;
  downloadUrl: string;
  submission?: SubmissionInfo;
}

export default function AssignmentSubmissionForm({
  assignmentId,
  title,
  description,
  expiresAt,
  fileName,
  downloadUrl,
  submission,
}: AssignmentSubmissionFormProps) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const expired = new Date() > new Date(expiresAt);
  const alreadySubmitted = Boolean(submission);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (alreadySubmitted) {
      setStatus('You have already submitted this assignment.');
      return;
    }

    if (expired) {
      setStatus('The assignment deadline has passed.');
      return;
    }

    if (!selectedFile) {
      setStatus('Please attach a file to submit.');
      return;
    }

    setSubmitting(true);
    setStatus('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch(`/api/assignments/${assignmentId}/submit`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || 'Unable to submit assignment.');
        return;
      }

      setStatus('Assignment submitted successfully. Refreshing page...');
      router.refresh();
    } catch (error) {
      setStatus('Unable to submit assignment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </div>
        <div className="space-y-2 rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <div>
            <span className="font-semibold text-slate-900">Due</span>
            <div>{new Date(expiresAt).toLocaleString()}</div>
          </div>
          <div className={expired ? 'text-rose-600' : 'text-emerald-700'}>
            {expired ? 'Deadline passed' : 'Open for submission'}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Assignment file</p>
          <a
            href={downloadUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 block text-sm font-semibold text-indigo-600 hover:underline"
          >
            {fileName}
          </a>
        </div>
        {submission ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Your submission</p>
            <div className="mt-2 text-sm text-slate-700">Submitted on {new Date(submission.submittedAt).toLocaleString()}</div>
            {submission.downloadUrl ? (
              <a
                href={submission.downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex text-indigo-600 hover:underline"
              >
                Download submitted file
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
        <div>
          <Label htmlFor={`assignment-file-${assignmentId}`}>Upload file</Label>
          <input
            id={`assignment-file-${assignmentId}`}
            type="file"
            accept="*/*"
            disabled={alreadySubmitted || expired || submitting}
            onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600">
            {alreadySubmitted
              ? 'Submission complete. You cannot resubmit this assignment.'
              : expired
              ? 'This assignment is no longer accepting submissions.'
              : 'Attach your solution file and submit before the deadline.'}
          </div>
          <Button type="submit" disabled={alreadySubmitted || expired || submitting}>
            {submitting ? 'Submitting…' : alreadySubmitted ? 'Submitted' : 'Submit assignment'}
          </Button>
        </div>
        {status ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{status}</div> : null}
      </form>
    </div>
  );
}
