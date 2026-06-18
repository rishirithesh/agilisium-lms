'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Host {
  id: string;
  name: string;
  email: string;
}

interface Module {
  id: string;
  title: string;
}

interface SessionCreatorProps {
  modules: Module[];
  hosts: Host[];
}

export default function SessionCreator({ modules, hosts }: SessionCreatorProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? '');
  const [hostId, setHostId] = useState(hosts[0]?.id ?? '');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');

    if (!moduleId || !title || !description || !date || !hostId) {
      setStatus('Please complete all session details.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, title, description, date, hostId }),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatus(result.error || 'Unable to create session.');
        return;
      }

      setStatus('Session created successfully. Refreshing…');
      setTitle('');
      setDescription('');
      setDate('');
      setModuleId(modules[0]?.id ?? '');
      setHostId(hosts[0]?.id ?? '');
      router.refresh();
    } catch (error) {
      setStatus('Unable to create session.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-3xl border bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold">Create a new session</h2>
        <p className="text-sm text-slate-600">Schedule a session within a module and assign a host.</p>
      </div>

      {modules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Create a module first before scheduling sessions.
        </div>
      ) : hosts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          No session hosts are registered yet. Add a session host account before scheduling sessions.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <Label htmlFor="session-module">Module</Label>
            <select
              id="session-module"
              value={moduleId}
              onChange={(event) => setModuleId(event.target.value)}
              className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              required
            >
              {modules.map((module) => (
                <option key={module.id} value={module.id}>
                  {module.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="session-title">Session title</Label>
            <Input
              id="session-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              placeholder="Introduction to module concepts"
            />
          </div>

          <div>
            <Label htmlFor="session-description">Session description</Label>
            <textarea
              id="session-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              required
              placeholder="Define the objectives, agenda, and expected outcomes for this session."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="session-date">Date and time</Label>
              <Input
                id="session-date"
                type="datetime-local"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="session-host">Session host</Label>
              <select
                id="session-host"
                value={hostId}
                onChange={(event) => setHostId(event.target.value)}
                className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                required
              >
                {hosts.map((host) => (
                  <option key={host.id} value={host.id}>
                    {host.name || host.email}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {status ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{status}</div> : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting || modules.length === 0 || hosts.length === 0}>
              {submitting ? 'Creating session…' : 'Create session'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

