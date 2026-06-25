# Agilisium LMS Migration Guide

## 1. Overview

The Agilisium LMS is implemented with:

- Next.js 15 App Router and TypeScript
- PostgreSQL with Prisma ORM
- S3-compatible object storage using AWS SDK v3
- Upstash Redis for runtime state
- BullMQ for queue workers
- SMTP email with Nodemailer
- NextAuth credentials authentication

This guide updates the existing migration draft into a structured production readiness plan.

## 2. Infrastructure Dependencies

### Required services

- Managed PostgreSQL instance
- Managed object storage (AWS S3 or Cloudflare R2)
- Redis for BullMQ workers and runtime caching
- SMTP mailbox (Microsoft 365 Outlook recommended)
- Production domain and TLS certificate
- Secrets manager for environment variables

### Key environment variables

Required:

- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `STORAGE_TYPE`
- `STORAGE_ENDPOINT`
- `STORAGE_ACCESS_KEY`
- `STORAGE_SECRET_KEY`
- `STORAGE_BUCKET`
- `STORAGE_REGION`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Optional / queue-specific:

- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_USERNAME`
- `REDIS_PASSWORD`
- `REDIS_TLS`
- `NEXT_PUBLIC_API_URL`
- `VIDEO_EXPIRY_DAYS`
- `ASSIGNMENT_EXPIRY_HOURS`
- `ASSESSMENT_EXPIRY_HOURS`
- `MIN_ATTENDANCE_PERCENT`
- `MIN_VIDEO_COMPLETION_PERCENT`

## 3. Storage Migration

### 3.1 Current storage implementation

`lib/storage.ts` initializes an S3 client with:

- `STORAGE_ENDPOINT` fallback to `MINIO_ENDPOINT` / `R2_ENDPOINT`
- `STORAGE_ACCESS_KEY` fallback to `MINIO_ACCESS_KEY` / `R2_ACCESS_KEY`
- `STORAGE_SECRET_KEY` fallback to `MINIO_SECRET_KEY` / `R2_SECRET_KEY`
- `STORAGE_BUCKET` fallback to `MINIO_BUCKET` / `R2_BUCKET`
- `STORAGE_REGION` fallback to `MINIO_REGION`
- `STORAGE_TYPE` to control `forcePathStyle`

This supports:

- MinIO local dev via `STORAGE_TYPE=minio`
- AWS S3 via `STORAGE_TYPE=s3` or `STORAGE_TYPE=minio`
- Cloudflare R2 via `STORAGE_TYPE=r2`

### 3.2 Option A: AWS S3

#### Bucket setup

1. Create a bucket (e.g. `agilisium-lms-assets`).
2. Disable public bucket access.
3. Enable encryption and versioning.
4. Set lifecycle rules if needed.

#### IAM policy

Grant the application these permissions:

- `s3:PutObject`
- `s3:GetObject`
- `s3:DeleteObject`
- `s3:ListBucket`

Example policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::agilisium-lms-assets",
        "arn:aws:s3:::agilisium-lms-assets/*"
      ]
    }
  ]
}
```

#### Production env variables

```env
STORAGE_TYPE="minio"
STORAGE_ENDPOINT="https://s3.us-east-1.amazonaws.com"
STORAGE_ACCESS_KEY="<AWS_ACCESS_KEY_ID>"
STORAGE_SECRET_KEY="<AWS_SECRET_ACCESS_KEY>"
STORAGE_BUCKET="agilisium-lms-assets"
STORAGE_REGION="us-east-1"
```

> Use `STORAGE_TYPE=minio` for AWS because the application uses `forcePathStyle` for non-R2 storage.

### 3.3 Option B: Cloudflare R2

#### Bucket setup

1. Create an R2 bucket.
2. Enable encryption at rest.
3. Record endpoint and access keys.

#### Production env variables

```env
STORAGE_TYPE="r2"
STORAGE_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
STORAGE_ACCESS_KEY="<R2_ACCESS_KEY_ID>"
STORAGE_SECRET_KEY="<R2_SECRET_ACCESS_KEY>"
STORAGE_BUCKET="agilisium-lms-assets"
STORAGE_REGION="auto"
```

### 3.4 Storage validation

Validate that:

- `uploadFile()` completes successfully.
- `getDownloadUrl()` returns a working presigned URL.
- The application can upload and fetch assignment, video, and certificate assets.

### 3.5 Backup and rollback

- Enable versioning or scheduled replication.
- Use durable backups for S3 or R2.
- Roll back by restoring environment variables and bucket state.

## 4. Database Migration

### 4.1 Current database implementation

- Uses Prisma with PostgreSQL.
- `DATABASE_URL` is required by `lib/db.ts` and `lib/prisma.ts`.
- Schema is in `prisma/schema.prisma`.

### 4.2 Production requirements

- PostgreSQL 15+ recommended.
- TLS required: `sslmode=require`.

### 4.3 Migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

or

```bash
npx prisma generate
npx prisma migrate deploy
```

### 4.4 Export and import

Export data:

```bash
pg_dump --format=custom --no-owner --no-privileges --file=backup-agilisium-lms.dump "$DATABASE_URL"
```

Import data:

```bash
pg_restore --no-owner --no-privileges --dbname="$PROD_DATABASE_URL" backup-agilisium-lms.dump
```

### 4.5 Connection pooling

Use a connection pooler for serverless or shared Postgres. Recommended values:

- `max_connections`: 100 on DB
- Prisma pool: 10-20

### 4.6 Backup and restore

- Nightly backups
- PITR if supported
- Restore to staging first

## 5. Email Migration

### 5.1 Current email implementation

`lib/mail.ts` uses Nodemailer SMTP with:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

### 5.2 Production target

Use a dedicated Microsoft 365 mailbox such as:

- `noreply@agilisium.com`
- `admin@agilisium.com`

### 5.3 SMTP settings

```env
SMTP_HOST="smtp.office365.com"
SMTP_PORT="587"
SMTP_USER="noreply@agilisium.com"
SMTP_PASS="<smtp-app-password>"
SMTP_FROM="noreply@agilisium.com"
```

### 5.4 OAuth2 note

The current implementation does not support SMTP OAuth2. If OAuth2 is required, extend `lib/mail.ts` later.

### 5.5 DNS configuration

- SPF: `v=spf1 include:spf.protection.outlook.com -all`
- DMARC: `v=DMARC1; p=none; rua=mailto:dmarc-reports@agilisium.com; ruf=mailto:dmarc-failures@agilisium.com; pct=100; fo=1`

## 6. Redis and Queue Audit

### 6.1 Current Redis usage

- `lib/redis.ts` uses Upstash REST and requires `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- `jobs/queue.ts` uses BullMQ with classic Redis env variables.

### 6.2 Production recommendation

- If using Upstash for runtime cache, keep `lib/redis.ts` as-is.
- For BullMQ, provision a Redis service and set `REDIS_*` values.
- If Upstash does not support BullMQ directly, use a dedicated Redis instance for queue workers.

### 6.3 Validation

- Confirm `lib/redis.ts` can connect to Upstash with current secrets.
- Confirm BullMQ worker can connect to the production Redis endpoint.

## 7. Environment Best Practices

### 7.1 Secret management

- Store all credentials in a vault.
- Do not commit `.env.local` or secret values.

### 7.2 Production differences

Development:

- local MinIO or dev R2
- Gmail SMTP or local SMTP test account
- local Postgres / Neon dev
- local `.env.local`

Production:

- managed S3 or R2
- Microsoft 365 SMTP mailbox
- managed PostgreSQL
- secrets store
- `NODE_ENV=production`

## 8. Deployment Readiness

### 8.1 Build and deploy

```bash
npm ci
npm run build
npm run start
```

### 8.2 Health checks

- App root responds
- Login works
- File upload/download works
- Email sends successfully
- Certificate verification endpoint works

### 8.3 Rollback

- Keep previous env configuration
- Keep DB backups
- Keep object storage rollback strategy

## 9. Production Checklist

- [ ] Managed PostgreSQL provisioned
- [ ] Production bucket provisioned
- [ ] SMTP mailbox configured
- [ ] Redis service configured for BullMQ and app state
- [ ] Secrets stored securely
- [ ] App built successfully
- [ ] Core flows validated
- [ ] Backup and monitoring configured
- [ ] Rollback plan documented

## 10. Important Code References

- `lib/storage.ts`
- `lib/auth.ts`
- `lib/redis.ts`
- `lib/mail.ts`
- `jobs/queue.ts`
- `jobs/handlers.ts`
- `prisma/schema.prisma`
- `.env.example`

## 11. Immediate Tasks

1. Confirm production `STORAGE_TYPE` and storage provider.
2. Confirm `REDIS_*` vs Upstash design for queue workers.
3. Remove legacy local secrets from repo.
4. Add worker startup instructions for `jobs/queue.ts`.
5. Validate production environment with a staging deployment.
