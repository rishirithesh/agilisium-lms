# Agilisium LMS - Final Deployment Instructions

## Overview
This file provides a single, self-contained deployment guide for the Agilisium LMS repository. It covers:
- local development setup
- production deployment on Vercel
- alternative deployment on Render
- PostgreSQL, storage, Redis, and email configuration
- MinIO and Cloudflare R2 storage guidance

---

## 1. Prerequisites

Required services:
- Node.js 18+ and npm
- PostgreSQL database (Neon recommended)
- Persistent object storage (MinIO or Cloudflare R2)
- Upstash Redis
- SMTP credentials for email delivery

Required repository files:
- `package.json`
- `prisma/schema.prisma`
- `.env.example`
- `app/` and `lib/` application code

---

## 2. Required Environment Variables

Copy `.env.example` to `.env.local` for local development:
```bash
cp .env.example .env.local
```

Then update the values with your actual credentials.

### Core environment variables
```
DATABASE_URL="postgresql://<user>:<password>@<host>:5432/<database>?sslmode=require"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<your-32-char-secret>"
```

### Email / SMTP
```
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-email-or-app-password"
SMTP_FROM="noreply@your-domain.com"
```

### Storage (preferred)
```
STORAGE_TYPE="minio"  # or "r2"
STORAGE_ENDPOINT="http://localhost:9000"
STORAGE_ACCESS_KEY="minioadmin"
STORAGE_SECRET_KEY="minioadmin"
STORAGE_BUCKET="agilisium-lms"
STORAGE_REGION="us-east-1"
```

### Redis (Upstash)
```
UPSTASH_REDIS_REST_URL="https://your-endpoint.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-token"
```

### Feature configuration
```
VIDEO_EXPIRY_DAYS=7
ASSIGNMENT_EXPIRY_HOURS=24
ASSESSMENT_EXPIRY_HOURS=24
MIN_ATTENDANCE_PERCENT=80
MIN_VIDEO_COMPLETION_PERCENT=90
NODE_ENV="development"
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
```

### Storage compatibility notes
The application supports both preferred `STORAGE_*` names and legacy `MINIO_*` / `R2_*` names. In production, use the `STORAGE_*` variables consistently if possible.

---

## 3. Local Development Setup

### 3.1 Install dependencies
```bash
npm install
```

### 3.2 Generate Prisma client
```bash
npm run prisma:generate
```

### 3.3 Run database migrations
```bash
npm run prisma:migrate
```

### 3.4 Seed initial data
```bash
npm run db:seed
```

### 3.5 Start the development server
```bash
npm run dev
```

Open the app at `http://localhost:3000`.

### 3.6 Seeded credentials
Use seeded accounts for local testing:
- Admin: `admin@agilisium.com` / `AgilisiumAdmin2026!`
- Course Admin: `course.admin@agilisium.com` / `CourseAdmin2026!`
- Session Host: `host@agilisium.com` / `Host2026!`
- Student: `student1@agilisium.com` / `Student2026!`

---

## 4. Production Deployment on Vercel

### 4.1 Prepare the repository
```bash
git init
git add .
git commit -m "Initial commit: Agilisium LMS"
git branch -M main
git remote add origin https://github.com/yourusername/agilisium-lms.git
git push -u origin main
```

### 4.2 Create a Vercel project
1. Sign in to https://vercel.com
2. Import the GitHub repository
3. Allow Vercel to detect the Next.js project

### 4.3 Configure environment variables in Vercel
Add the same variables used in local development, with production values.

Example production set:
```
DATABASE_URL=postgresql://<user>:<password>@<host>:5432/<database>?sslmode=require
NEXTAUTH_SECRET=<your-secret>
NEXTAUTH_URL=https://your-domain.com
STORAGE_TYPE=minio
STORAGE_ENDPOINT=https://your-minio-endpoint.com
STORAGE_ACCESS_KEY=<your-key>
STORAGE_SECRET_KEY=<your-secret>
STORAGE_BUCKET=agilisium-lms
STORAGE_REGION=us-east-1
UPSTASH_REDIS_REST_URL=https://your-endpoint.upstash.io
UPSTASH_REDIS_REST_TOKEN=<your-token>
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@your-domain.com
VIDEO_EXPIRY_DAYS=7
ASSIGNMENT_EXPIRY_HOURS=24
ASSESSMENT_EXPIRY_HOURS=24
```

> Ensure `NEXTAUTH_URL` matches the deployed Vercel domain.

### 4.4 Build command
In Vercel, use:
```
npm run prisma:migrate && npm run build
```

If Vercel builds fail because Prisma requires generated output, also ensure `npm run prisma:generate` runs during build or use the Vercel setting to run it before build.

### 4.5 Deploy
Deploy from the Vercel dashboard after configuring environment variables.

### 4.6 Post-deploy migration and seed
If you need to run migrations or seed data in the production environment:
```bash
vercel env pull .env.production.local
npm run prisma:migrate
npm run db:seed
```

---

## 5. Alternative Deployment on Render

### 5.1 Create a Render service
1. Sign in to https://render.com
2. Create a new Web Service from GitHub repository
3. Choose branch `main`
4. Set runtime to Node

### 5.2 Build command
```
npm install && npm run prisma:migrate && npm run build
```

### 5.3 Start command
```
npm start
```

### 5.4 Environment variables
Add the same environment variables as Vercel.

---

## 6. Database Setup - Neon PostgreSQL

### 6.1 Create Neon database
1. Sign in to https://neon.tech
2. Create a new project
3. Create a database
4. Copy the connection string

### 6.2 Example `DATABASE_URL`
```
postgresql://<user>:<password>@<host>.neon.tech/<database>?sslmode=require
```

---

## 7. Storage Setup

### 7.1 MinIO (local development)

Run MinIO with Docker:
```bash
docker run -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  minio/minio server /minio_data --console-address ":9001"
```

Update `.env.local`:
```
STORAGE_TYPE="minio"
STORAGE_ENDPOINT="http://localhost:9000"
STORAGE_ACCESS_KEY="minioadmin"
STORAGE_SECRET_KEY="minioadmin"
STORAGE_BUCKET="agilisium-lms"
STORAGE_REGION="us-east-1"
MINIO_ENDPOINT="http://localhost:9000"
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin"
MINIO_BUCKET="agilisium-lms"
MINIO_REGION="us-east-1"
MINIO_PUBLIC_URL="http://localhost:9000"
```

### 7.2 Cloudflare R2

Use Cloudflare dashboard to create an R2 bucket and generate credentials.

Update `.env.local` for R2:
```
STORAGE_TYPE="r2"
STORAGE_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
STORAGE_ACCESS_KEY="<your-r2-access-key>"
STORAGE_SECRET_KEY="<your-r2-secret-key>"
STORAGE_BUCKET="agilisium-lms"
R2_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
R2_ACCESS_KEY="<your-r2-access-key>"
R2_SECRET_KEY="<your-r2-secret-key>"
R2_BUCKET="agilisium-lms"
```

---

## 8. Redis Setup

Use Upstash Redis for session and caching support.

Example values:
```
UPSTASH_REDIS_REST_URL="https://your-endpoint.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-token"
```

---

## 9. Email Setup

Use any SMTP provider that supports TLS.

For Gmail, use an App Password and set:
```
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="noreply@your-domain.com"
```

---

## 10. Important Notes

- `npm run prisma:migrate` uses `prisma migrate deploy`.
- The app is built for Next.js 15 App Router.
- `NEXTAUTH_SECRET` must be a secure 32-byte secret.
- For production, use secure environment variable storage in Vercel or Render.
- Ensure your object storage bucket exists before uploading or serving video/assets.
- `NEXTAUTH_URL` and `NEXT_PUBLIC_API_URL` must match the deployed domain.

---

## 11. Troubleshooting

- `Build failed` on Vercel: verify environment variables and Prisma generation.
- `Storage errors`: confirm bucket exists and credentials are valid.
- `Email failures`: verify SMTP credentials and port settings.
- `Database connection issues`: confirm `DATABASE_URL` and SSL mode.

---

## 12. Helpful Commands

```
npm install
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
npm run build
npm start
```

---

## 13. Deployment Summary

Use this guide for both local setup and production deployment. For Vercel, prefer `STORAGE_*` naming and secure credentials. For local testing, use MinIO Docker and a local `.env.local` file. For managed deployment, Render is a good alternative when Vercel auto-detection is not desired.
