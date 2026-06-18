'use client';

import React, { useEffect, useState } from 'react';

type Submission = any;

export default function AssessmentsReview() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSubmissions();
  }, []);

  async function loadSubmissions() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/assessments/submissions');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to load');
      setSubmissions(payload.data || []);
    } catch (e: any) {
      setError(e.message || 'Unable to load submissions');
    } finally {
      setLoading(false);
    }
  }

  async function evaluate(submissionId: string, score: number, status: string, feedback?: string) {
    try {
      const res = await fetch(`/api/assessments/submissions/${submissionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score, status, feedback }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Failed to update');
      setSubmissions((s) => s.filter((x) => x.id !== submissionId));
    } catch (e: any) {
      alert(e.message || 'Unable to update submission');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pending Assessment Submissions</h1>
        <p className="text-sm text-slate-600">Review and evaluate descriptive answers submitted by learners.</p>
      </div>

      {loading ? <div>Loading…</div> : null}
      {error ? <div className="text-rose-600">{error}</div> : null}

      {submissions.length === 0 && !loading ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">No pending submissions.</div>
      ) : null}

      <div className="space-y-4">
        {submissions.map((sub: Submission) => (
          <div key={sub.id} className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{sub.assessment.title}</div>
                <div className="text-sm text-slate-600">Student: {sub.student?.name} — {sub.student?.email}</div>
                <div className="text-xs text-slate-500">Submitted: {new Date(sub.createdAt).toLocaleString()}</div>
              </div>
            </div>

            <div className="mt-4 text-sm">
              <div className="font-semibold">Answers</div>
              <pre className="mt-2 overflow-auto max-h-40 text-xs bg-slate-50 p-3 rounded">{JSON.stringify(sub.answers, null, 2)}</pre>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input id={`score-${sub.id}`} type="number" placeholder="Score" className="rounded-md border p-2" />
              <select id={`status-${sub.id}`} className="rounded-md border p-2">
                <option value="EVALUATED">EVALUATED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="PENDING">PENDING</option>
              </select>
              <input id={`feedback-${sub.id}`} placeholder="Feedback (optional)" className="rounded-md border p-2" />
            </div>

            <div className="mt-4 flex gap-2">
              <button
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white"
                onClick={() => {
                  const scoreEl = document.getElementById(`score-${sub.id}`) as HTMLInputElement | null;
                  const statusEl = document.getElementById(`status-${sub.id}`) as HTMLSelectElement | null;
                  const feedbackEl = document.getElementById(`feedback-${sub.id}`) as HTMLInputElement | null;
                  const score = scoreEl ? Number(scoreEl.value) : undefined;
                  const status = statusEl ? statusEl.value : 'EVALUATED';
                  const feedback = feedbackEl ? feedbackEl.value : undefined;
                  evaluate(sub.id, score ?? 0, status, feedback);
                }}
              >
                Save evaluation
              </button>
              <button
                className="rounded-md border px-3 py-2 text-sm"
                onClick={() => setSubmissions((s) => s.filter((x) => x.id !== sub.id))}
              >
                Dismiss
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
