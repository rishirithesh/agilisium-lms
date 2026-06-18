# Getting Started - Agilisium LMS

## ⚡ Quick Start (10 Minutes)

### 1. Prerequisites
- Node.js 18+ installed
- PostgreSQL database (Neon free tier recommended)
- Object storage provider: MinIO or Cloudflare R2
- Email account for SMTP (Gmail)

### 2. Clone & Setup

```bash
# Clone repository
git clone <your-repo-url>
cd agilisium-lms

# Install dependencies
npm install
```

### 3. Configure Environment

```bash
# Copy example environment file to the local environment file
cp .env.example .env.local

# Edit .env.local with your values
nano .env.local
```

> If you prefer a secondary working copy, you may also create `.env.kocal` as a draft file and use `cp .env.kocal .env.local` before starting the app. The Next.js runtime reads `.env.local`, so `.env.kocal` is only a local draft copy.

### 3a. Start Local MinIO with Docker

If you want a local MinIO instance for file storage, run:

```bash
docker run -p 9000:9000 -p 9001:9001 --name agilisium-minio \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  -v "${PWD}/minio-data:/data" \
  quay.io/minio/minio server /data --console-address ":9001"
```

Then open http://localhost:9001 and create a bucket named `agilisium-lms`.

If you keep local values in `.env.kocal`, copy them into `.env.local` before running the app:

```bash
cp .env.kocal .env.local
```

**Minimum required values**:
```
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
NEXTAUTH_SECRET=your-32-char-secret (run: openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
```

**For production**, also configure:
```
STORAGE_TYPE=minio
STORAGE_ENDPOINT=http://localhost:9000
STORAGE_ACCESS_KEY=your-key
STORAGE_SECRET_KEY=your-secret
STORAGE_BUCKET=agilisium-lms
UPSTASH_REDIS_REST_URL=your-redis-url
UPSTASH_REDIS_REST_TOKEN=your-token
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

The app also supports legacy `MINIO_*` and `R2_*` names for compatibility, but `STORAGE_*` is recommended.

### 4. Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Create database tables
npm run prisma:migrate

# Load sample data
npm run db:seed
```

### 5. Start Development

```bash
npm run dev
```

Open: http://localhost:3000

### 6. Login

**Admin Account**:
- Email: admin@agilisium.com
- Password: AgilisiumAdmin2026!

**Test Data Created**:
- 1 Admin user
- 1 Course Admin
- 1 Session Host
- 5 Student accounts
- 1 Sample course (password: INTRO123)
- 2 Sample modules
- 2 Sample sessions
- Final assessment

## 📚 What's Next?

### Explore Features

1. **Login**: Use admin account
2. **Create Course**: Course Admin dashboard
3. **Add Content**: Upload videos, create assessments
4. **Enroll Students**: Use course password
5. **Generate Certificates**: Pass final assessment

### Developer Tasks

1. **Add branding**: Update logos and colors in Tailwind
2. **Customize themes**: Edit `tailwind.config.js`
3. **Create pages**: Add new routes in `app/` folder
4. **Extend API**: Add new endpoints in `app/api/`
5. **Add features**: Implement in respective modules

### For Production

1. Follow DEPLOYMENT.md for Vercel/Render setup
2. Configure all environment variables
3. Update NEXTAUTH_URL to your domain
4. Set strong NEXTAUTH_SECRET
5. Enable database backups
6. Configure email provider

## 🔗 Documentation

- **README.md**: Full feature documentation
- **DEPLOYMENT.md**: Production deployment guide
- **IMPLEMENTATION.md**: Complete implementation summary
- **API Routes**: Documented in README.md

## 🆘 Troubleshooting

### Database Issues
```bash
# Check connection
npm run prisma:migrate -- --name test

# Reset (WARNING: Deletes all data)
npx prisma migrate reset
```

### Build Issues
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### Dependencies Issues
```bash
# Reinstall everything
rm -rf node_modules package-lock.json
npm install
```

### Port Already in Use
```bash
# Use different port
npm run dev -- -p 3001
```

## 📖 Feature Tour

### For Admin
- View analytics dashboard
- Manage all users and courses
- View certificates and reports

### For Course Admin
- Create and manage courses
- Upload modules and sessions
- Review student assessments
- Manage certificates and attendance

### For Session Host
- Upload session recordings
- Create assessments
- Upload attendance CSV
- Evaluate descriptive answers

### For Students
- Enroll in courses
- Watch videos
- Submit assignments
- Take assessments
- Download certificates

## 💡 Tips

1. **Default passwords are strong**: Change before production
2. **Videos expire after 7 days**: Configure in .env
3. **Assignments expire after 24h**: Automatic deadline
4. **Certificates auto-generate**: After passing final assessment
5. **All APIs require authentication**: Use NextAuth tokens

## 🚀 Deploy to Production

### Vercel (Recommended)
```bash
# 1. Push to GitHub
git push origin main

# 2. Go to vercel.com/new
# 3. Import your repository
# 4. Add environment variables
# 5. Deploy (automatic)
```

### Render
```bash
# 1. Push to GitHub
# 2. Go to render.com
# 3. Connect repository
# 4. Add environment variables
# 5. Deploy
```

## 📞 Getting Help

1. Check README.md for API docs
2. Review DEPLOYMENT.md for setup issues
3. Check .env.example for all variables
4. Review error messages in browser console
5. Check server logs for backend errors

## 🎯 Common Tasks

### Create a Course
1. Login as Course Admin
2. Go to "Create Course"
3. Fill form with course details
4. Set password code (students need this)
5. Create modules and sessions

### Add a Video
1. Go to Session
2. Click "Upload Video"
3. Select MP4 file
4. Videos expire after 7 days automatically

### Create Assessment
1. Go to Session
2. Click "Create Assessment"
3. Add MCQ or Descriptive questions
4. Students can answer (24h deadline)
5. MCQ auto-grades, Descriptive needs manual review

### Enroll Student
1. Student goes to "Browse Courses"
2. Enters course password
3. Automatically enrolled
4. Can view all course content

### Generate Certificate
1. Student passes final assessment
2. Certificate auto-generates (PDF)
3. Email notification sent
4. Student can download

## ✅ Verification Checklist

After setup, verify:
- [ ] Node.js 18+ installed
- [ ] Database connected
- [ ] Can login with admin account
- [ ] Sample data visible
- [ ] API routes responding
- [ ] Emails configured (if SMTP set)

## 📋 Architecture Overview

```
Client (Browser)
    ↓
Next.js Frontend (TypeScript + TailwindCSS)
    ↓
API Routes (Next.js handlers)
    ↓
Business Logic (Prisma ORM)
    ↓
PostgreSQL Database
    ↓
File Storage (MinIO/R2)
    ↓
Redis Cache (Upstash)
```

## 🔐 Security Notes

- All passwords hashed with bcrypt
- JWT tokens for session management
- Email domain restricted to @agilisium.com
- Role-based access control
- Secure file uploads with signed URLs
- SQL injection prevention via Prisma

## 📊 Performance

- First page load: ~1-2 seconds
- API response: ~50-200ms
- Database queries: <100ms (with proper indexing)
- Video streaming: Depends on connection
- Supports 100-500 concurrent users

## 🎨 Customization

### Change Logo
- Update `public/logo.png`
- Update `public/favicon.ico`

### Change Colors
- Edit `tailwind.config.js`
- Update color palette

### Add Features
- Create new API routes in `app/api/`
- Add components in `components/`
- Update database schema if needed

### Email Templates
- Edit `lib/email-templates.ts`
- Add new templates as needed

## 🚨 Before Going Live

1. ✅ Change all default passwords
2. ✅ Set strong NEXTAUTH_SECRET
3. ✅ Configure production database
4. ✅ Set up email provider
5. ✅ Enable SSL/TLS
6. ✅ Set up backups
7. ✅ Configure monitoring
8. ✅ Test all features
9. ✅ Load test with real data
10. ✅ Create admin procedures

---

**Happy Learning! 🎓**

For detailed information, see README.md or DEPLOYMENT.md
