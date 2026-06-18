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

type QuestionType = 'mcq' | 'descriptive';

interface Question {
  id: string;
  type: QuestionType;
  question: string;
  marks: number;
  options: string[];
  correctIndex: number;
  expectedAnswer: string;
}

interface AssessmentReleaserProps {
  sessions: SessionOption[];
}

function createMCQQuestion(): Question {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: 'mcq',
    question: '',
    marks: 1,
    options: ['', ''],
    correctIndex: 0,
    expectedAnswer: '',
  };
}

function createDescriptiveQuestion(): Question {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type: 'descriptive',
    question: '',
    marks: 1,
    options: [],
    correctIndex: 0,
    expectedAnswer: '',
  };
}

export default function AssessmentReleaser({ sessions }: AssessmentReleaserProps) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateQuestion(questionId: string, updates: Partial<Question>) {
    setQuestions((current) =>
      current.map((question) => (question.id === questionId ? { ...question, ...updates } : question)),
    );
  }

  function updateOption(questionId: string, optionIndex: number, value: string) {
    setQuestions((current) =>
      current.map((question) => {
        if (question.id !== questionId || question.type !== 'mcq') return question;
        const options = [...question.options];
        options[optionIndex] = value;
        return { ...question, options };
      }),
    );
  }

  function addOption(questionId: string) {
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId && question.type === 'mcq'
          ? { ...question, options: [...question.options, ''] }
          : question,
      ),
    );
  }

  function removeQuestion(questionId: string) {
    setQuestions((current) => current.filter((question) => question.id !== questionId));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');

    if (!sessionId || !title) {
      setStatus('Please enter an assessment title and select a session.');
      return;
    }

    if (!questions.length) {
      setStatus('Add at least one question to the assessment.');
      return;
    }

    for (const question of questions) {
      if (!question.question.trim()) {
        setStatus('Please enter text for every question.');
        return;
      }

      if (question.type === 'mcq') {
        const validOptions = question.options.filter((option) => option.trim());
        if (validOptions.length < 2) {
          setStatus('Each MCQ must have at least two response options.');
          return;
        }
      }

      if (question.type === 'descriptive' && !question.expectedAnswer.trim()) {
        setStatus('Please enter an expected answer for every descriptive question.');
        return;
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        sessionId,
        title,
        questions: questions.map((question) =>
          question.type === 'mcq'
            ? {
                question: question.question,
                options: question.options,
                correctIndex: question.correctIndex,
                marks: question.marks,
              }
            : {
                question: question.question,
                expectedAnswer: question.expectedAnswer,
                marks: question.marks,
              },
        ),
      };

      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || 'Unable to publish assessment.');
        return;
      }

      setStatus('Assessment published successfully.');
      setTitle('');
      setQuestions([]);
      router.refresh();
    } catch (error) {
      setStatus('Unable to publish assessment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold">Publish assessment</h2>
        <p className="text-sm text-slate-600">Build a new assessment with MCQs and descriptive questions.</p>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Create a session first to publish an assessment.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <Label htmlFor="assessment-session">Session</Label>
            <select
              id="assessment-session"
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
            <Label htmlFor="assessment-title">Assessment title</Label>
            <Input
              id="assessment-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              placeholder="Mid-module knowledge check"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">Questions</span>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setQuestions((current) => [...current, createMCQQuestion()])}>
                  Add MCQ
                </Button>
                <Button type="button" variant="outline" onClick={() => setQuestions((current) => [...current, createDescriptiveQuestion()])}>
                  Add descriptive
                </Button>
              </div>
            </div>

            {questions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Add at least one question before publishing the assessment.
              </div>
            ) : (
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <div key={question.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{question.type === 'mcq' ? 'MCQ' : 'Descriptive'} question {index + 1}</div>
                      </div>
                      <Button type="button" variant="ghost" className="text-rose-600" onClick={() => removeQuestion(question.id)}>
                        Remove
                      </Button>
                    </div>

                    <div className="mt-4 space-y-4">
                      <div>
                        <Label htmlFor={`question-${question.id}`}>Question</Label>
                        <textarea
                          id={`question-${question.id}`}
                          value={question.question}
                          onChange={(event) => updateQuestion(question.id, { question: event.target.value })}
                          rows={3}
                          className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                          required
                        />
                      </div>

                      {question.type === 'mcq' ? (
                        <div className="space-y-3">
                          <div>
                            <div className="font-semibold text-slate-900">Options</div>
                            <div className="mt-2 space-y-2">
                              {question.options.map((option, optionIndex) => (
                                <div key={`${question.id}-option-${optionIndex}`} className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name={`correct-${question.id}`}
                                    checked={question.correctIndex === optionIndex}
                                    onChange={() => updateQuestion(question.id, { correctIndex: optionIndex })}
                                    className="h-4 w-4 accent-indigo-600"
                                  />
                                  <Input
                                    value={option}
                                    onChange={(event) => updateOption(question.id, optionIndex, event.target.value)}
                                    placeholder={`Option ${optionIndex + 1}`}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                          <Button type="button" variant="outline" onClick={() => addOption(question.id)}>
                            Add option
                          </Button>
                        </div>
                      ) : (
                        <div>
                          <Label htmlFor={`expected-${question.id}`}>Expected answer</Label>
                          <textarea
                            id={`expected-${question.id}`}
                            value={question.expectedAnswer}
                            onChange={(event) => updateQuestion(question.id, { expectedAnswer: event.target.value })}
                            rows={3}
                            className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            required
                          />
                        </div>
                      )}

                      <div>
                        <Label htmlFor={`marks-${question.id}`}>Marks</Label>
                        <Input
                          id={`marks-${question.id}`}
                          type="number"
                          value={question.marks}
                          onChange={(event) => updateQuestion(question.id, { marks: Number(event.target.value) })}
                          min={1}
                          max={100}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {status ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{status}</div> : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting || sessions.length === 0}>
              {submitting ? 'Publishing assessment…' : 'Publish assessment'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
