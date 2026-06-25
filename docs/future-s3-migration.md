# Future S3 Migration Notes

This document collects steps and required configuration for a future migration from MinIO to AWS S3. It is intentionally informational only — the running application should never rely on AWS S3 unless `STORAGE_TYPE` is explicitly set to `s3` in production deployments.

## High-level steps

1. Prepare AWS S3 bucket(s) and IAM
   - Create S3 buckets (one per environment or per tenant as needed).
   - Create an IAM user with programmatic access and `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` on the bucket(s).
   - Store credentials in a secure secret manager (do NOT hardcode in .env in production).

2. Update environment
   - `STORAGE_TYPE=s3`
   - `STORAGE_ENDPOINT=https://s3.<region>.amazonaws.com` (optional)
   - `STORAGE_ACCESS_KEY` and `STORAGE_SECRET_KEY`
   - `STORAGE_BUCKET` (production bucket name)
   - `STORAGE_REGION` (e.g., `ap-southeast-1`)

3. Validate runtime
   - Ensure `lib/storage.ts` selects `s3` when `STORAGE_TYPE=s3`.
   - Confirm `forcePathStyle` is not set for AWS S3.

4. Data migration
   - Migrate objects from MinIO to S3 using `aws s3 sync` or a migration script.
   - Preserve object keys and metadata to avoid broken URLs.

5. Testing
   - Upload and download tests in staging.
   - Validate signed URLs and playback behavior.

6. Rollout
   - Switch `STORAGE_TYPE` in staging, validate, then in production.

## Required env variables (runtime)

- STORAGE_TYPE
- STORAGE_ENDPOINT (optional for AWS)
- STORAGE_ACCESS_KEY
- STORAGE_SECRET_KEY
- STORAGE_BUCKET
- STORAGE_REGION
- STORAGE_PUBLIC_URL (optional)

## IAM notes

- Use least privilege — only allow required S3 actions on target bucket(s).
- Prefer short-lived credentials (STS) or roles when running on AWS-hosted infrastructure.

## Bucket naming

- Use environment prefixes (e.g., `lms-assets-dev`, `lms-assets-staging`, `lms-assets-prod`).
- Avoid dots in bucket names if you expect to use HTTPS signed URLs without special TLS handling.

## Additional notes

- CDN: consider fronting S3 with a CDN (CloudFront) for production streaming.
- Multipart uploads: the existing upload flow uses PutObject; for large files consider multipart uploads with proper retry and abort logic.

(End of document)
