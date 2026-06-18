'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ManualAttendanceManager;
const react_1 = require("react");
const button_1 = require("@/components/ui/button");
const input_1 = require("@/components/ui/input");
const label_1 = require("@/components/ui/label");
const lucide_react_1 = require("lucide-react");
const statusLabels = {
    PRESENT: 'Present',
    ABSENT: 'Absent',
    LATE: 'Late',
};
const statusStyles = {
    PRESENT: 'bg-emerald-100 text-emerald-800',
    ABSENT: 'bg-rose-100 text-rose-800',
    LATE: 'bg-amber-100 text-amber-800',
};
const statusButtonStyles = {
    PRESENT: 'bg-emerald-500 text-white hover:bg-emerald-600',
    ABSENT: 'bg-rose-500 text-white hover:bg-rose-600',
    LATE: 'bg-amber-500 text-slate-900 hover:bg-amber-600',
};
function formatDateForInput(date) {
    return date.toISOString().slice(0, 10);
}
function ManualAttendanceManager({ initialCourseId, courses }) {
    const [selectedCourseId, setSelectedCourseId] = (0, react_1.useState)(initialCourseId);
    const [sessions, setSessions] = (0, react_1.useState)([]);
    const [students, setStudents] = (0, react_1.useState)([]);
    const [selectedSessionId, setSelectedSessionId] = (0, react_1.useState)('');
    const [selectedDate, setSelectedDate] = (0, react_1.useState)(formatDateForInput(new Date()));
    const [recordMap, setRecordMap] = (0, react_1.useState)({});
    const [sheetLoaded, setSheetLoaded] = (0, react_1.useState)(false);
    const [sheetLocked, setSheetLocked] = (0, react_1.useState)(false);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [fetchError, setFetchError] = (0, react_1.useState)('');
    const [statusMessage, setStatusMessage] = (0, react_1.useState)('');
    const [saving, setSaving] = (0, react_1.useState)(false);
    const [sheetLoading, setSheetLoading] = (0, react_1.useState)(false);
    const courseLabel = (0, react_1.useMemo)(() => {
        return courses?.find((course) => course.id === selectedCourseId)?.name ?? 'Selected course';
    }, [courses, selectedCourseId]);
    const totals = (0, react_1.useMemo)(() => {
        const studentCount = students.length;
        const present = Object.values(recordMap).filter((record) => record.status === 'PRESENT').length;
        const late = Object.values(recordMap).filter((record) => record.status === 'LATE').length;
        const absent = Object.values(recordMap).filter((record) => record.status === 'ABSENT').length;
        return {
            studentCount,
            present,
            late,
            absent,
        };
    }, [students, recordMap]);
    (0, react_1.useEffect)(() => {
        if (!selectedCourseId) {
            setSessions([]);
            setStudents([]);
            return;
        }
        async function loadCourseMeta() {
            setLoading(true);
            setFetchError('');
            setSheetLoaded(false);
            setStatusMessage('');
            try {
                const response = await fetch(`/api/attendance/manual/${selectedCourseId}`);
                const payload = await response.json();
                if (!response.ok) {
                    setFetchError(payload.error || 'Unable to load attendance data.');
                    setSessions([]);
                    setStudents([]);
                    return;
                }
                setSessions(payload.data.sessions || []);
                setStudents(payload.data.students || []);
                setSelectedSessionId(payload.data.sessions?.[0]?.id ?? '');
                setRecordMap({});
            }
            catch (error) {
                setFetchError('Unable to load attendance data.');
            }
            finally {
                setLoading(false);
            }
        }
        loadCourseMeta();
    }, [selectedCourseId]);
    (0, react_1.useEffect)(() => {
        if (!selectedSessionId && sessions.length > 0) {
            setSelectedSessionId(sessions[0].id);
        }
    }, [selectedSessionId, sessions]);
    async function loadAttendanceSheet() {
        if (!selectedSessionId || !selectedDate) {
            setStatusMessage('Please choose a session and a date.');
            return;
        }
        setSheetLoading(true);
        setStatusMessage('');
        setFetchError('');
        try {
            const response = await fetch(`/api/attendance/manual/${selectedCourseId}?sessionId=${selectedSessionId}&date=${selectedDate}`);
            const payload = await response.json();
            if (!response.ok) {
                setFetchError(payload.error || 'Unable to load attendance sheet.');
                return;
            }
            const newMap = {};
            (payload.data.students || []).forEach((student) => {
                newMap[student.id] = { status: 'ABSENT' };
            });
            (payload.data.records || []).forEach((record) => {
                if (newMap[record.studentId]) {
                    newMap[record.studentId] = { id: record.id, status: record.status };
                }
            });
            setRecordMap(newMap);
            setSheetLocked(Boolean(payload.data.locked));
            setSheetLoaded(true);
            setStatusMessage('Attendance sheet loaded successfully.');
        }
        catch (error) {
            setFetchError('Unable to load attendance sheet.');
        }
        finally {
            setSheetLoading(false);
        }
    }
    function updateStudentStatus(studentId, status) {
        setRecordMap((current) => ({
            ...current,
            [studentId]: {
                ...current[studentId],
                status,
            },
        }));
    }
    async function saveAttendance() {
        if (!selectedSessionId || !selectedDate) {
            setStatusMessage('Please choose a session and a date.');
            return;
        }
        if (sheetLocked) {
            setStatusMessage('This attendance sheet is locked and cannot be changed.');
            return;
        }
        setSaving(true);
        setStatusMessage('');
        setFetchError('');
        try {
            const payload = {
                sessionId: selectedSessionId,
                date: selectedDate,
                records: students.map((student) => ({
                    studentId: student.id,
                    status: recordMap[student.id]?.status ?? 'ABSENT',
                })),
            };
            const response = await fetch(`/api/attendance/manual/${selectedCourseId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const result = await response.json();
            if (!response.ok) {
                setStatusMessage(result.error || 'Unable to save attendance.');
                return;
            }
            setStatusMessage('Attendance saved successfully.');
            setSheetLocked(Boolean(result.data?.locked));
            setSheetLoaded(true);
        }
        catch (error) {
            setStatusMessage('Unable to save attendance.');
        }
        finally {
            setSaving(false);
        }
    }
    async function toggleAttendanceLock() {
        if (!selectedSessionId || !selectedDate) {
            setStatusMessage('Please choose a session and a date.');
            return;
        }
        setSheetLoading(true);
        setStatusMessage('');
        setFetchError('');
        try {
            const response = await fetch(`/api/attendance/manual/${selectedCourseId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: selectedSessionId,
                    date: selectedDate,
                    locked: !sheetLocked,
                }),
            });
            const result = await response.json();
            if (!response.ok) {
                setStatusMessage(result.error || 'Unable to update lock status.');
                return;
            }
            setSheetLocked(Boolean(result.data?.locked));
            setStatusMessage(result.message || 'Attendance lock status updated.');
        }
        catch (error) {
            setStatusMessage('Unable to update lock status.');
        }
        finally {
            setSheetLoading(false);
        }
    }
    async function exportAttendanceCSV() {
        setStatusMessage('');
        setFetchError('');
        try {
            const response = await fetch(`/api/attendance/export/${selectedCourseId}`);
            if (!response.ok) {
                setStatusMessage('Unable to export attendance.');
                return;
            }
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `attendance-${selectedCourseId}-${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            setStatusMessage('Attendance exported successfully.');
        }
        catch (error) {
            setStatusMessage('Unable to export attendance.');
        }
    }
    return (<div className="space-y-6">
      <div className="rounded-3xl border bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1">
            <p className="text-sm text-slate-500">Course</p>
            <p className="text-lg font-semibold text-slate-900">{courseLabel}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-slate-500">Sessions available</p>
            <p className="text-lg font-semibold text-slate-900">{sessions.length}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-slate-500">Enrolled students</p>
            <p className="text-lg font-semibold text-slate-900">{students.length}</p>
          </div>
        </div>
      </div>

      {courses?.length ? (<div className="rounded-3xl border bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label_1.Label htmlFor="courseSelect">Select course</label_1.Label>
              <select id="courseSelect" value={selectedCourseId} onChange={(event) => setSelectedCourseId(event.target.value)} className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                {courses.map((course) => (<option key={course.id} value={course.id}>{course.name}</option>))}
              </select>
            </div>
            <div>
              <label_1.Label htmlFor="sessionSelect">Select session</label_1.Label>
              <select id="sessionSelect" value={selectedSessionId} onChange={(event) => setSelectedSessionId(event.target.value)} className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                {sessions.map((session) => (<option key={session.id} value={session.id}>
                    {session.title} — {new Date(session.date).toLocaleDateString()}
                  </option>))}
              </select>
            </div>
          </div>
        </div>) : null}

      <div className="rounded-3xl border bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr] items-end">
          <div>
            <label_1.Label htmlFor="attendanceDate">Attendance date</label_1.Label>
            <input_1.Input id="attendanceDate" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="mt-2 w-full"/>
          </div>
          <div className="flex items-end justify-end gap-3">
            <button_1.Button onClick={loadAttendanceSheet} disabled={loading || sheetLoading || !selectedSessionId}>
              {sheetLoading ? 'Loading…' : 'Open attendance sheet'}
            </button_1.Button>
          </div>
        </div>
      </div>

      {fetchError ? (<div className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{fetchError}</div>) : null}

      {sheetLoaded ? (<div className="space-y-6">
          <div className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Attendance sheet</h2>
                <p className="text-sm text-slate-600">Mark attendance for the selected session and date.</p>
              </div>
              <div className="flex items-center gap-3">
                <button_1.Button variant={sheetLocked ? 'destructive' : 'secondary'} onClick={toggleAttendanceLock} disabled={saving || sheetLoading}>
                  {sheetLocked ? 'Unlock sheet' : 'Lock sheet'}
                </button_1.Button>
              </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-700">
                {sheetLocked ? 'Locked' : 'Editable'}
              </div>
              <div className="inline-flex items-center gap-2">
                <lucide_react_1.Calendar className="h-4 w-4"/>
                <span>{new Date(selectedDate).toLocaleDateString()}</span>
              </div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Students</p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">{totals.studentCount}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Present</p>
                <p className="mt-2 text-3xl font-semibold text-emerald-700">{totals.present}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Late</p>
                <p className="mt-2 text-3xl font-semibold text-amber-700">{totals.late}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-3xl border bg-white p-6 shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Set status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {students.map((student) => {
                const record = recordMap[student.id] ?? { status: 'ABSENT' };
                return (<tr key={student.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">{student.name}</td>
                      <td className="px-4 py-3 text-slate-600">{student.email}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${statusStyles[record.status]}`}>
                          {statusLabels[record.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {['PRESENT', 'ABSENT', 'LATE'].map((option) => (<button_1.Button key={option} size="sm" className={statusButtonStyles[option]} disabled={saving || record.status === option} onClick={() => updateStudentStatus(student.id, option)}>
                              {statusLabels[option]}
                            </button_1.Button>))}
                        </div>
                      </td>
                    </tr>);
            })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-slate-600">Use the buttons on each row to set attendance status for every enrolled student.</div>
            <div className="flex items-center gap-3">
              <button_1.Button variant="outline" onClick={loadAttendanceSheet} disabled={saving || sheetLoading}>
                <lucide_react_1.RefreshCcw className="mr-2 h-4 w-4"/> Reload sheet
              </button_1.Button>
              <button_1.Button variant="outline" onClick={exportAttendanceCSV} disabled={saving}>
                <lucide_react_1.Download className="mr-2 h-4 w-4"/> Export CSV
              </button_1.Button>
              <button_1.Button onClick={saveAttendance} disabled={saving}>
                {saving ? 'Saving…' : 'Save attendance'}
              </button_1.Button>
            </div>
          </div>

          {statusMessage ? (<div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{statusMessage}</div>) : null}
        </div>) : (<div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500 text-center">
          Select a session and date, then open the attendance sheet to begin marking student attendance.
        </div>)}
    </div>);
}
