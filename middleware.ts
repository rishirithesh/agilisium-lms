import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { Role } from '@prisma/client';

export default auth((req: NextRequest & { auth?: { user?: { role?: Role } } | null }) => {
  const isLoggedIn = !!req.auth?.user;
  const userRole = (req.auth?.user as any)?.role as Role;
  const { nextUrl } = req;

  if (nextUrl.pathname === '/login' || nextUrl.pathname === '/register') {
    if (isLoggedIn) {
      return redirectTo(getHomeRedirect(userRole), req);
    }
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    return redirectTo('/login', req);
  }

  if (nextUrl.pathname.startsWith('/admin') && userRole !== 'OVERALL_ADMIN') {
    return redirectTo(getHomeRedirect(userRole), req);
  }

  if (nextUrl.pathname.startsWith('/course-admin') && !['OVERALL_ADMIN', 'COURSE_ADMIN'].includes(userRole)) {
    return redirectTo(getHomeRedirect(userRole), req);
  }

  if (nextUrl.pathname.startsWith('/session-host') && !['OVERALL_ADMIN', 'COURSE_ADMIN', 'SESSION_HOST'].includes(userRole)) {
    return redirectTo(getHomeRedirect(userRole), req);
  }

  return NextResponse.next();
});

function redirectTo(path: string, req: NextRequest) {
  const host = req.headers.get('host');
  const origin = host ? `${req.nextUrl.protocol}//${host}` : req.nextUrl.origin;
  return NextResponse.redirect(new URL(path, origin));
}

function getHomeRedirect(role: Role): string {
  switch (role) {
    case 'OVERALL_ADMIN':
      return '/admin/dashboard';
    case 'COURSE_ADMIN':
      return '/course-admin/dashboard';
    case 'SESSION_HOST':
      return '/session-host/dashboard';
    default:
      return '/student/dashboard';
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|verify-certificate).*)'],
};