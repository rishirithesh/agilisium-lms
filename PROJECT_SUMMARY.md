# Agilisium LMS — Project Summary

## 1. Project Overview

- **What it does:** Enterprise LMS for internal training: create courses, modules, sessions, upload videos/assignments/assessments, track attendance & progress, issue certificates, and send email notifications. (See README.md.)
- **Main business objective:** Provide a role-based training platform for corporate learning, compliance tracking and certification issuance.
- **Overall architecture:** Next.js App Router frontend + route handlers for backend logic, Prisma/Postgres DB, S3-compatible object storage (MinIO/R2), Upstash Redis, and SMTP email. Server actions used for some UI flows; RBAC enforced via middleware and permission helpers.
- **Production readiness:** Mostly implemented core features (courses, sessions, attendance, assessments, certificates). Several admin/analytics pages are scaffolded or partially implemented (placeholders). Schema changes and migrations are required before production (see `prisma/schema.prisma`).

---

## 2. Tech Stack

- **Frontend**
  - Framework: Next.js 15 (release candidate)
  - Language: TypeScript
  - UI library: shadcn/ui primitives + Radix + custom components
  - Styling: TailwindCSS
  - State management: React hooks and App Router server-driven fetching

- **Backend**
  - API architecture: Next.js Route Handlers in `app/api/*`
  - Server Actions: used in some UI (e.g., server sign-out)
  - Authentication framework: NextAuth/Auth.js
  - Validation: Zod

- **Database**
  - Provider: PostgreSQL (Neon recommended)
  - ORM: Prisma

- **Storage**
  - Local storage: dev support and MinIO example
  - MinIO: S3-compatible via AWS SDK v3
  - Cloudflare R2: supported via S3-compatible interface

- **Cache**
  - Redis: Upstash supported

- **Email Service**
  - SMTP via Nodemailer
  - Templates in `lib/email-templates.ts` and `emails/templates.ts`
  - Job handlers in `jobs/handlers.ts`

- **Deployment**
  - Vercel (recommended)
  - Render as alternative
  - Docker used for local MinIO example

*Exact versions are listed in `package.json`.*

---

## 3. Folder Structure

Top-level (representative):

- app/
  - api/
  - admin/
  - course-admin/
  - session-host/
  - student/
  - login/, register/, layout.tsx, page.tsx
- components/
  - ui/, course/, admin/, session-host/, course-admin/
- lib/
  - auth.ts, db.ts, prisma.ts, mail.ts, storage.ts, storage/minio.ts, csv.ts, email-templates.ts
- prisma/
  - schema.prisma, seed.ts
- schemas/
  - index.ts (Zod schemas)
- actions/, jobs/, public/, styles/, constants/, hooks/, types/

Representative files:
- `app/api/attendance/upload/route.ts`
- `app/api/attendance/[courseId]/route.ts`
- `components/course-admin/course-detail-manager.tsx`

---

## 4. Database Schema (Prisma)

**Primary keys:** mostly `id String @id @default(uuid())`.

**Core models (selected):**

- `User` — `id`, `email` (unique), `name`, `passwordHash`, `role`, `createdAt`, `updatedAt`. Relations: enrollments, progress, attendanceRecords, submissions, certificates.
- `Course` — `id`, `name`, `description`, `thumbnailUrl`, `startDate`, `endDate`, `passwordCode`. Relations: modules, enrollments, finalAssessment, attendanceCalendars.
- `Module` — `id`, `courseId`, `title`, `description`, `order`. Relations: sessions.
- `Session` — `id`, `moduleId`, `hostId`, `title`, `description`, `date`. Relations: host (User), video, assignments, assessments, attendance.
- `AttendanceCalendar` — `id`, `courseId`, `date`, `@@unique([courseId, date])`. Relations: attendance entries.
- `Attendance` — `id`, `sessionId`, `attendanceCalendarId`, `records: AttendanceRecord[]`.
- `AttendanceRecord` — `id`, `attendanceId`, `studentId`, `status` (PRESENT|ABSENT|LATE), `isPresent`, `createdAt`, `updatedAt`. Unique: `@@unique([attendanceId, studentId])`.
- `Assignment` / `Submission` — assignment stores `storageKey` and `expiresAt`; submissions reference student and file key.
- `Assessment` / `MCQQuestion` / `DescriptiveQuestion` / `AssessmentSubmission` — store questions, expected answers, marks, JSON answers, score, status.
- `FinalAssessment` and `FinalAssessmentSubmission` — course final exam and per-student submissions with pass flag.

**ER-style notes:**
- User 1<-->* CourseEnrollment *-->1 Course
- Course 1<-->* Module 1<-->* Session 1<-->* Attendance 1<-->* AttendanceRecord --> User
- Session 1<-->* Assignment 1<-->* Submission --> User
- Session 1<-->* Assessment 1<-->* AssessmentSubmission --> User
- Course 1<-->* FinalAssessment 1<-->* FinalAssessmentSubmission --> User

---

## 5. Authentication System

- NextAuth is present and used via a project `auth()` wrapper (`lib/auth.ts`).
- Sessions rely on `NEXTAUTH_SECRET` and `NEXTAUTH_URL` env vars.
- `middleware.ts` enforces role-based route access and redirects.
- Login / registration pages use Zod for validation.
- Passwords hashed with `bcryptjs`.
- Session management done via NextAuth patterns; `auth()` used in API routes to validate the user.

---

## 6. Role-Based Access Control

Roles in Prisma: `OVERALL_ADMIN`, `COURSE_ADMIN`, `SESSION_HOST`, `STUDENT`.

Permissions (in code):
- `OVERALL_ADMIN`: user management, analytics, course management, settings (access `/admin/*`).
- `COURSE_ADMIN`: create/manage courses and assessments (`/course-admin/*`).
- `SESSION_HOST` (Lecturer): upload videos, register attendance (`/session-host/*`).
- `STUDENT` (Learner): enroll, view course content, submit assignments.

Route protection enforced by `middleware.ts` + per-route role checks in handlers.

---

## 7. Course System

- Course creation via POST `/api/courses`, validated by Zod.
- Enrollment via POST `/api/courses/:courseId/enroll` with a `passwordCode` validation.
- `passwordCode` stored on Course and validated during enrollment.
- Files uploaded via storage wrapper; videos and assignments store `storageKey` and `expiresAt`.
- Progress tracked via `StudentProgress` and `CourseCompletion` models plus `lib/permissions.calculateProgress`.

---

## 8. Assessment System

- Questions stored in `MCQQuestion` and `DescriptiveQuestion` models.
- Assessments link to sessions; final assessments link to courses.
- Passing criteria stored in `FinalAssessment` model (`passingPercentage`).
- MCQs can be auto-evaluated; descriptive answers require manual review (status PENDING/EVALUATED).
- Results stored in submission models and used for certificate eligibility.

---

## 9. Certification System

- Certificates generated via `lib/certificate.ts` (PDF + QR code logic).
- Certificates referenced in DB and downloadable via a certificate flow (`app/verify-certificate/*`).
- Conditions: passing final assessment and configurable attendance/video thresholds.

---

## 10. Email Automation

- Mail transport implemented in `lib/mail.ts` using Nodemailer with SMTP env vars.
- Templates in `lib/email-templates.ts` and `emails/templates.ts`.
- Triggers: video upload, assignment release, assessment release, reminders and certificate issuance via `jobs/handlers.ts`.
- Key SMTP env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.

---

## 11. File Storage

- Storage abstraction in `lib/storage.ts` with provider-specific impls (e.g., `lib/storage/minio.ts`).
- Dev MinIO instructions provided (`GETTING_STARTED.md`).
- Bucket examples: `agilisium-lms` in docs (`STORAGE_BUCKET`).
- Uploads produce `storageKey` stored in DB; presigned URLs used for temporary access.
- Supported types: videos, assignment attachments, PDFs.

---

## 12. Redis / Caching

- Upstash Redis supported; env `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- Intended for caching, queuing, and background job state; `bullmq` present for queueing, `@upstash/redis` installed.

---

## 13. Security

- Password hashing: `bcryptjs`.
- Input validation: Zod schemas in `schemas/index.ts`.
- Route protection: `auth()` wrapper and `middleware.ts` RBAC.
- Role checks in each API route.
- Env variables hold secrets; `.env.example` documented.
- File access controlled via presigned URLs and `expiresAt` fields.

---

## 14. Environment Variables (by category)

- **Database**: `DATABASE_URL` — Postgres connection.
- **Authentication**: `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.
- **Storage**: `STORAGE_TYPE`, `STORAGE_ENDPOINT`/`MINIO_ENDPOINT`/`R2_ENDPOINT`, `STORAGE_ACCESS_KEY`/`MINIO_ROOT_USER`, `STORAGE_SECRET_KEY`/`MINIO_ROOT_PASSWORD`, `STORAGE_BUCKET`.
- **Redis**: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
- **SMTP**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.
- **App config**: `VIDEO_EXPIRY_DAYS`, `ASSIGNMENT_EXPIRY_HOURS`, `ASSESSMENT_EXPIRY_HOURS`.

---

## 15. APIs and Server Actions (representative)

- `GET /api/courses` — list courses with role-based filtering.
- `POST /api/courses` — create course.
- `POST /api/courses/:courseId/enroll` — enroll student (password code).
- `POST /api/attendance/upload` — upload attendance CSV (session host/course admin).
- `GET /api/attendance/:courseId` — fetch attendance calendars.
- `PATCH /api/attendance/record/:recordId` — update a single attendance record.
- `POST /api/videos/upload` — upload video asset.
- `POST /api/assignments/:id/submit` — submit assignment file.
- `POST /api/assessments/:id/submit` — submit assessment answers.

*(All routes use JSON or FormData and follow the `{ success, data, error }` response shape.)*

---

## 16. Components and UI

- Major pages: course-admin dashboard, course details, session-host dashboard, student course page/timeline, admin attendance.
- Reusable components: `components/ui/*` (button, input, card, toast), `role-sidebar.tsx` for RBAC navigation.
- Layouts: role-based fixed sidebar, `app/layout.tsx` global layout.

---

## 17. Current Features Implemented

**Completed:**
- Course/module/session models and creation flows.
- Enrollment with course password.
- Video and assignment upload plumbing and storage abstraction.
- Attendance CSV upload and calendar grouping.
- Assessment models and submission scaffolding.
- Certificate generation utilities and templates.
- Email templates and job triggers.
- RBAC and middleware.

**Partially implemented:**
- Analytics dashboards (placeholders exist).
- Certificate issuance automation needs full integration.

**Missing / TODOs:**
- Run Prisma migrations for schema changes (attendance status added).
- End-to-end QA, rate-limiting, and hardened production config.

---

## 18. Deployment Architecture

- GitHub → Vercel → Next.js app (serverless) → Neon PostgreSQL → Upstash Redis → MinIO / Cloudflare R2 → SMTP provider.
- Next.js route handlers use Prisma for DB; storage via S3 client.

---

## 19. Cost Analysis (estimates/month)

- Development (free tiers): $0–$20
- Small production: $80–$200
- Medium: $400–$1,700
- Enterprise: $3,000–$15,000+

(Depends on usage, storage, egress, and DB size.)

---

## 20. Overall Architecture Summary

- Frontend: Next.js 15 + TypeScript + Tailwind/shadcn.
- Backend: Next.js route handlers + Prisma + server actions.
- Authentication: NextAuth + role middleware.
- Database: Postgres (Prisma).
- Storage: MinIO / R2 via AWS SDK v3.
- Cache: Upstash Redis.
- Email: Nodemailer with templating.
- Role-based dashboards for Course Admin, Session Host, Student, and Overall Admin.

---

## 21. Agilisium-Specific Business Rules (status)

- Custom course passwords: Fully implemented.
- Course Admin role: Fully implemented.
- Lecturer (Session Host) role: Fully implemented for video/attendance upload.
- Learner role: Fully implemented for enroll/submit flows.
- Final assessment per course: Implemented via `FinalAssessment`.
- Certification after passing: Partially implemented (generator present; automation partial).
- Progress tracking: Implemented at model level and helper functions.
- Analytics: Partially implemented (UI placeholders).
- Secure file storage: Implemented via S3-compatible wrapper and presigned URLs.
- Email notifications: Implemented via `jobs/handlers.ts` and template layer.
- Session management: Implemented at model level; host dashboard exists.
- Role-based dashboards: Implemented.
- Protected routes: Implemented via `middleware.ts` and `auth()`.

---

### Next steps (optional)
- Run a Prisma migration to apply schema changes.
- Add end-to-end tests for key flows (enroll, upload, assessment submission).
- Complete analytics pages and certificate issuance automation.

---

*Generated from the repository contents and documentation files.*
