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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ProfileRegistrationGateway;
const react_1 = __importStar(require("react"));
const navigation_1 = require("next/navigation");
const auth_1 = require("@/actions/auth");
const link_1 = __importDefault(require("next/link"));
const card_1 = require("@/components/ui/card");
const label_1 = require("@/components/ui/label");
const input_1 = require("@/components/ui/input");
const button_1 = require("@/components/ui/button");
const use_toast_1 = require("@/hooks/use-toast");
const lucide_react_1 = require("lucide-react");
function ProfileRegistrationGateway() {
    const router = (0, navigation_1.useRouter)();
    const { toast } = (0, use_toast_1.useToast)();
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [name, setName] = (0, react_1.useState)('');
    const [email, setEmail] = (0, react_1.useState)('');
    const [password, setPassword] = (0, react_1.useState)('');
    const submitRegistryData = async (e) => {
        e.preventDefault();
        setLoading(true);
        const res = await (0, auth_1.registerEmployee)({ name, email, password });
        setLoading(false);
        if (res.error) {
            toast({ title: 'Registration Blocked', description: res.error, variant: 'destructive' });
        }
        else {
            toast({ title: 'Registry Logged', description: 'Corporate security identity token initialized.' });
            router.push('/login');
        }
    };
    return (<div className="min-h-screen flex items-center justify-center p-4 bg-slate-100">
      <card_1.Card className="w-full max-w-sm shadow-xl bg-white border">
        <card_1.CardHeader className="text-center space-y-1">
          <div className="mx-auto h-10 w-10 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold"><lucide_react_1.UserPlus /></div>
          <card_1.CardTitle className="text-xl">Initialize Platform Identity</card_1.CardTitle>
          <card_1.CardDescription className="text-xs">Bind hardware authentication states to directories.</card_1.CardDescription>
        </card_1.CardHeader>
        <form onSubmit={submitRegistryData}>
          <card_1.CardContent className="space-y-3 text-xs">
            <div className="space-y-1">
              <label_1.Label htmlFor="name">Complete Professional Descriptor</label_1.Label>
              <input_1.Input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required/>
            </div>
            <div className="space-y-1">
              <label_1.Label htmlFor="email">Target Identity Node Mapping Address</label_1.Label>
              <input_1.Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="j.doe@agilisium.com" required/>
            </div>
            <div className="space-y-1">
              <label_1.Label htmlFor="password">Security Credentials Password Frame</label_1.Label>
              <input_1.Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required/>
            </div>
          </card_1.CardContent>
          <card_1.CardFooter className="flex flex-col gap-3 pt-2">
            <button_1.Button type="submit" className="w-full text-xs bg-emerald-600 hover:bg-emerald-700 text-white" disabled={loading}>{loading ? 'Writing Core Tokens...' : 'Submit Profile Ingestion Parameters'}</button_1.Button>
            <p className="text-[11px] text-center text-muted-foreground">Identity vectors initialized? <link_1.default href="/login" className="text-primary hover:underline font-semibold">Secure Entry Gateway</link_1.default></p>
          </card_1.CardFooter>
        </form>
      </card_1.Card>
    </div>);
}
