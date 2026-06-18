"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFile = uploadFile;
exports.downloadFile = downloadFile;
exports.deleteFile = deleteFile;
exports.generatePresignedUrl = generatePresignedUrl;
exports.getPublicUrl = getPublicUrl;
exports.getDownloadUrl = getDownloadUrl;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const env_1 = require("@/lib/env");
const endpoint = (0, env_1.getEnvFallback)('STORAGE_ENDPOINT', ['MINIO_ENDPOINT', 'R2_ENDPOINT']);
const accessKeyId = (0, env_1.getEnvFallback)('STORAGE_ACCESS_KEY', ['MINIO_ACCESS_KEY', 'R2_ACCESS_KEY']);
const secretAccessKey = (0, env_1.getEnvFallback)('STORAGE_SECRET_KEY', ['MINIO_SECRET_KEY', 'R2_SECRET_KEY']);
const region = process.env.STORAGE_REGION || process.env.MINIO_REGION || 'us-east-1';
const bucketName = process.env.STORAGE_BUCKET || process.env.MINIO_BUCKET || process.env.R2_BUCKET || 'lms-assets';
const storageType = process.env.STORAGE_TYPE?.toLowerCase();
const publicUrlBase = (process.env.STORAGE_PUBLIC_URL || endpoint).replace(/\/+$|/, '');
(0, env_1.getRequiredEnv)('STORAGE_TYPE');
if (storageType !== 'minio' && storageType !== 'r2') {
    throw new Error('Invalid STORAGE_TYPE. Set STORAGE_TYPE=minio or STORAGE_TYPE=r2.');
}
const s3Client = new client_s3_1.S3Client({
    endpoint,
    region,
    credentials: {
        accessKeyId,
        secretAccessKey,
    },
    forcePathStyle: storageType === 'minio',
});
function streamToBuffer(stream) {
    if (stream instanceof Uint8Array) {
        return Promise.resolve(Buffer.from(stream));
    }
    return new Promise((resolve, reject) => {
        const chunks = [];
        stream
            .on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
            .on('end', () => resolve(Buffer.concat(chunks)))
            .on('error', reject);
    });
}
async function uploadFile(key, body, contentType) {
    const command = new client_s3_1.PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: body,
        ContentType: contentType,
    });
    await s3Client.send(command);
    return key;
}
async function downloadFile(key) {
    const command = new client_s3_1.GetObjectCommand({
        Bucket: bucketName,
        Key: key,
    });
    const response = await s3Client.send(command);
    if (!response.Body) {
        throw new Error(`No body returned from storage for key: ${key}`);
    }
    return streamToBuffer(response.Body);
}
async function deleteFile(key) {
    const command = new client_s3_1.DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
    });
    await s3Client.send(command);
}
async function generatePresignedUrl(key, expiresInSeconds = 3600) {
    const command = new client_s3_1.GetObjectCommand({
        Bucket: bucketName,
        Key: key,
    });
    return await (0, s3_request_presigner_1.getSignedUrl)(s3Client, command, { expiresIn: expiresInSeconds });
}
function getPublicUrl(key) {
    return `${publicUrlBase}/${bucketName}/${encodeURIComponent(key)}`;
}
async function getDownloadUrl(key, expiresInSeconds = 3600) {
    return generatePresignedUrl(key, expiresInSeconds);
}
