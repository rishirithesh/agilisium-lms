"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submissionSchema = exports.assessmentSchema = void 0;
const zod_1 = require("zod");
exports.assessmentSchema = zod_1.z.object({
    courseId: zod_1.z.string().uuid(),
    passPercentage: zod_1.z.number().int().min(1).max(100),
    questions: zod_1.z.array(zod_1.z.object({
        questionText: zod_1.z.string().min(5, 'Question text must be specific.'),
        options: zod_1.z.array(zod_1.z.string().min(1, 'Option string cannot be empty.')).min(2, 'Provide at least 2 choices.'),
        correctAnswerIndex: zod_1.z.number().int().nonnegative(),
    })).min(1, 'Assessment requires at least one question vector.'),
});
exports.submissionSchema = zod_1.z.object({
    assessmentId: zod_1.z.string().uuid(),
    answers: zod_1.z.array(zod_1.z.number().int().nonnegative()),
});
