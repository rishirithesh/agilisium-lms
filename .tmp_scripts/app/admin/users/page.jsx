"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = AdminUsersPage;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const badge_1 = require("@/components/ui/badge");
const user_create_form_1 = require("@/components/admin/user-create-form");
const user_table_row_1 = require("@/components/admin/user-table-row");
exports.dynamic = 'force-dynamic';
async function AdminUsersPage() {
    const users = await db_1.db.user.findMany({
        orderBy: { createdAt: 'desc' },
    });
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Manage Users</h1>
        <p className="text-sm text-muted-foreground">Review registered internal accounts and assign course admin or session host permissions.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-4 rounded-3xl border bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold">Create Internal User</h2>
            <p className="text-sm text-slate-600">Overall Admins can create new Course Admins, Session Hosts, and additional overall admin accounts.</p>
          </div>
          <user_create_form_1.UserCreateForm />
        </section>

        <section className="space-y-4 rounded-3xl border bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Assigned Roles</h2>
              <p className="text-sm text-slate-600">Update existing roles or remove stale accounts from the platform.</p>
            </div>
            <badge_1.Badge variant="secondary">{users.length} users</badge_1.Badge>
          </div>

          {users.length === 0 ? (<div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">
              No internal users have been created yet.
            </div>) : (<div className="overflow-hidden rounded-3xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-slate-600">Name</th>
                    <th className="px-6 py-3 font-semibold text-slate-600">Email</th>
                    <th className="px-6 py-3 font-semibold text-slate-600">Role</th>
                    <th className="px-6 py-3"/>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {users.map((user) => (<user_table_row_1.UserTableRow key={user.id} user={user}/>))}
                </tbody>
              </table>
            </div>)}
        </section>
      </div>
    </div>);
}
