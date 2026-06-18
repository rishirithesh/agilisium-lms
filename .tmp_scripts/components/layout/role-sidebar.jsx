"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RoleSidebar;
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
const auth_1 = require("@/lib/auth");
const button_1 = require("@/components/ui/button");
const lucide_react_1 = require("lucide-react");
const roleSidebarConfig = {
    OVERALL_ADMIN: {
        brandLetter: 'A',
        brandLabel: 'LMS Admin',
        accentClass: 'bg-primary',
        items: [
            { href: '/admin/dashboard', label: 'Dashboard', icon: lucide_react_1.LayoutDashboard },
            { href: '/admin/users', label: 'Manage Users', icon: lucide_react_1.Users },
            { href: '/admin/courses', label: 'Courses', icon: lucide_react_1.BookOpen },
            { href: '/admin/attendance', label: 'Attendance', icon: lucide_react_1.Calendar },
            { href: '/admin/reports', label: 'Reports Export', icon: lucide_react_1.FileText },
            { href: '/admin/certificates', label: 'Certificates', icon: lucide_react_1.Award },
            { href: '/admin/analytics', label: 'Analytics', icon: lucide_react_1.BarChart3 },
            { href: '/admin/settings', label: 'Platform Settings', icon: lucide_react_1.Settings },
            { href: '/admin/profile', label: 'Identity Profile', icon: lucide_react_1.User },
        ],
    },
    COURSE_ADMIN: {
        brandLetter: 'C',
        brandLabel: 'Course Engine',
        accentClass: 'bg-indigo-600',
        items: [
            { href: '/course-admin/dashboard', label: 'Overview', icon: lucide_react_1.LayoutDashboard },
            { href: '/course-admin/courses/create', label: 'Create Course', icon: lucide_react_1.PlusCircle },
            { href: '/course-admin/attendance', label: 'Attendance Audit', icon: lucide_react_1.Calendar },
            { href: '/course-admin/assessments/review', label: 'Evaluate Script', icon: lucide_react_1.FileCheck },
            { href: '/course-admin/certificates', label: 'Certificates', icon: lucide_react_1.Award },
            { href: '/course-admin/profile', label: 'Identity Profile', icon: lucide_react_1.User },
        ],
    },
    SESSION_HOST: {
        brandLetter: 'H',
        brandLabel: 'Host Terminal',
        accentClass: 'bg-emerald-600',
        items: [
            { href: '/session-host/dashboard', label: 'Workspace Control', icon: lucide_react_1.LayoutDashboard },
            { href: '/session-host/upload-video', label: 'Broadcast VOD Sync', icon: lucide_react_1.Radio },
            { href: '/session-host/attendance/upload', label: 'Attendance', icon: lucide_react_1.ClipboardSignature },
            { href: '/session-host/profile', label: 'Identity Profile', icon: lucide_react_1.User },
        ],
    },
    STUDENT: {
        brandLetter: 'S',
        brandLabel: 'Learner Profile',
        accentClass: 'bg-blue-600',
        items: [
            { href: '/student/dashboard', label: 'Trainee Console', icon: lucide_react_1.LayoutDashboard },
            { href: '/student/courses', label: 'Catalog Pathways', icon: lucide_react_1.BookOpen },
            { href: '/student/profile', label: 'Identity Profile', icon: lucide_react_1.User },
        ],
    },
};
async function getSessionUserName() {
    const session = await (0, auth_1.auth)();
    return {
        name: session?.user?.name ?? 'Unknown user',
        email: session?.user?.email ?? '',
        role: session?.user?.role ?? 'STUDENT',
    };
}
async function RoleSidebar({ role }) {
    const config = roleSidebarConfig[role];
    const sessionUser = await getSessionUserName();
    return (<aside className="w-64 border-r bg-white p-6 shadow-sm flex flex-col justify-between fixed h-full z-10">
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <div className={`h-8 w-8 rounded-lg ${config.accentClass} flex items-center justify-center text-white font-bold text-lg`}>
            {config.brandLetter}
          </div>
          <span className="font-bold text-lg tracking-tight">{config.brandLabel}</span>
        </div>

        <nav className="space-y-1">
          {config.items.map((item) => (<link_1.default key={item.href} href={item.href} className="flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 transition">
              <item.icon className="h-4 w-4"/>
              <span>{item.label}</span>
            </link_1.default>))}
        </nav>
      </div>

      <div className="border-t pt-4 space-y-3">
        <div className="px-2">
          <p className="text-sm font-semibold truncate">{sessionUser.name}</p>
          <p className="text-xs text-muted-foreground truncate">{sessionUser.role}</p>
        </div>
        <form action={async () => {
            'use server';
            await (0, auth_1.signOut)({ redirectTo: '/login' });
        }}>
          <button_1.Button variant="ghost" className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive">
            <lucide_react_1.User className="mr-2 h-4 w-4"/> Sign Out
          </button_1.Button>
        </form>
      </div>
    </aside>);
}
