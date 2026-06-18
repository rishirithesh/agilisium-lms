"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CourseAdminLayout;
const react_1 = __importDefault(require("react"));
const auth_1 = require("@/lib/auth");
const role_sidebar_1 = __importDefault(require("@/components/layout/role-sidebar"));
async function CourseAdminLayout({ children, }) {
    const session = await (0, auth_1.auth)();
    return (<div className="flex min-h-screen">
      <role_sidebar_1.default role={session?.user?.role ?? 'COURSE_ADMIN'}/>
      <div className="flex-1 pl-64 bg-slate-50 min-h-screen">
        <main className="p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>);
}
