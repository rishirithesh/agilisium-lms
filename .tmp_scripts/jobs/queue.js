"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileWorker = exports.fileProcessingQueue = void 0;
const bullmq_1 = require("bullmq");
const connection = {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: Number(process.env.REDIS_PORT || 6379),
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
    tls: process.env.REDIS_TLS ? {} : undefined,
};
// Initialize the queue
exports.fileProcessingQueue = new bullmq_1.Queue("fileProcessing", { connection });
// Example Worker to handle background tasks
exports.fileWorker = new bullmq_1.Worker("fileProcessing", async (job) => {
    console.log(`Processing job ${job.id} for file: ${job.data.fileName}`);
    // Your processing logic here (e.g., virus scanning, image resizing)
    return { success: true };
}, { connection });
