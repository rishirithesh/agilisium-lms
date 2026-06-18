'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

interface Session {
  id: string;
  title: string;
  date: string;
  hostId: string | null;
}

interface Host {
  id: string;
  name: string;
  email: string;
}

interface SessionHostAssignerProps {
  sessions: Session[];
  hosts: Host[];
  onUpdate?: () => void;
}

export default function SessionHostAssigner({ sessions, hosts, onUpdate }: SessionHostAssignerProps) {
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [status, setStatus] = useState<Record<string, string>>({});

  useEffect(() => {
    const initial: Record<string, string> = {};
    sessions.forEach((session) => {
      initial[session.id] = session.hostId || '';
    });
    setAssignments(initial);
  }, [sessions]);

  async function handleAssignHost(sessionId: string, hostId: string) {
    setSubmitting(sessionId);
    setStatus((prev) => ({ ...prev, [sessionId]: '' }));

    try {
      const response = await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostId: hostId || null }),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatus((prev) => ({ ...prev, [sessionId]: result.error || 'Failed to assign host' }));
        return;
      }

      setStatus((prev) => ({ ...prev, [sessionId]: 'Host assigned successfully' }));
      if (onUpdate) onUpdate();

      // Clear success message after 3 seconds
      setTimeout(() => {
        setStatus((prev) => ({ ...prev, [sessionId]: '' }));
      }, 3000);
    } catch (error) {
      setStatus((prev) => ({ ...prev, [sessionId]: 'Failed to assign host' }));
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Assign Session Hosts</h2>
        <p className="text-sm text-slate-600 mt-1">Select and assign instructors to each session for this course.</p>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          No sessions available yet. Create sessions before assigning hosts.
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <Card key={session.id} className="p-4">
              <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
                <div>
                  <p className="font-semibold text-sm">{session.title}</p>
                  <p className="text-xs text-slate-500">{new Date(session.date).toLocaleString()}</p>
                </div>

                <div>
                  <Label htmlFor={`host-${session.id}`} className="text-xs font-medium">
                    Assign Instructor
                  </Label>
                  <select
                    id={`host-${session.id}`}
                    value={assignments[session.id] || ''}
                    onChange={(e) => setAssignments((prev) => ({ ...prev, [session.id]: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Select a session host...</option>
                    {hosts.map((host) => (
                      <option key={host.id} value={host.id}>
                        {host.name || host.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1 justify-end">
                  <Button
                    size="sm"
                    onClick={() => handleAssignHost(session.id, assignments[session.id])}
                    disabled={submitting === session.id || !assignments[session.id]}
                  >
                    {submitting === session.id ? 'Assigning…' : 'Assign'}
                  </Button>
                  {status[session.id] && (
                    <p className="text-xs text-emerald-600 font-medium text-right">{status[session.id]}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
