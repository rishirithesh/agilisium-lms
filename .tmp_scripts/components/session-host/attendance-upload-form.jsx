'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AttendanceUploadForm;
const react_1 = require("react");
const navigation_1 = require("next/navigation");
const button_1 = require("@/components/ui/button");
const input_1 = require("@/components/ui/input");
const label_1 = require("@/components/ui/label");
function AttendanceUploadForm({ sessions, courseId }) {
    const router = (0, navigation_1.useRouter)();
    const [sessionId, setSessionId] = (0, react_1.useState)(sessions[0]?.id ?? '');
    const [date, setDate] = (0, react_1.useState)('');
    const [file, setFile] = (0, react_1.useState)(null);
    const [status, setStatus] = (0, react_1.useState)('');
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    async function handleSubmit(event) {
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
            }
            else {
                setStatus('Attendance uploaded successfully.');
                setFile(null);
                setDate('');
                router.refresh();
            }
        }
        catch (error) {
            setStatus('Unable to upload attendance data.');
        }
        finally {
            setSubmitting(false);
        }
    }
    return (<form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border bg-white p-6 shadow-sm">
      <div>
        <div className="text-base font-semibold">Upload attendance sheet</div>
        <p className="text-sm text-muted-foreground">Submit a CSV of attendees for the selected session.</p>
      </div>
      <div>
        <label_1.Label htmlFor="sessionId">Session</label_1.Label>
        <select id="sessionId" value={sessionId} onChange={(event) => setSessionId(event.target.value)} className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
          {sessions.map((session) => (<option key={session.id} value={session.id}>{session.title}</option>))}
        </select>
      </div>
      <div>
        <label_1.Label htmlFor="date">Attendance date</label_1.Label>
        <input_1.Input id="date" name="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required/>
      </div>
      <div>
        <label_1.Label htmlFor="file">CSV file</label_1.Label>
        <input id="file" name="file" type="file" accept=".csv" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"/>
      </div>
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="text-sm text-rose-600">{status}</div>
        <button_1.Button type="submit" disabled={submitting}>
          {submitting ? 'Uploading...' : 'Submit Attendance'}
        </button_1.Button>
      </div>
    </form>);
}
