'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Calendar, CheckCircle2, Clock, XCircle } from 'lucide-react';

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';

type AttendanceRecord = {
  id: string;
  student: {
    name: string;
    email: string;
  };
  status: AttendanceStatus;
};

type SessionAttendance = {
  id: string;
  session: {
    title: string;
    date: string;
  };
  records: AttendanceRecord[];
};

type AttendanceCalendar = {
  id: string;
  date: string;
  attendance: SessionAttendance[];
};

interface CourseOption {
  id: string;
  name: string;
}

interface Props {
  courseId: string;
  courses?: CourseOption[];
}

const statusLabels: Record<AttendanceStatus, string> = {
  PRESENT: 'Present',
  ABSENT: 'Absent',
  LATE: 'Late',
};

const statusStyles: Record<AttendanceStatus, string> = {
  PRESENT: 'bg-emerald-100 text-emerald-800',
  ABSENT: 'bg-rose-100 text-rose-800',
  LATE: 'bg-amber-100 text-amber-800',
};

export default function AttendanceManager({ courseId, courses }: Props) {
  const [selectedCourseId, setSelectedCourseId] = useState(courseId);
  const [calendars, setCalendars] = useState<AttendanceCalendar[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [updatingRecordId, setUpdatingRecordId] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState('');

  const selectedCalendar = useMemo(
    () => calendars.find((cal) => cal.id === selectedCalendarId) ?? calendars[0],
    [calendars, selectedCalendarId],
  );

  const summary = useMemo(() => {
    const totals = { present: 0, absent: 0, late: 0, records: 0, sessions: 0 };
    calendars.forEach((calendar) => {
      calendar.attendance.forEach((session) => {
        totals.sessions += 1;
        session.records.forEach((record) => {
          totals.records += 1;
          if (record.status === 'PRESENT') totals.present += 1;
          if (record.status === 'ABSENT') totals.absent += 1;
          if (record.status === 'LATE') totals.late += 1;
        });
      });
    });
    return totals;
  }, [calendars]);

  const attendanceRate = summary.records ? Math.round((summary.present / summary.records) * 100) : 0;

  useEffect(() => {
    setSelectedCourseId(courseId);
  }, [courseId]);

  useEffect(() => {
    if (!selectedCourseId) {
      setCalendars([]);
      return;
    }

    const fetchAttendance = async () => {
      setLoading(true);
      setFetchError('');
      setStatusMessage('');

      try {
        const res = await fetch(`/api/attendance/${selectedCourseId}`);
        const payload = await res.json();

        if (!res.ok) {
          setFetchError(payload.error || 'Unable to load attendance data.');
          setCalendars([]);
          return;
        }

        setCalendars(payload.data);
        setSelectedCalendarId(payload.data[0]?.id ?? '');
      } catch (error) {
        setFetchError('Unable to load attendance data.');
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [selectedCourseId]);

  async function updateRecordStatus(recordId: string, status: AttendanceStatus) {
    setStatusMessage('');
    setUpdatingRecordId(recordId);

    try {
      const response = await fetch(`/api/attendance/record/${recordId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatusMessage(result.error || 'Unable to update attendance status.');
        return;
      }

      setCalendars((current) =>
        current.map((calendar) => ({
          ...calendar,
          attendance: calendar.attendance.map((session) => ({
            ...session,
            records: session.records.map((record) =>
              record.id === recordId
                ? { ...record, status }
                : record,
            ),
          })),
        })),
      );
      setStatusMessage('Attendance status updated successfully.');
    } catch (error) {
      setStatusMessage('Unable to update attendance status.');
    } finally {
      setUpdatingRecordId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Attendance Compliance</h2>
            <p className="text-sm text-slate-600">View session attendance windows, track completion rates, and adjust individual student status records.</p>
          </div>
          {courses?.length ? (
            <div className="w-full sm:w-72">
              <Label htmlFor="courseSelect">Selected course</Label>
              <select
                id="courseSelect"
                value={selectedCourseId}
                onChange={(event) => setSelectedCourseId(event.target.value)}
                className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Attendance windows</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{calendars.length}</p>
        </div>
        <div className="rounded-3xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Recorded learners</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{summary.records}</p>
        </div>
        <div className="rounded-3xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Average presence</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{attendanceRate}%</p>
        </div>
      </div>

      {fetchError ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{fetchError}</div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-3xl border bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Attendance history</h3>
              <p className="text-sm text-slate-500">Select a recorded session date to review student submissions.</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setSelectedCourseId(selectedCourseId)} disabled={loading}>
              Refresh
            </Button>
          </div>

          <div className="mt-6 space-y-3">
            {calendars.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500 text-center">
                No attendance data available for this course yet.
              </div>
            ) : (
              calendars.map((calendar) => {
                const calendarRecords = calendar.attendance.reduce((acc, session) => acc + session.records.length, 0);
                const presentCount = calendar.attendance.reduce((acc, session) => acc + session.records.filter((record) => record.status === 'PRESENT').length, 0);
                return (
                  <button
                    key={calendar.id}
                    type="button"
                    onClick={() => setSelectedCalendarId(calendar.id)}
                    className={`w-full rounded-3xl border p-4 text-left transition ${selectedCalendar?.id === calendar.id ? 'border-slate-300 bg-slate-100' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-slate-900">{new Date(calendar.date).toLocaleDateString()}</span>
                      <Badge className="uppercase tracking-[0.18em]">{calendar.attendance.length} session{calendar.attendance.length === 1 ? '' : 's'}</Badge>
                    </div>
                    <div className="mt-2 text-sm text-slate-600">
                      {calendarRecords} record{calendarRecords === 1 ? '' : 's'} · {presentCount} present
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="rounded-3xl border bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Selected session review</h3>
              <p className="text-sm text-slate-500">Adjust individual attendance status and keep rollout compliance aligned.</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="h-4 w-4" />
              <span>{selectedCalendar ? new Date(selectedCalendar.date).toLocaleDateString() : 'No date selected'}</span>
            </div>
          </div>

          {selectedCalendar ? (
            <div className="mt-6 space-y-6">
              {selectedCalendar.attendance.map((sessionAttendance) => (
                <div key={sessionAttendance.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{sessionAttendance.session.title}</p>
                      <p className="text-sm text-slate-600">{new Date(sessionAttendance.session.date).toLocaleString()}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span>{sessionAttendance.records.length} student{sessionAttendance.records.length === 1 ? '' : 's'}</span>
                      <span className="rounded-full border border-slate-200 bg-white px-2 py-1">{sessionAttendance.records.filter((record) => record.status === 'PRESENT').length} Present</span>
                      <span className="rounded-full border border-slate-200 bg-white px-2 py-1">{sessionAttendance.records.filter((record) => record.status === 'LATE').length} Late</span>
                    </div>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                      <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Learner</th>
                          <th className="px-4 py-3">Email</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {sessionAttendance.records.map((record) => (
                          <tr key={record.id}>
                            <td className="px-4 py-3 font-medium text-slate-900">{record.student.name}</td>
                            <td className="px-4 py-3 text-slate-600">{record.student.email}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[record.status]}`}>
                                {statusLabels[record.status]}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-2">
                                {(['PRESENT', 'ABSENT', 'LATE'] as AttendanceStatus[]).map((option) => (
                                  <Button
                                    key={option}
                                    size="sm"
                                    variant={record.status === option ? 'secondary' : 'outline'}
                                    disabled={updatingRecordId === record.id}
                                    onClick={() => updateRecordStatus(record.id, option)}
                                  >
                                    {statusLabels[option]}
                                  </Button>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500 text-center">
              Choose an attendance date on the left to inspect session details.
            </div>
          )}
        </section>
      </div>

      {statusMessage ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{statusMessage}</div>
      ) : null}
    </div>
  );
}
