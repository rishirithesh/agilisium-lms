"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = CertificateValidationGateway;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const card_1 = require("@/components/ui/card");
const lucide_react_1 = require("lucide-react");
const date_fns_1 = require("date-fns");
exports.dynamic = 'force-dynamic';
async function CertificateValidationGateway({ params }) {
    const { code: tokenCode } = await params;
    const credential = await db_1.db.certificate.findFirst({
        where: { uniqueCode: tokenCode, revokedAt: null },
        include: {
            student: true,
            course: true,
        }
    });
    return (<div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="max-w-xl w-full">
        {credential ? (<card_1.Card className="border-t-8 border-t-emerald-600 bg-white shadow-xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 h-32 w-32 bg-emerald-50 rounded-full flex items-center justify-center opacity-40 select-none pointer-events-none">
              <lucide_react_1.ShieldCheck className="h-16 w-16 text-emerald-600"/>
            </div>
            
            <card_1.CardHeader className="text-center pb-4 border-b">
              <div className="mx-auto h-12 w-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-2 shadow-inner">
                <lucide_react_1.ShieldCheck className="h-6 w-6"/>
              </div>
              <card_1.CardTitle className="text-xl font-bold text-slate-900 tracking-tight">Authenticity Verification Confirmed</card_1.CardTitle>
              <card_1.CardDescription className="text-xs font-mono font-semibold text-emerald-700 tracking-wider uppercase mt-1">
                Ref Code ID Ledger Node: {tokenCode}
              </card_1.CardDescription>
            </card_1.CardHeader>

            <card_1.CardContent className="pt-6 space-y-4 text-xs font-medium text-slate-700">
              <div className="flex items-start gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <lucide_react_1.User className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"/>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wide">Validated Recipient Employee</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">{credential.student.name}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">{credential.student.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <lucide_react_1.BookOpen className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"/>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wide">Accredited Specialization Course Target</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">{credential.course.name}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{credential.course.description}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <lucide_react_1.Calendar className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"/>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wide">Authorization Timestamp Event Logged</p>
                  <p className="font-bold text-slate-900 mt-0.5">{(0, date_fns_1.format)(new Date(credential.issuedAt), 'PPPP')}</p>
                </div>
              </div>
            </card_1.CardContent>

            <card_1.CardFooter className="bg-emerald-600 text-white p-3 text-center justify-center font-bold tracking-wide text-[10px] uppercase rounded-b-xl select-none">
              Agilisium Cryptographic Credentials Directory Signed Root Asset
            </card_1.CardFooter>
          </card_1.Card>) : (<card_1.Card className="border-t-8 border-t-rose-600 bg-white shadow-xl">
            <card_1.CardHeader className="text-center pb-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-2">
                <lucide_react_1.AlertTriangle className="h-6 w-6"/>
              </div>
              <card_1.CardTitle className="text-xl font-bold text-slate-900 tracking-tight">Verification Exception Fault</card_1.CardTitle>
              <card_1.CardDescription className="text-xs text-muted-foreground tracking-wide mt-1">
                The targeted record signature hash code <span className="font-mono text-rose-600 font-bold uppercase">{tokenCode}</span> was not resolved within database structures.
              </card_1.CardDescription>
            </card_1.CardHeader>
            <card_1.CardContent className="text-center text-xs text-slate-500 font-medium pb-6 px-6">
              This signature is either completely invalid, forged, or has been revoked by platform infrastructure personnel. Verify that the URL lookup parameters accurately reflect the token printed on the document asset.
            </card_1.CardContent>
          </card_1.Card>)}
      </div>
    </div>);
}
