import React from 'react';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { ProfilePageContent } from '@/components/profile/profile-page';

export const dynamic = 'force-dynamic';

export default async function SessionHostProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      courseEnrollments: { include: { course: true } },
      achievements: { include: { course: true } },
      hostedSessions: {
        include: {
            module: {
              include: { course: true }
            }
        },
      },
    },
  });

  if (!user) {
    redirect('/login');
  }

  return <ProfilePageContent user={user as any} />;
}
