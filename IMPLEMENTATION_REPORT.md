# Agilisium LMS Implementation Report

## 1. Executive Summary

This report documents the current state of the Agilisium LMS repository and the production readiness of its core infrastructure.

- Application: Next.js 15 App Router with TypeScript.
- Database: Prisma ORM with PostgreSQL.
- Storage: AWS SDK S3-compatible adapter supporting MinIO and Cloudflare R2.
- Auth: NextAuth credentials provider with strict `@agilisium.com` email domain enforcement.
- Caching: Upstash Redis for runtime state.
- Background queue: BullMQ with separate Redis connection settings.
- Email: Nodemailer via SMTP.
- Build validation: `npm run build` completed successfully.

## 2. Audit Findings

### 2.1 Authentication

- `lib/auth.ts` implements NextAuth credentials provider.
- Only `@agilisium.com` addresses are allowed by domain check.
- Passwords are verified with `bcrypt.compare()` against `user.passwordHash`.
- JWT session strategy is used with `NEXTAUTH_SECRET`.
- Session callback attaches `id` and `role` from JWT token into `session.user`.
- `NEXTAUTH_URL` is used in certificate QR code generation and email templates.

### 2.2 Database

- Prisma datasource is PostgreSQL using `DATABASE_URL`.
- `lib/db.ts` and `lib/prisma.ts` both enforce `DATABASE_URL` on startup.
- `prisma/schema.prisma` contains user, course, session, attendance, assignment, assessment, certificate, and audit models.
- Current production guidance should use PostgreSQL 15+ and `sslmode=require`.

### 2.3 Storage

- `lib/storage.ts` uses `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`.
- It reads:
  - `STORAGE_TYPE` (`minio` or `r2`)
  - `STORAGE_ENDPOINT` with fallback to `MINIO_ENDPOINT` / `R2_ENDPOINT`
  - `STORAGE_ACCESS_KEY` with fallback to `MINIO_ACCESS_KEY` / `R2_ACCESS_KEY`
  - `STORAGE_SECRET_KEY` with fallback to `MINIO_SECRET_KEY` / `R2_SECRET_KEY`
  - `STORAGE_BUCKET` with fallback to legacy bucket names
  - `STORAGE_REGION` with fallback to legacy region values
- `forcePathStyle` is enabled when `STORAGE_TYPE !== 'r2'`.
- Upload operations use `uploadFile()`, downloads use `getDownloadUrl()`, deletions use `deleteFile()`.
- `jobs/handlers.ts` uses storage for certificate uploads and video cleanup.

### 2.4 Redis and Queue

- `lib/redis.ts` creates an Upstash REST client using:
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
- `jobs/queue.ts` uses BullMQ with direct Redis settings:
  - `REDIS_HOST`
  - `REDIS_PORT`
  - `REDIS_USERNAME`
  - `REDIS_PASSWORD`
  - `REDIS_TLS`
- This means the application is currently using two different Redis patterns:
  - Upstash REST for application state/notifications and expiration cache
  - Standard Redis for BullMQ queue workers
- The queue worker in `jobs/queue.ts` is a standalone example and is not currently wired into a startup script in this repository.

### 2.5 Email

- `lib/mail.ts` configures Nodemailer using SMTP environment variables.
- Required SMTP env values:
  - `SMTP_HOST`
  - `SMTP_PORT`
  - `SMTP_USER`
  - `SMTP_PASS`
  - `SMTP_FROM`
- Production recommendation is `smtp.office365.com` with a dedicated Outlook mailbox.
- Current code does not implement OAuth2; it expects basic SMTP auth.

### 2.6 Background Jobs

- `jobs/handlers.ts` defines:
  - video expiration cleanup
  - assignment expiration tracking
  - assessment expiration tracking
  - certificate generation
  - email retry processing
  - OTP cleanup
- Certificate generation enters debug mode when:
  - `DEBUG_CERT_JOB === 'true'`
  - `MINIO_ENDPOINT` is missing
  - `SMTP_HOST` is missing
- In debug mode, certificates are written locally to `tmp/certificates` rather than uploaded.

## 3. Environment and Deployment Audit

### 3.1 Required runtime environment variables

The code currently requires the following environment variables for a production deployment:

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

Optional but relevant:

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
- `COMPANY_NAME`
- `COMPANY_LOGO_URL`
- `DEBUG_CERT_JOB`

### 3.2 Build verification

A production build was executed locally and succeeded:

- Command: `npm run build`
- Result: `Compiled successfully`
- Next.js routes built successfully and static pages generated.

This confirms the current TypeScript compilation and Next.js production build flow are valid.

## 4. Risks and Recommendations

### 4.1 Storage provider configuration

- For AWS S3, use:
  - `STORAGE_TYPE="minio"`
  - `STORAGE_ENDPOINT="https://s3.<region>.amazonaws.com"`
  - `STORAGE_REGION="<region>"`
- For Cloudflare R2, use:
  - `STORAGE_TYPE="r2"`
  - `STORAGE_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"`
  - `STORAGE_REGION="auto"`
- Do not keep long-lived access keys in repo or in `.env.local` for production.

### 4.2 Redis and BullMQ

- Confirm whether Upstash REST is acceptable for cache and notification state in production.
- For BullMQ, provision a dedicated Redis instance and set `REDIS_*` accordingly.
- If the production model uses only Upstash, the queue implementation may need a separate Upstash-compatible Redis adapter or a dedicated Redis service.

### 4.3 Email

- Migrate from a personal Gmail SMTP account to a dedicated Microsoft 365 SMTP mailbox.
- If Microsoft 365 OAuth2 is required, extend `lib/mail.ts` accordingly.
- Verify DNS records for SPF/DKIM/DMARC for `agilisium.com`.

### 4.4 Background jobs and scheduling

- The repository does not expose a concrete startup script for `jobs/queue.ts` or `jobs/handlers.ts`.
- Production should include a scheduled worker or cron process for certificate and expiration jobs.
- Ensure cache keys such as `notification:retry:*` are monitored and cleaned.

### 4.5 Security and secrets

- Remove `NEXTAUTH_SECRET`, SMTP credentials, and storage keys from local files before committing.
- Use a secrets manager or CI/CD secret store for production.

## 5. Recommended Next Steps

1. Provision managed PostgreSQL with SSL and store `DATABASE_URL` in a secret vault.
2. Provision AWS S3 or Cloudflare R2 and verify `uploadFile()`/`getDownloadUrl()` end-to-end.
3. Provision Redis for BullMQ and confirm `jobs/queue.ts` can connect.
4. Create a dedicated `noreply@agilisium.com` SMTP account and update `lib/mail.ts` config.
5. Add a production worker startup script or deployment process for `jobs/queue.ts` and `jobs/handlers.ts`.
6. Verify `NEXTAUTH_URL` and `NEXTAUTH_SECRET` are configured for production domain.
7. Deploy a staging environment, run `npm run build`, and validate login, upload, download, email, and certificate issuance.

## 6. References

- `package.json`
- `lib/storage.ts`
- `lib/auth.ts`
- `lib/redis.ts`
- `lib/mail.ts`
- `jobs/queue.ts`
- `jobs/handlers.ts`
- `prisma/schema.prisma`
- `.env.example`
- `.env.local` (local development only)
