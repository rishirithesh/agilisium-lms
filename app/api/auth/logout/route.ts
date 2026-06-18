import { auth, signOut } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    await signOut({ redirect: false });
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
