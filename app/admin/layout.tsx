import React from 'react';
import { auth } from '@/lib/auth';
import RoleSidebar from '@/components/layout/role-sidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen">
      <RoleSidebar role={(session?.user as any)?.role ?? 'OVERALL_ADMIN'} />
      <div className="flex-1 pl-64 bg-slate-50 min-h-screen">
        <header className="h-16 border-b bg-white flex items-center justify-end px-8 sticky top-0 z-20 shadow-sm">
          <div className="text-xs bg-primary/10 text-primary font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Overall Admin Account
          </div>
        </header>
        <main className="p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}