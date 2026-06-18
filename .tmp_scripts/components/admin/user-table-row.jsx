'use client';
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserTableRow = UserTableRow;
const react_1 = __importStar(require("react"));
const admin_1 = require("@/actions/admin");
const use_toast_1 = require("@/hooks/use-toast");
const button_1 = require("@/components/ui/button");
const select_1 = require("@/components/ui/select");
const lucide_react_1 = require("lucide-react");
function UserTableRow({ user }) {
    const { toast } = (0, use_toast_1.useToast)();
    const [currentRole, setCurrentRole] = (0, react_1.useState)(user.role);
    const [updating, setUpdating] = (0, react_1.useState)(false);
    const handleRoleChange = async (newRole) => {
        setUpdating(true);
        const res = await (0, admin_1.updateUserRole)({ userId: user.id, role: newRole });
        setUpdating(false);
        if (res.error) {
            toast({ title: 'Operation Failed', description: res.error, variant: 'destructive' });
        }
        else {
            setCurrentRole(newRole);
            toast({ title: 'Role Updated', description: res.success });
        }
    };
    const handleDelete = async () => {
        if (!confirm(`Are you absolutely certain you wish to completely remove the profile for ${user.name}? This will sever all tracking records permanently.`))
            return;
        setUpdating(true);
        const res = await (0, admin_1.deleteUserAccount)(user.id);
        setUpdating(false);
        if (res.error) {
            toast({ title: 'Operation Failed', description: res.error, variant: 'destructive' });
        }
        else {
            toast({ title: 'User Purged', description: res.success });
        }
    };
    return (<tr className="border-b transition hover:bg-slate-50/50">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{user.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{user.email}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
        <select_1.Select value={currentRole} onValueChange={(val) => handleRoleChange(val)} disabled={updating}>
          <select_1.SelectTrigger className="w-[180px]">
            <select_1.SelectValue />
          </select_1.SelectTrigger>
          <select_1.SelectContent>
            <select_1.SelectItem value="STUDENT">Student (Employee)</select_1.SelectItem>
            <select_1.SelectItem value="SESSION_HOST">Session Host</select_1.SelectItem>
            <select_1.SelectItem value="COURSE_ADMIN">Course Admin</select_1.SelectItem>
            <select_1.SelectItem value="OVERALL_ADMIN">Overall Admin</select_1.SelectItem>
          </select_1.SelectContent>
        </select_1.Select>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <button_1.Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={handleDelete} disabled={updating}>
          <lucide_react_1.Trash2 className="h-4 w-4"/>
        </button_1.Button>
      </td>
    </tr>);
}
