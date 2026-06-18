# Email OTP Verification & Authentication Improvement - Implementation Guide

## Overview

This document describes the implementation of email OTP verification during account registration and improvements to authentication error handling in the Agilisium LMS.

## Features Implemented

### 1. Email OTP Verification System

#### Database Model (`EmailOTP`)
- **Email**: The user's email address
- **OTP**: Hashed 6-digit verification code
- **ExpiresAt**: OTP expiration timestamp (default: 10 minutes)
- **Verified**: Boolean flag indicating if OTP was successfully verified
- **Attempts**: Counter for failed verification attempts (max: 5)
- **CreatedAt/UpdatedAt**: Timestamps for record tracking

#### OTP Generation & Security
- Random 6-digit codes (100,000 - 999,999)
- Hashed using bcrypt for secure storage (12 salt rounds)
- Automatically expire after 10 minutes
- Maximum 5 failed verification attempts before deletion
- Unique index on email for fast lookups

### 2. Registration Flow with OTP

**User Registration Process:**
1. User enters: Name, Email (@agilisium.com), Password
2. Form validation on client-side
3. System generates OTP and sends to email
4. User enters 6-digit code in verification modal
5. OTP verification with attempt tracking
6. Account creation after successful verification
7. Welcome email sent on successful registration

**Validation Steps:**
- Email format validation
- Domain restriction (@agilisium.com only)
- Password minimum 8 characters
- Password confirmation match
- Account doesn't already exist
- OTP verified before account creation

### 3. Improved Error Handling

#### Authentication Error Messages

**Login Errors:**
- `Invalid email or password` - Credentials don't match
- `No account found` - Email not registered
- `Incorrect password` - Wrong password
- `@agilisium.com domain` - Domain restriction
- `Email and password required` - Missing credentials
- Specific, user-friendly messages instead of generic failures

**Registration Errors:**
- `Email already registered` - Account exists (409 Conflict)
- `Email not verified` - OTP not verified (400)
- `OTP expired` - Verification code expired (400)
- `Too many failed attempts` - Exceeded max attempts (400)
- `Invalid OTP format` - Must be 6 digits (400)

#### API Response Format

All auth endpoints follow consistent format:
```json
{
  "success": boolean,
  "error": "User-friendly error message (if failed)",
  "code": "ERROR_CODE",
  "data": { /* response data */ }
}
```

### 4. OTP API Endpoints

#### Send OTP
**Endpoint:** `POST /api/auth/otp/send`

**Request:**
```json
{
  "email": "user@agilisium.com",
  "name": "John Doe"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "email": "user@agilisium.com",
    "message": "Verification code sent successfully..."
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

#### Verify OTP
**Endpoint:** `POST /api/auth/otp/verify`

**Request:**
```json
{
  "email": "user@agilisium.com",
  "otp": "123456"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "email": "user@agilisium.com",
    "message": "Email verified successfully..."
  }
}
```

### 5. Components & Files

#### New Files Created

1. **Database Model**
   - `prisma/schema.prisma` - Added `EmailOTP` model

2. **Library Functions**
   - `lib/otp.ts` - OTP utilities (generate, hash, verify, create, cleanup)

3. **Email Templates**
   - `lib/email-templates.ts` - Added OTP email templates

4. **API Endpoints**
   - `app/api/auth/otp/send/route.ts` - Send OTP endpoint
   - `app/api/auth/otp/verify/route.ts` - Verify OTP endpoint

5. **UI Components**
   - `components/auth/otp-verification-modal.tsx` - OTP input modal

6. **Background Jobs**
   - `jobs/handlers.ts` - Added `cleanupExpiredOTPs()` function

#### Modified Files

1. **Authentication**
   - `lib/auth.ts` - Enhanced error messages in NextAuth config
   - `app/register/page.tsx` - Updated with OTP verification flow
   - `app/login/page.tsx` - Improved error handling and Suspense boundary

2. **API**
   - `app/api/auth/register/route.ts` - Added OTP verification check

3. **Database**
   - `prisma/migrations/` - Migration for EmailOTP table

## Usage

### User Registration

1. **Navigate to:** `/register`
2. **Enter:** Name, Email, Password
3. **System sends:** OTP to email (5-10 minute expiry)
4. **Enter OTP** in verification modal
5. **Account created** automatically
6. **Redirect to:** `/login` with success message

### User Login

1. **Navigate to:** `/login`
2. **Enter:** Email and Password
3. **Error messages** are specific and helpful
4. **On success:** Redirect based on user role

## Security Considerations

1. **OTP Hashing**: All OTPs hashed with bcrypt before storage
2. **Attempt Limiting**: Maximum 5 failed verification attempts
3. **Expiration**: OTPs automatically expire after 10 minutes
4. **Domain Restriction**: Only @agilisium.com emails allowed
5. **Cleanup**: Expired OTPs automatically deleted by background job
6. **Password Security**: Minimum 8 characters, bcrypt hashing
7. **Email Verification**: Account creation requires verified email
8. **Error Messages**: Generic failure messages avoid information leakage

## Database Migrations

Created migration: `20260618071435_add_email_otp_table`

To apply:
```bash
npx prisma migrate dev
```

## Background Jobs

OTP cleanup runs automatically with other background jobs:
- Runs periodically (configured in job scheduler)
- Deletes all expired OTP records
- Logs number of cleaned records

To run manually:
```bash
npx ts-node jobs/run-jobs.ts
```

## Environment Variables

Required for email functionality:
```
SMTP_HOST=your-smtp-server
SMTP_PORT=2525
SMTP_USER=your-username
SMTP_PASS=your-password
SMTP_FROM=lms-noreply@agilisium.com
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
```

## Error Codes Reference

| Code | HTTP Status | Description |
|------|-------------|-------------|
| INVALID_EMAIL | 400 | Email format invalid |
| INVALID_DOMAIN | 400 | Domain not @agilisium.com |
| INVALID_NAME | 400 | Name not provided |
| EMAIL_EXISTS | 409 | Email already registered |
| EMAIL_SEND_FAILED | 500 | Failed to send OTP |
| INVALID_OTP | 400 | OTP not provided |
| INVALID_OTP_FORMAT | 400 | OTP not 6 digits |
| OTP_VERIFICATION_FAILED | 400 | OTP incorrect/expired |
| EMAIL_NOT_VERIFIED | 400 | Email not verified |
| OTP_EXPIRED | 400 | Verification code expired |
| SERVER_ERROR | 500 | Internal server error |
| VALIDATION_ERROR | 400 | Input validation failed |

## Testing Checklist

- [ ] Register with valid credentials
- [ ] Receive OTP email
- [ ] Enter correct OTP
- [ ] Account created and can login
- [ ] Resend OTP works with cooldown
- [ ] Invalid OTP shows error
- [ ] Expired OTP shows error message
- [ ] Too many attempts locks OTP
- [ ] Login with new account works
- [ ] Login error messages are helpful
- [ ] Wrong password shows specific error
- [ ] Non-existent email shows specific error
- [ ] Invalid domain rejected at registration
- [ ] Password validation enforced
- [ ] Background job cleans up expired OTPs

## Performance Considerations

1. **Database Indexes**
   - Index on `email` for fast lookups
   - Index on `expiresAt` for efficient cleanup queries

2. **Email Delivery**
   - Async email sending (non-blocking)
   - Error handling doesn't fail registration

3. **OTP Generation**
   - Immediate generation (no delays)
   - Bcrypt hashing optimized with salt rounds = 12

4. **Cleanup Job**
   - Runs as background task
   - Efficiently deletes expired records using batch operations

## Future Enhancements

1. SMS-based OTP as alternative
2. Resend limit tracking (e.g., 3 resends max)
3. OTP code format options (numeric only, alphanumeric)
4. Custom OTP expiry configuration per use case
5. Admin dashboard for OTP management
6. Rate limiting for OTP send requests
7. Two-factor authentication (2FA) using OTP
8. Session-based OTP storage option (Redis)

## Support & Troubleshooting

### OTP Not Received
1. Check email spam folder
2. Verify SMTP credentials in .env
3. Check email service logs
4. Resend OTP using "Resend Code" button

### OTP Verification Fails
1. Verify OTP hasn't expired (10 minutes)
2. Check for typos in entered code
3. Use "Resend Code" to get new OTP
4. Check browser console for network errors

### Registration Not Completing
1. Verify email verification successful
2. Check database connection
3. Verify Prisma client generated
4. Check server logs for errors

## References

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Bcrypt Security](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [Nodemailer Documentation](https://nodemailer.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
