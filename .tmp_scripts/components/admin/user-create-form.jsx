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
exports.UserCreateForm = UserCreateForm;
const react_1 = __importStar(require("react"));
const admin_1 = require("@/actions/admin");
const use_toast_1 = require("@/hooks/use-toast");
const button_1 = require("@/components/ui/button");
const input_1 = require("@/components/ui/input");
const label_1 = require("@/components/ui/label");
const select_1 = require("@/components/ui/select");
const defaultFormState = {
    name: '',
    email: '',
    password: '',
    role: 'COURSE_ADMIN',
};
function UserCreateForm() {
    const { toast } = (0, use_toast_1.useToast)();
    const [formState, setFormState] = (0, react_1.useState)(defaultFormState);
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    const handleChange = (field, value) => {
        setFormState((current) => ({ ...current, [field]: value }));
    };
    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        const result = await (0, admin_1.createUserAccount)({
            name: formState.name,
            email: formState.email,
            password: formState.password,
            role: formState.role,
        });
        setSubmitting(false);
        if (result.error) {
            toast({ title: 'Create Failed', description: result.error, variant: 'destructive' });
        }
        else {
            toast({ title: 'Created', description: result.success });
            setFormState(defaultFormState);
        }
    };
    return (<form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label_1.Label htmlFor="name">Name</label_1.Label>
          <input_1.Input id="name" value={formState.name} onChange={(event) => handleChange('name', event.target.value)} placeholder="Full name" required/>
        </div>

        <div>
          <label_1.Label htmlFor="email">Email</label_1.Label>
          <input_1.Input id="email" type="email" value={formState.email} onChange={(event) => handleChange('email', event.target.value)} placeholder="name@agilisium.com" required/>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label_1.Label htmlFor="password">Password</label_1.Label>
          <input_1.Input id="password" type="password" value={formState.password} onChange={(event) => handleChange('password', event.target.value)} placeholder="Enter a strong password" required/>
        </div>

        <div>
          <label_1.Label htmlFor="role">Role</label_1.Label>
          <select_1.Select value={formState.role} onValueChange={(value) => handleChange('role', value)}>
            <select_1.SelectTrigger id="role" className="w-full">
              <select_1.SelectValue placeholder="Select role"/>
            </select_1.SelectTrigger>
            <select_1.SelectContent>
              <select_1.SelectItem value="COURSE_ADMIN">Course Admin</select_1.SelectItem>
              <select_1.SelectItem value="SESSION_HOST">Session Host</select_1.SelectItem>
              <select_1.SelectItem value="OVERALL_ADMIN">Overall Admin</select_1.SelectItem>
              <select_1.SelectItem value="STUDENT">Student</select_1.SelectItem>
            </select_1.SelectContent>
          </select_1.Select>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button_1.Button type="submit" disabled={submitting}>
          {submitting ? 'Creating…' : 'Create User'}
        </button_1.Button>
      </div>
    </form>);
}
