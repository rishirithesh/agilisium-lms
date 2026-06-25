import React from 'react';
import Link from 'next/link';
import { auth, signOut } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Role } from '@prisma/client';
import { LayoutDashboard, BookOpen, FileCheck, Award, PlusCircle, Users, BarChart3, Calendar, FileText, Settings, Radio, ClipboardSignature, User as UserIcon, LogOut } from 'lucide-react';

type SidebarItem = {
  href: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

type SidebarConfig = {
  brandLetter: string;
  brandLabel: string;
  accentClass: string;
  items: SidebarItem[];
};

const roleSidebarConfig: Record<Role, SidebarConfig> = {
  OVERALL_ADMIN: {
    brandLetter: 'A',
    brandLabel: 'LMS Admin',
    accentClass: 'bg-primary',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/users', label: 'Manage Users', icon: Users },
      { href: '/admin/courses', label: 'Courses', icon: BookOpen },
      { href: '/admin/attendance', label: 'Attendance', icon: Calendar },
      { href: '/admin/reports', label: 'Reports Export', icon: FileText },
      { href: '/admin/certificates', label: 'Certificates', icon: Award },
      { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { href: '/admin/settings', label: 'Platform Settings', icon: Settings },
      { href: '/admin/profile', label: 'Identity Profile', icon: UserIcon },
    ],
  },
  COURSE_ADMIN: {
    brandLetter: 'C',
    brandLabel: 'Course Admin',
    accentClass: 'bg-indigo-600',
    items: [
      { href: '/course-admin/dashboard', label: 'Overview', icon: LayoutDashboard },
      { href: '/course-admin/courses/create', label: 'Create Course', icon: PlusCircle },
      { href: '/course-admin/attendance', label: 'Attendance Audit', icon: Calendar },
      { href: '/course-admin/assessments/review', label: 'Evaluate Script', icon: FileCheck },
      { href: '/course-admin/certificates', label: 'Certificates', icon: Award },
      { href: '/course-admin/profile', label: 'Identity Profile', icon: UserIcon },
    ],
  },
  SESSION_HOST: {
    brandLetter: 'H',
    brandLabel: 'Session Host',
    accentClass: 'bg-emerald-600',
    items: [
      { href: '/session-host/dashboard', label: 'Workspace Control', icon: LayoutDashboard },
      { href: '/session-host/upload-video', label: 'Broadcast VOD Sync', icon: Radio },
      { href: '/session-host/attendance/upload', label: 'Attendance', icon: ClipboardSignature },
      { href: '/session-host/profile', label: 'Identity Profile', icon: UserIcon },
    ],
  },
  STUDENT: {
    brandLetter: 'S',
    brandLabel: 'Learner Profile',
    accentClass: 'bg-blue-600',
    items: [
      { href: '/student/dashboard', label: 'Trainee Console', icon: LayoutDashboard },
      { href: '/student/courses', label: 'Catalog Pathways', icon: BookOpen },
      { href: '/student/profile', label: 'Identity Profile', icon: UserIcon },
    ],
  },
};

async function getSessionUserName() {
  const session = await auth();
  return {
    name: session?.user?.name ?? 'Unknown user',
    email: session?.user?.email ?? '',
    role: (session?.user as any)?.role ?? 'STUDENT',
  };
}

export default async function RoleSidebar({ role }: { role: Role }) {
  const config = roleSidebarConfig[role];
  const sessionUser = await getSessionUserName();

  return (
    <aside className="w-64 border-r bg-white p-6 shadow-sm flex flex-col justify-between fixed h-full z-10">
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center rounded-lg">
            <img src="/favicon.ico" alt="Agilisium" className="h-8 w-8" />
          </div>
          <span className="font-bold text-lg tracking-tight">{config.brandLabel}</span>
        </div>

        <nav className="space-y-1">
          {config.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t pt-4 space-y-3">
        <div className="px-2">
          <p className="text-sm font-semibold truncate">{sessionUser.name}</p>
          <p className="text-xs text-muted-foreground truncate">{sessionUser.role}</p>
        </div>
        <form
          action={async () => {
            'use server';
            // Clear the session by calling signOut with redirect.
            // Return the signOut result so the action can follow the redirect.
            return await signOut({ redirectTo: '/login' });
          }}
        >
          <Button variant="ghost" className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </form>
      </div>
    </aside>
  );
}
