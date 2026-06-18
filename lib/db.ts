import { PrismaClient } from '@prisma/client';
import { getRequiredEnv } from './env';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

getRequiredEnv('DATABASE_URL');

export const db = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;