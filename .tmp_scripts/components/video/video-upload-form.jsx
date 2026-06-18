'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = VideoUploadForm;
const react_1 = require("react");
const navigation_1 = require("next/navigation");
const button_1 = require("@/components/ui/button");
const input_1 = require("@/components/ui/input");
const label_1 = require("@/components/ui/label");
function VideoUploadForm({ sessions }) {
    const router = (0, navigation_1.useRouter)();
    const [sessionId, setSessionId] = (0, react_1.useState)(sessions[0]?.id ?? '');
    const [title, setTitle] = (0, react_1.useState)('');
    const [status, setStatus] = (0, react_1.useState)('');
    const [file, setFile] = (0, react_1.useState)(null);
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    async function handleSubmit(event) {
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
            }
            else {
                setStatus('Video uploaded successfully.');
                setTitle('');
                setFile(null);
                router.refresh();
            }
        }
        catch (error) {
            setStatus('Unable to upload the file.');
        }
        finally {
            setSubmitting(false);
        }
    }
    return (<form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
      <div>
        <div className="text-base font-semibold">Upload session video</div>
        <p className="text-sm text-slate-600">Attach the recording file for this session so enrolled learners can stream it securely.</p>
      </div>

      <div>
        <label_1.Label htmlFor="sessionId">Session</label_1.Label>
        <select id="sessionId" value={sessionId} onChange={(event) => setSessionId(event.target.value)} className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
          {sessions.map((session) => (<option key={session.id} value={session.id}>{session.title}</option>))}
        </select>
      </div>

      <div>
        <label_1.Label htmlFor="title">Video title</label_1.Label>
        <input_1.Input id="title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Session recording title"/>
      </div>

      <div>
        <label_1.Label htmlFor="file">Video file</label_1.Label>
        <input id="file" name="file" type="file" accept="video/*" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm"/>
      </div>

      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="text-sm text-rose-600">{status}</div>
        <button_1.Button type="submit" disabled={submitting || !sessionId}>
          {submitting ? 'Uploading…' : 'Upload Video'}
        </button_1.Button>
      </div>
    </form>);
}
