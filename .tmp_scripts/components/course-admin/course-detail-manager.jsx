'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CourseDetailManager;
const react_1 = require("react");
const navigation_1 = require("next/navigation");
const button_1 = require("@/components/ui/button");
const input_1 = require("@/components/ui/input");
const label_1 = require("@/components/ui/label");
function CourseDetailManager({ course }) {
    const router = (0, navigation_1.useRouter)();
    const [message, setMessage] = (0, react_1.useState)('');
    const [isPending, startTransition] = (0, react_1.useTransition)();
    async function handleUpdateCourse(event) {
        event.preventDefault();
        setMessage('');
        const form = new FormData(event.currentTarget);
        const payload = {
            name: form.get('name')?.toString() ?? '',
            description: form.get('description')?.toString() ?? '',
            passwordCode: form.get('passwordCode')?.toString() ?? '',
            startDate: form.get('startDate')?.toString() ?? '',
            endDate: form.get('endDate')?.toString() ?? '',
            thumbnailUrl: form.get('thumbnailUrl')?.toString() ?? '',
        };
        const response = await fetch(`/api/courses/${course.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok) {
            setMessage(result.error || 'Unable to update course.');
            return;
        }
        startTransition(() => {
            router.refresh();
            setMessage('Course updated successfully.');
        });
    }
    return (<section className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
      <div>
        <h2 className="text-2xl font-semibold">Edit Course Details</h2>
        <p className="text-sm text-muted-foreground">Update course information, access code, and enrollment period.</p>
      </div>

      <form onSubmit={handleUpdateCourse} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label_1.Label htmlFor="name">Course name</label_1.Label>
            <input_1.Input id="name" name="name" defaultValue={course.name} required/>
          </div>
          <div>
            <label_1.Label htmlFor="passwordCode">Access code</label_1.Label>
            <input_1.Input id="passwordCode" name="passwordCode" defaultValue={course.passwordCode} required/>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label_1.Label htmlFor="startDate">Start date</label_1.Label>
            <input_1.Input id="startDate" name="startDate" type="date" defaultValue={course.startDate.toISOString().slice(0, 10)} required/>
          </div>
          <div>
            <label_1.Label htmlFor="endDate">End date</label_1.Label>
            <input_1.Input id="endDate" name="endDate" type="date" defaultValue={course.endDate.toISOString().slice(0, 10)} required/>
          </div>
        </div>

        <div>
          <label_1.Label htmlFor="thumbnailUrl">Thumbnail URL</label_1.Label>
          <input_1.Input id="thumbnailUrl" name="thumbnailUrl" type="url" defaultValue={course.thumbnailUrl ?? ''} required/>
        </div>

        <div>
          <label_1.Label htmlFor="description">Course description</label_1.Label>
          <textarea id="description" name="description" rows={5} defaultValue={course.description} className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"/>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4">
          <div className="text-sm text-emerald-600">{message}</div>
          <button_1.Button type="submit" disabled={isPending}>
            {isPending ? 'Updating…' : 'Save changes'}
          </button_1.Button>
        </div>
      </form>
    </section>);
}
