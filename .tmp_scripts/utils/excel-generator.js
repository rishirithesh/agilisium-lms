"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAttendanceExcelReport = generateAttendanceExcelReport;
/**
 * Comma Separated Matrix spreadsheet serialization runtime engine
 * Outputs structured corporate telemetry arrays into flat standard files
 */
function generateAttendanceExcelReport(records) {
    let headerRow = 'Employee Name,Corporate Email,Session Lesson Block,Status Marker,Timeline Sync Log\n';
    const outputBodyLines = records.map(r => `"${r.employeeName.replace(/"/g, '""')}",` +
        `"${r.email}",` +
        `"${r.sessionTitle.replace(/"/g, '""')}",` +
        `"${r.attended ? 'PRESENT' : 'ABSENT'}",` +
        `"${r.date.toISOString()}"`).join('\n');
    return headerRow + outputBodyLines;
}
