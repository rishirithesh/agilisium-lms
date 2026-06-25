# Agilisium Learning Management System (LMS) - Implementation Guide

## Overview
A complete, production-ready Learning Management System built with Next.js 15, TypeScript, PostgreSQL, and modern web technologies. Designed for enterprise-scale deployment supporting hundreds or thousands of employees.

## Tech Stack
- **Frontend**: Next.js 15 App Router, TypeScript, TailwindCSS, shadcn/ui
- **Backend**: Next.js Route Handlers, Server Actions
- **Database**: PostgreSQL with Neon, Prisma ORM
- **Authentication**: NextAuth (Auth.js)
- **Storage**: MinIO (self-hosted) or Cloudflare R2
- **Caching**: Upstash Redis
- **Email**: Nodemailer
- **Validation**: Zod
- **Charts**: Recharts
- **PDF Generation**: PDFKit + QRCode

## Project Structure

```
agilisium-lms/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── courses/
│   │   ├── modules/
│   │   ├── sessions/
│   │   ├── videos/
│   │   ├── assignments/
│   │   ├── assessments/
│   │   ├── attendance/
│   │   └── certificates/
│   ├── admin/
│   │   └── dashboard/
│   ├── course-admin/
│   │   └── dashboard/
│   ├── session-host/
│   │   └── dashboard/
│   ├── student/
│   │   └── dashboard/
│   ├── login/
│   ├── register/
│   └── layout.tsx
├── components/
│   ├── ui/
│   ├── forms/
│   ├── tables/
│   ├── cards/
│   └── modals/
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   ├── prisma.ts
│   ├── mail.ts
│   ├── redis.ts
│   ├── storage.ts
│   ├── permissions.ts
│   ├── certificate.ts
│   ├── csv.ts
│   ├── email-templates.ts
│   └── utils.ts
├── schemas/
│   └── index.ts
├── types/
│   └── index.ts
├── constants/
│   └── index.ts
├── jobs/
│   └── handlers.ts
├── actions/
│   └── (server actions)
├── hooks/
│   └── (custom React hooks)
├── public/
│   └── (static assets)
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── middleware.ts
├── .env.example
└── next.config.js
```

## Setup Instructions

### 1. Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL database (Neon recommended)
- Object storage: MinIO or Cloudflare R2
- Upstash Redis account
- SMTP credentials (Gmail with App Password recommended)

### 2. Environment Configuration

Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Update `.env.local` with:
- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL`: Your application URL
- Storage credentials using `STORAGE_*` variables (the app also accepts legacy `MINIO_*` / `R2_*` names)
- Upstash Redis URL and token
- SMTP credentials
- Feature configuration

### 3. Install Dependencies
```bash
npm install
```

### 4. Database Setup

Generate Prisma client:
```bash
npm run prisma:generate
```

Run migrations:
```bash
npm run prisma:migrate
```

Seed initial data:
```bash
npm run db:seed
```

This creates:
- Default admin user: `admin@agilisium.com` (password: `AgilisiumAdmin2026!`)

### 5. Run Development Server
```bash
npm run dev
```

Access at `http://localhost:3000`
### 5. Course Admin Attendance Audit
The course administrator experience now includes a dedicated attendance audit page at `/course-admin/attendance`.
This view offers:
- Course-level attendance history
- Session-level attendance summaries
- Individual learner status correction (Present / Absent / Late)
- Compliance rate tracking across enrollment windows
### 6. Default Credentials

**Overall Admin:**
- Email: `admin@agilisium.com`
- Password: `AgilisiumAdmin2026!`

Create additional users via registration page (only @agilisium.com allowed).

## Key Features

### User Roles
1. **Overall Admin**: Complete system access, user management, analytics
2. **Course Admin**: Course creation, module management, assessment review
3. **Session Host**: Session management, attendance tracking, content upload
4. **Student**: Course enrollment, video viewing, assignments, assessments

### Course Structure
```
Course
├── Modules
│   ├── Sessions
│   │   ├── Videos (7-day expiry)
│   │   ├── Session Assessments
│   │   └── Attendance
│   └── Assignments (24-hour expiry)
├── Final Assessment
├── Attendance Calendar
└── Certificates
```

### Core Features

#### 1. Videos
- Upload and stream videos
- Automatic 7-day expiration
- Watch progress tracking
- Access control and security

#### 2. Assignments
- 24-hour submission deadline
- File upload support
- Automatic expiration
- Late submission rejection

#### 3. Assessments
- **MCQ**: Automatic evaluation
- **Descriptive**: Manual review required
- 24-hour deadline
- Question randomization

#### 4. Attendance
- CSV bulk upload
- Automatic parsing
- Calendar view
## Testing (Quick Guide)

Prerequisites:
- Docker Desktop (for MinIO)
- Node.js 18+ and npm
- PostgreSQL and Redis configured per `.env` files

Start services (MinIO) with Docker Compose:
```bash
docker compose up -d minio
```

Environment (.env): ensure MinIO variables are set:
- `STORAGE_TYPE=minio`
- `STORAGE_ENDPOINT` (e.g. `http://127.0.0.1:9000` or `http://host.docker.internal:9000`)
- `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `STORAGE_BUCKET`

Run the app in development:
```bash
npm install
npm run dev
```

Manual testing checklist:
- Login: open `/login` and sign in as `admin@agilisium.com`.
- Logout: Use the Sign Out button in the sidebar — session should clear and redirect to `/login`.
- Course creation: Create a course under Course Admin → Create Course.
- Video upload: In Session Host → Upload Video, upload an MP4; verify the file appears in MinIO console and the app shows the video in session.
- Video streaming: As a Student, navigate to the session page and confirm video playback starts (streaming, not prompting file download).
- Email notifications: On successful upload, check configured SMTP inbox for notification emails.

Expected outcomes: login/logout succeed, uploaded files stored in MinIO, streaming works, and emails are sent for uploads.

- Monthly statistics
- Export to Excel/PDF

#### 5. Final Assessment
- Mandatory per course
- Unlocks after:
  - 80% attendance (configurable)
  - 90% video completion (configurable)
  - All modules completed
- MCQ + Descriptive questions
- Configurable:
  - Passing percentage
  - Attempts allowed
  - Time limit
  - Total marks

#### 6. Certificates
- Automatic PDF generation
- QR code verification
- Unique certificate ID
- Includes:
  - Student name and email
  - Course name and ID
  - Completion date
  - Passing score
  - Company logo
  - Optional signature

### Notifications
Email notifications for:
- Video uploaded
- Assignment released
- Assessment released
- Upcoming deadlines
- Results published
- Certificate generated
- Certificate revoked

### Security
- RBAC (Role-Based Access Control)
- Email domain restriction (@agilisium.com)
- bcrypt password hashing
- JWT authentication
- Secure file uploads
- Audit logs
- Activity logs

### Analytics
- Dashboard with key metrics
- Course completion rates
- Student progress tracking
- Assessment performance
- Attendance trends
- Revenue reports

## Database Schema

### User Management
- `User`: System users with roles
- `Role`: OVERALL_ADMIN, COURSE_ADMIN, SESSION_HOST, STUDENT

### Content
- `Course`: Training courses
- `Module`: Course sections
- `Session`: Training sessions
- `Video`: Session recordings (expiry tracking)

### Learning
- `Assignment`: Session assignments (24-hr expiry)
- `Submission`: Assignment submissions
- `Assessment`: Session assessments (MCQ/Descriptive)
- `AssessmentSubmission`: Assessment responses

### Evaluation
- `FinalAssessment`: Course-level final assessment
- `FinalAssessmentSubmission`: Final assessment responses
- `MCQQuestion`: Multiple choice questions
- `DescriptiveQuestion`: Descriptive questions

### Tracking
- `Attendance`: Session attendance records
- `AttendanceCalendar`: Date-based attendance grouping
- `AttendanceRecord`: Individual attendance
- `StudentProgress`: Progress metrics per course

### Certification
- `Certificate`: Issued certificates
- `CertificateVerification`: Verification records

### System
- `Notification`: Email notifications log
- `ActivityLog`: User activity tracking
- `AuditLog`: System changes audit trail

## API Documentation

### Authentication

#### Register
```
POST /api/auth/register
{
  "email": "user@agilisium.com",
  "name": "John Doe",
  "password": "SecurePassword123",
  "confirmPassword": "SecurePassword123"
}
```

#### Logout
```
POST /api/auth/logout
```

#### Get Current User
```
GET /api/auth/me
```

### Courses

#### List Courses
```
GET /api/courses?page=1&limit=10&search=python
```

#### Get Course
```
GET /api/courses/:courseId
```

#### Create Course
```
POST /api/courses
{
  "name": "Python Basics",
  "description": "Introduction to Python",
  "passwordCode": "PYTH123",
  "startDate": "2024-01-01T00:00:00Z",
  "endDate": "2024-12-31T23:59:59Z"
}
```

#### Enroll in Course
```
POST /api/courses/:courseId/enroll
{
  "passwordCode": "PYTH123"
}
```

#### Get Progress
```
GET /api/courses/:courseId/progress
```

### Videos

#### Upload Video
```
POST /api/videos/upload
FormData:
- file: video file
- sessionId: session ID
- title: video title
```

#### Get Download URL
```
GET /api/videos/:videoId
```

### Assignments

#### List Assignments
```
GET /api/assignments?sessionId=xxx
```

#### Submit Assignment
```
POST /api/assignments/:assignmentId/submit
FormData:
- file: assignment submission
```

### Assessments

#### Create Assessment
```
POST /api/assessments
{
  "sessionId": "xxx",
  "title": "Quiz 1",
  "questions": [...]
}
```

#### Submit Assessment
```
POST /api/assessments/:assessmentId/submit
{
  "answers": {...}
}
```

### Attendance

#### Upload Attendance
```
POST /api/attendance/upload
FormData:
- file: CSV file (columns: email, status or email, present)
- courseId: course ID
- date: attendance date
```

Supported CSV values:
- `status`: `PRESENT`, `ABSENT`, `LATE`
- `present`: `true`, `false`, `1`, `0`, `yes`, `no`

#### Get Attendance
```
GET /api/attendance/:courseId?startDate=xxx&endDate=xxx
```

Response includes each attendance calendar date with session details and individual student records.

#### Update Attendance Record
```
PATCH /api/attendance/record/:recordId
{
  "status": "PRESENT" | "ABSENT" | "LATE"
}
```

#### Export Attendance
```
GET /api/attendance/:courseId/export?format=excel&startDate=xxx&endDate=xxx
```

### Certificates

#### List Certificates
```
GET /api/certificates
```

#### Download Certificate
```
GET /api/certificates/:certificateId/download
```

#### Verify Certificate
```
GET /api/certificates/verify/:uniqueCode
```

## Deployment

### Vercel Deployment (Recommended)

#### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/agilisium-lms.git
git push -u origin main
```

#### 2. Connect to Vercel
- Go to https://vercel.com/new
- Select your GitHub repository
- Configure environment variables

#### 3. Set Environment Variables in Vercel
- DATABASE_URL
- NEXTAUTH_SECRET
- NEXTAUTH_URL
- All storage and email credentials

#### 4. Deploy
Vercel will automatically build and deploy on push

### Alternative: Render

#### 1. Connect Repository
- Go to https://render.com
- Create new Web Service
- Connect GitHub repository

#### 2. Configure Build Command
```
npm run prisma:migrate && npm run build
```

#### 3. Configure Start Command
```
npm start
```

#### 4. Add Environment Variables
Same as Vercel setup

## Database Migration

### Create Migration
```bash
npx prisma migrate dev --name migration_name
```

### Apply Migration
```bash
npm run prisma:migrate
```

### Reset Database (Development Only)
```bash
npx prisma migrate reset
```

## Background Jobs

Jobs run via scheduled tasks:

### Video Expiration (Daily)
- Removes videos older than 7 days
- Updates student access

### Assignment Expiration (Hourly)
- Prevents late submissions
- Marks assignments as expired

### Assessment Expiration (Hourly)
- Prevents access after deadline
- Marks assessments as expired

### Certificate Generation (Hourly)
- Auto-generates PDFs for passed students
- Sends notification emails
- Stores in object storage

### Email Notifications (Realtime + Retry)
- Sends immediate notifications
- Retries failed emails
- Maintains notification log

## Performance Optimization

### Caching Strategy
- User data: 1 hour cache
- Course data: 24 hour cache
- Attendance: 5 minute cache
- Progress: 5 minute cache

### Database Optimization
- Indexes on frequently queried columns
- Proper relationships and constraints
- Query optimization in API routes

### Storage Optimization
- Signed URLs for downloads
- CDN for static assets
- File compression for uploads

## Security Best Practices

### Implementation
- RBAC with middleware checks
- Email domain restriction
- bcrypt password hashing (12 rounds)
- JWT token validation
- Audit logging for sensitive operations
- Activity logging for user actions

### File Upload Security
- Extension whitelisting
- Size limits (500MB videos, 50MB documents)
- Virus scanning (optional)
- Secure storage in MinIO/R2

### Database Security
- Connection encryption
- SQL injection prevention (Prisma)
- Proper indexing

## Troubleshooting

### Common Issues

**1. Database Connection Error**
- Verify DATABASE_URL is correct
- Check Neon connection limits
- Ensure IP is whitelisted

**2. Email Not Sending**
- Verify SMTP credentials
- Check Gmail App Password setup
- Review email logs in database

**3. Video Upload Fails**
- Verify MinIO/R2 credentials
- Check storage bucket exists
- Review file size limits

**4. Performance Issues**
- Enable caching
- Check database query performance
- Optimize API response sizes

## Support & Maintenance

### Monitoring
- Check application logs
- Monitor database performance
- Track API response times
- Review error rates

### Backup Strategy
- Daily database backups (Neon)
- Storage file backups
- Certificate backups
- User data export capability

### Updates
- Keep Next.js updated
- Update dependencies regularly
- Test migrations before production
- Document custom modifications

## License
Proprietary - Agilisium Internal Use Only
