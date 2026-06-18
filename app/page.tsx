import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

export default async function IndexPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const userRole = (session.user as any).role as Role;

  switch (userRole) {
    case 'OVERALL_ADMIN':
      redirect('/admin/dashboard');
    case 'COURSE_ADMIN':
      redirect('/course-admin/dashboard');
    case 'SESSION_HOST':
      redirect('/session-host/dashboard');
    case 'STUDENT':
    default:
      redirect('/student/dashboard');
  }
}