import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const sessionUser = await auth();
    if (!sessionUser) return new NextResponse('Unauthorized token credential verification', { status: 401 });

    const openCourses = await db.course.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true, thumbnailUrl: true }
    });
    return NextResponse.json(openCourses);
  } catch {
    return new NextResponse('Internal Server Database Exception', { status: 500 });
  }
}