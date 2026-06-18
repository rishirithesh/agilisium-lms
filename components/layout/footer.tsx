import React from 'react';
import Logo from '@/components/ui/logo';

export default function Footer() {
  return (
    <footer className="w-full bg-white/60 border-t border-slate-200 py-3">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between text-sm text-slate-600">
        <div className="flex items-center space-x-3">
          <div className="p-0.5 rounded">
            <Logo size={1} />
          </div>
          <span className="font-medium">Agilisium LMS</span>
        </div>
        <div className="text-xs text-slate-500">© 2026 Agilisium. All rights reserved.</div>
      </div>
    </footer>
  );
}
