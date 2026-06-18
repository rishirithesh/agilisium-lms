import React from 'react';
import { auth } from '@/lib/auth';
import RoleSidebar from '@/components/layout/role-sidebar';

export default async function SessionHostLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen">
      <RoleSidebar role={(session?.user as any)?.role ?? 'SESSION_HOST'} />
      <div className="flex-1 pl-64 bg-slate-50 min-h-screen">
        <main className="p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}

