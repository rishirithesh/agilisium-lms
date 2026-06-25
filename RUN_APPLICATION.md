# Run Application Guide

## 1. Local Development

### 1.1 Environment setup

Copy the example environment file.

For PowerShell:

```powershell
Copy-Item .env.example .env.local
```

For Git Bash / WSL / macOS / Linux:

```bash
cp .env.example .env.local
```

Open `.env.local` and set valid values for:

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

> Important: the app will fail at runtime if `DATABASE_URL` points to an unreachable database.

### 1.2 Install dependencies

```bash
npm install
```

### 1.3 Prisma and database setup

Generate the Prisma client with:

```bash
npm run prisma:generate
```

Run database migrations:

```bash
npm run prisma:migrate
```

Seed the database:

```bash
npm run db:seed
```

### 1.4 Start the app

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## 2. Production build and startup

### 2.1 Configure production environment

Use a secret store for production values instead of `.env.local`.

Required production values:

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

### 2.2 Build

```bash
npm run build
```

### 2.3 Start

```bash
npm run start
```

## 3. Key notes

- Do not use `npx run prisma:generate`. The correct command is `npm run prisma:generate`.
- If the app logs `PrismaClientInitializationError` and cannot reach your database, confirm `DATABASE_URL` is valid and the database host is accessible.
- If you are using local MinIO storage, make sure the service is running and the bucket exists.
- Use `NODE_ENV=development` locally and `NODE_ENV=production` only for production startup.

## 4. Common Windows troubleshooting

- Use PowerShell or Git Bash instead of `cmd` when running Unix-style commands.
- In PowerShell, use `Copy-Item` or `cp` to duplicate `.env.example`.
- Always run commands from the project root folder: `c:\_Personal_\Internship 1\hiring-tool-v2\agilisium-lms`.

## 5. Validation checklist

1. `npm install`
2. `npm run prisma:generate`
3. `npm run prisma:migrate`
4. `npm run db:seed`
5. `npm run dev`

If the app still fails with a database error, the root cause is environment configuration, not the Next.js code.
