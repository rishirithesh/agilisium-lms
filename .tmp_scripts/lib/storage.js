"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFile = uploadFile;
exports.getDownloadUrl = getDownloadUrl;
exports.deleteFile = deleteFile;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const env_1 = require("@/lib/env");
const endpoint = (0, env_1.getEnvFallback)('STORAGE_ENDPOINT', ['MINIO_ENDPOINT', 'R2_ENDPOINT']);
const accessKeyId = (0, env_1.getEnvFallback)('STORAGE_ACCESS_KEY', ['MINIO_ACCESS_KEY', 'R2_ACCESS_KEY']);
const secretAccessKey = (0, env_1.getEnvFallback)('STORAGE_SECRET_KEY', ['MINIO_SECRET_KEY', 'R2_SECRET_KEY']);
const region = process.env.STORAGE_REGION || process.env.MINIO_REGION || 'us-east-1';
const bucketName = process.env.STORAGE_BUCKET || process.env.MINIO_BUCKET || process.env.R2_BUCKET || 'lms-assets';
(0, env_1.getRequiredEnv)('STORAGE_TYPE');
const storageType = process.env.STORAGE_TYPE?.toLowerCase() || 'minio';
const s3Client = new client_s3_1.S3Client({
    endpoint,
    region,
    credentials: {
        accessKeyId,
        secretAccessKey,
    },
    forcePathStyle: storageType !== 'r2',
});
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
async function getDownloadUrl(key, expiresInSeconds = 3600) {
    const command = new client_s3_1.GetObjectCommand({
        Bucket: bucketName,
        Key: key,
    });
    return await (0, s3_request_presigner_1.getSignedUrl)(s3Client, command, { expiresIn: expiresInSeconds });
}
async function deleteFile(key) {
    const command = new client_s3_1.DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
    });
    await s3Client.send(command);
}
