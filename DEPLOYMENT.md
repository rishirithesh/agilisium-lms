# Agilisium LMS - Deployment Guide

## Pre-Deployment Checklist

- [ ] All environment variables configured in `.env.local`
- [ ] Database migrations run successfully
- [ ] Sample data seeded
- [ ] All dependencies installed
- [ ] Build successful locally
- [ ] Auth credentials tested

## Local Development Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd agilisium-lms
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Update `.env.local` with actual values:
- **DATABASE_URL**: PostgreSQL connection string from Neon
- **NEXTAUTH_SECRET**: Generate using `openssl rand -base64 32`
- **NEXTAUTH_URL**: http://localhost:3000 for dev, your domain for production
- **Storage credentials**: MinIO or R2 configuration
- **Redis credentials**: Upstash Redis REST URL and token
- **Email credentials**: SMTP configuration

### 4. Database Setup

Generate Prisma Client:
```bash
npm run prisma:generate
```

Create and run migrations:
```bash
npm run prisma:migrate
```

This will create all tables defined in `schema.prisma`.

### 5. Seed Sample Data
```bash
npm run db:seed
```

This creates:
- Admin user: admin@agilisium.com
- Course Admin: course.admin@agilisium.com
- Session Host: host@agilisium.com
- 5 Sample Students: student1-5@agilisium.com
- Sample Course with modules and sessions

### 6. Run Development Server
```bash
npm run dev
```

Access at `http://localhost:3000`

### 7. Test Login
Use any seeded account credentials:
- **Admin**: admin@agilisium.com / AgilisiumAdmin2026!
- **Course Admin**: course.admin@agilisium.com / CourseAdmin2026!
- **Session Host**: host@agilisium.com / Host2026!
- **Student**: student1@agilisium.com / Student2026!

## Production Deployment - Vercel

### Step 1: Prepare Repository

Initialize Git (if not already):
```bash
git init
git add .
git commit -m "Initial commit: Agilisium LMS"
git branch -M main
```

Push to GitHub:
```bash
git remote add origin https://github.com/yourusername/agilisium-lms.git
git push -u origin main
```

### Step 2: Create Vercel Account

1. Go to https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel

### Step 3: Import Project to Vercel

1. Go to https://vercel.com/new
2. Select "Import Git Repository"
3. Search for your repository
4. Click "Import"

### Step 4: Configure Environment Variables

In Vercel Dashboard:
1. Go to project settings
2. Add environment variables:

```
DATABASE_URL=postgresql://[user]:[password]@[host]:5432/[dbname]?sslmode=require
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=https://your-domain.com
STORAGE_TYPE=minio
STORAGE_ENDPOINT=https://your-minio-endpoint.com
STORAGE_ACCESS_KEY=your-key
STORAGE_SECRET_KEY=your-secret
STORAGE_BUCKET=agilisium-lms
STORAGE_REGION=us-east-1
UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@agilisium.com
VIDEO_EXPIRY_DAYS=7
ASSIGNMENT_EXPIRY_HOURS=24
ASSESSMENT_EXPIRY_HOURS=24
```

> For production, make sure `NEXTAUTH_URL` matches your deployed Vercel domain and that MinIO or R2 credentials are secured as encrypted environment variables.

### Course Admin UI
The course admin role now includes a dedicated attendance audit route: `/course-admin/attendance`.
This supports audit-friendly workflows and student attendance status correction without rebuilding existing course content APIs.

The application also supports the older `MINIO_*` and `R2_*` names for compatibility, but `STORAGE_*` is the preferred production format.


### Step 5: Configure Build & Deploy

1. **Framework**: Next.js (auto-detected)
2. **Build Command**: `npm run prisma:migrate && npm run build`
3. **Output Directory**: `.next`

Click "Deploy"

### Step 6: Run Database Migrations on Production

After first deployment:
```bash
vercel env pull .env.production.local
npm run prisma:migrate -- --skip-generate
npm run db:seed
```

### Step 7: Update Domain

1. Go to Vercel project settings
2. Add your custom domain
3. Update DNS records as instructed

## Production Deployment - Render (Alternative)

### Step 1: Create Render Account
- Go to https://render.com
- Sign up with GitHub

### Step 2: Create New Web Service
1. Go to Dashboard
2. Click "New +"
3. Select "Web Service"
4. Connect GitHub repository

### Step 3: Configure Service

**Name**: agilisium-lms
**Region**: Choose closest to you
**Branch**: main
**Runtime**: Node

**Build Command**:
```
npm install && npm run prisma:migrate && npm run build
```

**Start Command**:
```
npm start
```

### Step 4: Add Environment Variables

In Render Dashboard, add all required environment variables (same as Vercel list above).

### Step 5: Deploy

Click "Create Web Service". Render will automatically deploy and run migrations.

## Database Setup - Neon PostgreSQL

### Step 1: Create Neon Account
1. Go to https://neon.tech
2. Sign up with GitHub
3. Create project

### Step 2: Create Database
1. Go to project dashboard
2. Create new database "agilisium_lms"
3. Copy connection string
4. Update DATABASE_URL in env variables

### Example DATABASE_URL:
```
postgresql://[user]:[password]@[host].neon.tech/agilisium_lms?sslmode=require
```

## Storage Setup - MinIO or Cloudflare R2

### MinIO (Self-hosted)

#### Option 1: Docker
```bash
docker run -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  minio/minio server /minio_data --console-address ":9001"
```

#### Option 2: Direct Installation
See https://min.io/docs/minio/linux/index.html

**Environment Variables**:
```
STORAGE_TYPE=minio
MINIO_ENDPOINT=http://localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=agilisium-lms
MINIO_PUBLIC_URL=http://localhost:9000
```

### Cloudflare R2

1. Go to https://dash.cloudflare.com
2. Create R2 bucket "agilisium-lms"
3. Create API token
4. Get account ID

**Environment Variables**:
```
STORAGE_TYPE=r2
R2_ENDPOINT=https://[account-id].r2.cloudflarestorage.com
R2_ACCESS_KEY=your-key
R2_SECRET_KEY=your-secret
R2_BUCKET=agilisium-lms
```

## Redis Setup - Upstash

1. Go to https://upstash.com
2. Sign up free tier
3. Create Redis database
4. Copy REST URL and token

**Environment Variables**:
```
UPSTASH_REDIS_REST_URL=https://your-endpoint.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token
```

## Email Setup - Gmail with App Password

### Step 1: Enable 2FA
1. Go to https://myaccount.google.com
2. Enable 2-Factor Authentication

### Step 2: Create App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer" (or your device)
3. Generate password
4. Copy the 16-character password

**Environment Variables**:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=16-character-app-password
SMTP_FROM=noreply@agilisium.com
```

## Monitoring & Maintenance

### Database Backups
- **Neon**: Automatic daily backups, 7-day retention
- Set up alerts in Neon dashboard

### Application Monitoring
- **Vercel**: Built-in analytics and logs
- **Render**: Real-time logs available in dashboard

### Health Checks
Monitor these endpoints:
- `https://your-domain.com/api/auth/me` - Authentication
- `https://your-domain.com/api/courses` - Database connectivity

### Log Monitoring
```bash
# Vercel logs
vercel logs --follow

# Render logs
render logs agilisium-lms --follow
```

## Troubleshooting

### Database Connection Issues
```bash
# Test connection
npm run prisma:migrate -- --skip-generate

# Reset migrations (CAUTION: Data loss)
npx prisma migrate reset
```

### Build Failures
```bash
# Clear build cache
rm -rf .next
npm run build

# Check TypeScript
npx tsc --noEmit
```

### Authentication Problems
- Verify NEXTAUTH_SECRET is set
- Verify NEXTAUTH_URL matches domain
- Check email domain is @agilisium.com

### Storage Issues
- Verify bucket exists
- Check credentials and permissions
- Test with MinIO admin interface

### Email Not Sending
- Check SMTP credentials
- Verify app password (not Gmail password)
- Check email logs in database
- Test with `telnet smtp.gmail.com 587`

## Performance Optimization

### Database
- Vercel Analytics shows slow queries
- Use Neon console to check query performance
- Add indexes as needed

### Caching
- Redis caches user and course data
- Configure TTL in constants/index.ts

### CDN
- Vercel automatically serves static files via CDN
- Images are optimized automatically

## Security Hardening

### Production Checklist
- [ ] NEXTAUTH_SECRET is strong (32+ characters)
- [ ] All passwords are strong
- [ ] SSL/TLS enabled (automatic on Vercel)
- [ ] CORS configured if needed
- [ ] Rate limiting implemented
- [ ] Database backups enabled
- [ ] Audit logs reviewed regularly
- [ ] Email notifications working

### Additional Security
```typescript
// Rate limiting example
// Add to API routes
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## Scaling Strategy

### Phase 1 (100-500 employees)
- Current setup with Vercel + Neon + Upstash
- Monitor database performance
- Scale as needed

### Phase 2 (500-2000 employees)
- Consider database read replicas (Neon Business plan)
- Increase Upstash Redis tier
- Implement CDN for videos

### Phase 3 (2000+ employees)
- Dedicated PostgreSQL cluster
- Distributed Redis
- Video streaming service (e.g., Mux, Bunny CDN)
- API rate limiting per tier
- GraphQL API layer

## Support & Contact

For issues or questions:
- Check README.md for feature documentation
- Review API documentation in README.md
- Contact development team

## License
Proprietary - Agilisium Internal Use Only
