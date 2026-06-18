import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getPaginationParams } from '@/lib/permissions';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const { skip } = getPaginationParams(page, limit);

    const userRole = (session.user as any).role;

    let certificates;
    let total;

    if (userRole === 'STUDENT') {
      [certificates, total] = await Promise.all([
        db.certificate.findMany({
          where: {
            studentId: session.user.id,
            revokedAt: null,
          },
          include: {
            student: true,
            course: true,
          },
          skip,
          take: limit,
          orderBy: { issuedAt: 'desc' },
        }),
        db.certificate.count({
          where: {
            studentId: session.user.id,
            revokedAt: null,
          },
        }),
      ]);
    } else {
      // Admins see all
      [certificates, total] = await Promise.all([
        db.certificate.findMany({
          include: {
            student: true,
            course: true,
          },
          skip,
          take: limit,
          orderBy: { issuedAt: 'desc' },
        }),
        db.certificate.count({}),
      ]);
    }

    return NextResponse.json(
      {
        success: true,
        data: certificates,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Get certificates error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
