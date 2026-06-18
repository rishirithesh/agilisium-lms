import { parse } from 'csv-parse/sync';
import { z } from 'zod';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';

export interface AttendanceRecord {
  email: string;
  isPresent: boolean;
  status: AttendanceStatus;
}

function normalizeAttendanceStatus(value: string | undefined, presentValue: string | undefined): AttendanceStatus {
  const status = value?.trim().toLowerCase();
  if (status === 'present' || status === 'p' || status === 'yes' || status === 'true' || status === '1') return 'PRESENT';
  if (status === 'late' || status === 'l') return 'LATE';
  if (status === 'absent' || status === 'a' || status === 'no' || status === 'false' || status === '0') return 'ABSENT';

  const present = presentValue?.trim().toLowerCase();
  if (present === 'true' || present === '1' || present === 'yes') return 'PRESENT';
  return 'ABSENT';
}

export async function parseAttendanceCSV(csvData: string): Promise<AttendanceRecord[]> {
  try {
    const records = parse(csvData, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    return records.map((record: any) => {
      const email = record.email?.trim().toLowerCase() || '';
      const status = normalizeAttendanceStatus(record.status, record.present);
      return {
        email,
        status,
        isPresent: status === 'PRESENT',
      };
    });
  } catch (error) {
    throw new Error(`Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function validateAttendanceRecords(records: AttendanceRecord[]): string[] {
  const errors: string[] = [];

  records.forEach((record, index) => {
    if (!record.email) {
      errors.push(`Row ${index + 1}: Email is required`);
    } else if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(record.email)) {
      errors.push(`Row ${index + 1}: Invalid email format`);
    }
  });

  return errors;
}

export function formatAttendancePercentage(presentCount: number, totalCount: number): number {
  if (totalCount === 0) return 0;
  return Math.round((presentCount / totalCount) * 100);
}

export function isWithinAttendanceDeadline(sessionDate: Date, daysAllowed: number = 7): boolean {
  const now = new Date();
  // Only allow editing for sessions that have already occurred and within the allowed window
  if (sessionDate.getTime() > now.getTime()) return false;
  const diffTime = now.getTime() - sessionDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= daysAllowed;
}
