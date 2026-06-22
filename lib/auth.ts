export const runtime = 'nodejs';
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { db } from '@/lib/db';
import * as bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { normalizeEmail } from '@/lib/utils';

// Define error codes for better error handling on frontend
export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: 'Invalid email or password. Please check and try again.',
  USER_NOT_FOUND: 'No account found with this email address.',
  INVALID_PASSWORD: 'Incorrect password. Please try again.',
  INVALID_EMAIL_DOMAIN: 'Access restricted to @agilisium.com domain accounts only.',
  INVALID_EMAIL_FORMAT: 'Please provide a valid email address.',
  CREDENTIALS_REQUIRED: 'Email and password are required.',
  SERVER_ERROR: 'An error occurred during authentication. Please try again later.',
  UNAUTHORIZED: 'You do not have permission to access this resource.',
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Validate that credentials exist
        if (!credentials?.email || !credentials?.password) {
          throw new Error(AUTH_ERROR_CODES.CREDENTIALS_REQUIRED);
        }

        const email = credentials.email as string;
        const password = credentials.password as string;
        const normalizedEmail = normalizeEmail(email);

        // Validate email format
        if (!normalizedEmail.includes('@')) {
          throw new Error(AUTH_ERROR_CODES.INVALID_EMAIL_FORMAT);
        }

        // Validate email domain
        if (!normalizedEmail.endsWith('@agilisium.com')) {
          throw new Error(AUTH_ERROR_CODES.INVALID_EMAIL_DOMAIN);
        }

        // Find user by email
        let user;
        try {
          user = await db.user.findUnique({
            where: { email: normalizedEmail },
          });
        } catch (dbError) {
          console.error('Database error during user lookup:', dbError);
          throw new Error(AUTH_ERROR_CODES.SERVER_ERROR);
        }

        // Check if user exists
        if (!user) {
          console.error(`Credentials authorize: no user found for ${normalizedEmail}`);
          throw new Error(AUTH_ERROR_CODES.USER_NOT_FOUND);
        }

        // Verify password
        let isPasswordValid = false;
        try {
          isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        } catch (bcryptError) {
          console.error('Password verification error:', bcryptError);
          throw new Error(AUTH_ERROR_CODES.SERVER_ERROR);
        }

        if (!isPasswordValid) {
          throw new Error(AUTH_ERROR_CODES.INVALID_PASSWORD);
        }

        // Return user object with all necessary properties
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role as Role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role as Role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60, // 1 hour
  },
  jwt: {
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
});