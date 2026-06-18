import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const sessionUser = await auth();
    if (!sessionUser || !['OVERALL_ADMIN', 'SESSION_HOST'].includes((sessionUser.user as any)?.role)) {
      return new NextResponse('Unauthorized authentication vector', { status: 401 });
    }

    const hostId = (sessionUser.user as any).id;
    const sessions = await db.session.findMany({
      where: { hostId },
      orderBy: { date: 'desc' },
      include: { module: { include: { course: true } } }
    });

    const standardMappedPayload = sessions.map(s => ({ id: s.id, title: s.title, courseName: s.module.course.name }));
    return NextResponse.json(standardMappedPayload);
  } catch {
    return new NextResponse('Internal pipeline telemetry lookup fault', { status: 500 });
  }
}