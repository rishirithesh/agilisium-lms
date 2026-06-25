// Minimal storage facade: delegate to the MinIO-specific implementation.
// This file intentionally re-exports the MinIO implementation to ensure
// the runtime uses Docker MinIO only (no active S3 runtime paths).
import * as minioImpl from '@/lib/storage/minio';

export const uploadFile = minioImpl.uploadFile;
export const getDownloadUrl = minioImpl.getDownloadUrl;
export const deleteFile = minioImpl.deleteFile;
export const downloadFile = (minioImpl as any).downloadFile;
export const generatePresignedUrl = (minioImpl as any).generatePresignedUrl;
export const getPublicUrl = (minioImpl as any).getPublicUrl;

// Note: Keep `lib/storage/minio.ts` as the single source-of-truth for
// storage operations. This file exists so imports across the app can
// continue referencing `@/lib/storage` while ensuring MinIO-only runtime.