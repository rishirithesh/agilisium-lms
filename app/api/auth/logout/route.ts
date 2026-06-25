import { auth, signOut } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    // Use NextAuth signOut server action to clear session/cookies.
    // Call with no options so it performs sign-out without attempting a redirect here.
    await signOut();
    return NextResponse.json(
      { success: true, message: 'Logged out successfully' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to logout' },
      { status: 500 },
    );
  }
}
