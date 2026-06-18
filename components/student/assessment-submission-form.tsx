'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface MCQQuestion {
  id: string;
  question: string;
  options: string[];
  marks: number;
}

interface DescriptiveQuestion {
  id: string;
  question: string;
  marks: number;
}

interface AssessmentSubmissionFormProps {
  assessmentId: string;
  title: string;
  expiresAt: string;
  mcqQuestions: MCQQuestion[];
  descriptiveQuestions: DescriptiveQuestion[];
  submission?: {
    submittedAt: string;
    score: number;
    status: string;
  };
}

export default function AssessmentSubmissionForm({
  assessmentId,
  title,
  expiresAt,
  mcqQuestions,
  descriptiveQuestions,
  submission,
}: AssessmentSubmissionFormProps) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const expired = new Date() > new Date(expiresAt);
  const alreadySubmitted = Boolean(submission);

  function updateAnswer(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (alreadySubmitted) {
      setStatus('You have already submitted this assessment.');
      return;
    }

    if (expired) {
      setStatus('The assessment deadline has passed.');
      return;
    }

    if (mcqQuestions.length === 0 && descriptiveQuestions.length === 0) {
      setStatus('No questions are available for this assessment.');
      return;
    }

    setSubmitting(true);
    setStatus('');

    try {
      const response = await fetch(`/api/assessments/${assessmentId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });

      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || 'Unable to submit assessment.');
        return;
      }

      setStatus('Assessment submitted successfully. Refreshing page...');
      router.refresh();
    } catch (error) {
      setStatus('Unable to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">Answer the questions below and submit before the deadline.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <div className="font-semibold text-slate-900">Due</div>
          <div className="mt-1">{new Date(expiresAt).toLocaleString()}</div>
          <div className={expired ? 'mt-2 text-rose-600' : 'mt-2 text-emerald-700'}>
            {expired ? 'Deadline passed' : alreadySubmitted ? 'Submitted' : 'Open for submission'}
          </div>
        </div>
      </div>

      {submission ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          Your submission status: <strong>{submission.status}</strong>
          <div className="mt-2">Score: {submission.score}</div>
          <div>Submitted: {new Date(submission.submittedAt).toLocaleString()}</div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6 mt-6">
        {mcqQuestions.length > 0 ? (
          <div className="space-y-4">
            <h4 className="text-base font-semibold text-slate-900">Multiple choice questions</h4>
            {mcqQuestions.map((question) => (
              <div key={question.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold text-slate-800">{question.question}</div>
                <div className="mt-2 space-y-2">
                  {question.options.map((option, index) => (
                    <label key={index} className="flex items-center gap-3 text-sm text-slate-700">
                      <input
                        type="radio"
                        name={question.id}
                        value={String(index)}
                        disabled={alreadySubmitted || expired || submitting}
                        checked={answers[question.id] === String(index)}
                        onChange={(event) => updateAnswer(question.id, event.target.value)}
                        className="h-4 w-4 accent-indigo-600"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {descriptiveQuestions.length > 0 ? (
          <div className="space-y-4">
            <h4 className="text-base font-semibold text-slate-900">Descriptive questions</h4>
            {descriptiveQuestions.map((question) => (
              <div key={question.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold text-slate-800">{question.question}</div>
                <textarea
                  value={answers[question.id] ?? ''}
                  onChange={(event) => updateAnswer(question.id, event.target.value)}
                  disabled={alreadySubmitted || expired || submitting}
                  rows={4}
                  className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder="Type your answer here..."
                />
              </div>
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600">
            {alreadySubmitted
              ? 'Your assessment has already been submitted.'
              : expired
              ? 'You can no longer submit this assessment.'
              : 'Review all answers carefully before submitting.'}
          </div>
          <Button type="submit" disabled={alreadySubmitted || expired || submitting}>
            {submitting ? 'Submitting…' : alreadySubmitted ? 'Submitted' : 'Submit assessment'}
          </Button>
        </div>

        {status ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{status}</div> : null}
      </form>
    </div>
  );
}
