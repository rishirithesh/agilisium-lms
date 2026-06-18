import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { getEnvFallback, getRequiredEnv } from '@/lib/env';

const endpoint = getEnvFallback('STORAGE_ENDPOINT', ['MINIO_ENDPOINT', 'R2_ENDPOINT']);
const accessKeyId = getEnvFallback('STORAGE_ACCESS_KEY', ['MINIO_ACCESS_KEY', 'R2_ACCESS_KEY']);
const secretAccessKey = getEnvFallback('STORAGE_SECRET_KEY', ['MINIO_SECRET_KEY', 'R2_SECRET_KEY']);
const region = process.env.STORAGE_REGION || process.env.MINIO_REGION || 'us-east-1';
const bucketName = process.env.STORAGE_BUCKET || process.env.MINIO_BUCKET || process.env.R2_BUCKET || 'lms-assets';

getRequiredEnv('STORAGE_TYPE');

const storageType = process.env.STORAGE_TYPE?.toLowerCase() || 'minio';
const s3Client = new S3Client({
  endpoint,
  region,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
  forcePathStyle: storageType !== 'r2',
});

export async function uploadFile(key: string, body: Buffer, contentType: string): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: body,
    ContentType: contentType,
  });
  await s3Client.send(command);
  return key;
}

export async function getDownloadUrl(key: string, expiresInSeconds = 3600): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  });
  return await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
}

export async function deleteFile(key: string): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key,
  });
  await s3Client.send(command);
}