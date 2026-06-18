'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CourseEnrollForm;
const react_1 = require("react");
const navigation_1 = require("next/navigation");
const button_1 = require("@/components/ui/button");
const input_1 = require("@/components/ui/input");
const label_1 = require("@/components/ui/label");
function CourseEnrollForm({ courseId, enrolled }) {
    const router = (0, navigation_1.useRouter)();
    const [passwordCode, setPasswordCode] = (0, react_1.useState)('');
    const [status, setStatus] = (0, react_1.useState)('');
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    async function handleSubmit(event) {
        event.preventDefault();
        setStatus('');
        setSubmitting(true);
        try {
            const response = await fetch(`/api/courses/${courseId}/enroll`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ passwordCode }),
            });
            const result = await response.json();
            if (!response.ok) {
                setStatus(result.error || 'Enrollment failed.');
            }
            else {
                setStatus('Enrollment successful. Redirecting...');
                router.refresh();
            }
        }
        catch (error) {
            setStatus('Unable to enroll at this time.');
        }
        finally {
            setSubmitting(false);
        }
    }
    if (enrolled) {
        return (<div className="rounded-3xl border bg-emerald-50 p-6 text-sm text-emerald-800">
        You are already enrolled in this program. Your dashboard will show progress once you access the course.
      </div>);
    }
    return (<form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border bg-white p-6 shadow-sm">
      <div>
        <div className="text-base font-semibold">Enroll in this course</div>
        <p className="text-sm text-muted-foreground">Enter the access code to join the training pathway.</p>
      </div>
      <div>
        <label_1.Label htmlFor="passwordCode">Course access code</label_1.Label>
        <input_1.Input id="passwordCode" name="passwordCode" value={passwordCode} onChange={(event) => setPasswordCode(event.target.value)} required placeholder="Enter the course password"/>
      </div>
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="text-sm text-rose-600">{status}</div>
        <button_1.Button type="submit" disabled={submitting}>
          {submitting ? 'Enrolling...' : 'Enroll'}
        </button_1.Button>
      </div>
    </form>);
}
