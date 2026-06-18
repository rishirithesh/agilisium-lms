"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sessionSchema = exports.courseSchema = void 0;
const zod_1 = require("zod");
exports.courseSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Course name must be at least 2 characters.'),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters.'),
    thumbnailUrl: zod_1.z.string().url('Provide a valid thumbnail image URL.'),
    startDate: zod_1.z.string().min(1, 'Start date is required.'),
    endDate: zod_1.z.string().min(1, 'End date is required.'),
    passwordCode: zod_1.z.string().min(4, 'Password code must be at least 4 characters.'),
});
exports.sessionSchema = zod_1.z.object({
    courseId: zod_1.z.string().uuid('Course ID must be a valid UUID.'),
    hostId: zod_1.z.string().uuid('Host ID must be a valid UUID.'),
    title: zod_1.z.string().min(2, 'Session title is required.'),
    description: zod_1.z.string().min(5, 'Session description is required.'),
    date: zod_1.z.string().min(1, 'Session date is required.'),
});
