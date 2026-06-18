"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AdminLayout;
const react_1 = __importDefault(require("react"));
const auth_1 = require("@/lib/auth");
const role_sidebar_1 = __importDefault(require("@/components/layout/role-sidebar"));
async function AdminLayout({ children, }) {
    const session = await (0, auth_1.auth)();
    return (<div className="flex min-h-screen">
      <role_sidebar_1.default role={session?.user?.role ?? 'OVERALL_ADMIN'}/>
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
    </div>);
}
