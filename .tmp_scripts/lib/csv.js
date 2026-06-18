"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAttendanceCSV = parseAttendanceCSV;
exports.validateAttendanceRecords = validateAttendanceRecords;
exports.formatAttendancePercentage = formatAttendancePercentage;
exports.isWithinAttendanceDeadline = isWithinAttendanceDeadline;
const sync_1 = require("csv-parse/sync");
function normalizeAttendanceStatus(value, presentValue) {
    const status = value?.trim().toLowerCase();
    if (status === 'present' || status === 'p' || status === 'yes' || status === 'true' || status === '1')
        return 'PRESENT';
    if (status === 'late' || status === 'l')
        return 'LATE';
    if (status === 'absent' || status === 'a' || status === 'no' || status === 'false' || status === '0')
        return 'ABSENT';
    const present = presentValue?.trim().toLowerCase();
    if (present === 'true' || present === '1' || present === 'yes')
        return 'PRESENT';
    return 'ABSENT';
}
async function parseAttendanceCSV(csvData) {
    try {
        const records = (0, sync_1.parse)(csvData, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
        });
        return records.map((record) => {
            const email = record.email?.trim().toLowerCase() || '';
            const status = normalizeAttendanceStatus(record.status, record.present);
            return {
                email,
                status,
                isPresent: status === 'PRESENT',
            };
        });
    }
    catch (error) {
        throw new Error(`Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
function validateAttendanceRecords(records) {
    const errors = [];
    records.forEach((record, index) => {
        if (!record.email) {
            errors.push(`Row ${index + 1}: Email is required`);
        }
        else if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(record.email)) {
            errors.push(`Row ${index + 1}: Invalid email format`);
        }
    });
    return errors;
}
function formatAttendancePercentage(presentCount, totalCount) {
    if (totalCount === 0)
        return 0;
    return Math.round((presentCount / totalCount) * 100);
}
function isWithinAttendanceDeadline(sessionDate, daysAllowed = 7) {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - sessionDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= daysAllowed;
}
