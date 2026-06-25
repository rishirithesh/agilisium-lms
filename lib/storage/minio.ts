import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { getEnvFallback, getRequiredEnv } from '@/lib/env';
import { Readable } from 'stream';
import http from 'http';
import { NodeHttpHandler } from '@smithy/node-http-handler';

// Disable keepAlive and set up explicit HTTP/1.1 agent for local MinIO
const httpAgent = new http.Agent({
  keepAlive: false,
  family: 4, // Force IPv4
});

// Ensure local MinIO endpoints bypass system HTTP proxies (e.g., Ztunnel)
try {
  const existingNoProxy = process.env.NO_PROXY || process.env.no_proxy || '';
  const entries = new Set(existingNoProxy.split(',').map(s => s.trim()).filter(Boolean));
  entries.add('127.0.0.1');
  entries.add('localhost');
  entries.add('*.local');
  process.env.NO_PROXY = process.env.no_proxy = Array.from(entries).join(',');
} catch (e) {
  // ignore
}

const endpoint = getEnvFallback('STORAGE_ENDPOINT', ['MINIO_ENDPOINT', 'R2_ENDPOINT']);
const accessKeyId = getEnvFallback('STORAGE_ACCESS_KEY', ['MINIO_ACCESS_KEY', 'R2_ACCESS_KEY']);
const secretAccessKey = getEnvFallback('STORAGE_SECRET_KEY', ['MINIO_SECRET_KEY', 'R2_SECRET_KEY']);
const region = process.env.STORAGE_REGION || process.env.MINIO_REGION || 'us-east-1';
const bucketName = process.env.STORAGE_BUCKET || process.env.MINIO_BUCKET || process.env.R2_BUCKET || 'lms-assets';
const storageType = process.env.STORAGE_TYPE?.toLowerCase();
const publicUrlBase = (process.env.STORAGE_PUBLIC_URL || process.env.MINIO_PUBLIC_URL || endpoint).replace(/\/+$|/, '');

getRequiredEnv('STORAGE_TYPE');

if (storageType !== 'minio' && storageType !== 'r2') {
  throw new Error('Invalid STORAGE_TYPE. Set STORAGE_TYPE=minio or STORAGE_TYPE=r2.');
}

const s3Client = new S3Client({
  endpoint,
  region,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
  forcePathStyle: storageType === 'minio',
  requestHandler: new NodeHttpHandler({
    httpAgent,
    connectionTimeout: 5000,
  }),
});

const signingClient = publicUrlBase !== endpoint
  ? new S3Client({
      endpoint: publicUrlBase,
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      forcePathStyle: storageType === 'minio',
      requestHandler: new NodeHttpHandler({
        httpAgent,
        connectionTimeout: 5000,
      }),
    })
  : s3Client;

function streamToBuffer(stream: Readable | Uint8Array): Promise<Buffer> {
  if (stream instanceof Uint8Array) {
    return Promise.resolve(Buffer.from(stream));
  }

  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    (stream as Readable)
      .on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
      .on('end', () => resolve(Buffer.concat(chunks)))
      .on('error', reject);
  });
}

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

export async function downloadFile(key: string): Promise<Buffer> {
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  });

  const response = await s3Client.send(command);

  if (!response.Body) {
    throw new Error(`No body returned from storage for key: ${key}`);
  }

  return streamToBuffer(response.Body as Readable | Uint8Array);
}

export async function deleteFile(key: string): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key,
  });
  await s3Client.send(command);
}

export async function generatePresignedUrl(key: string, expiresInSeconds = 3600): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  });
  return await getSignedUrl(signingClient, command, { expiresIn: expiresInSeconds });
}

export function getPublicUrl(key: string): string {
  return `${publicUrlBase}/${bucketName}/${encodeURIComponent(key)}`;
}

export async function getDownloadUrl(key: string, expiresInSeconds = 3600): Promise<string> {
  return generatePresignedUrl(key, expiresInSeconds);
}
