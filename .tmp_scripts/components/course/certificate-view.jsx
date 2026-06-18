'use client';
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CertificateView = CertificateView;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
const button_1 = require("@/components/ui/button");
function CertificateView({ recipientName, courseName, code, issuedAt }) {
    const triggerPrintWindow = () => {
        if (typeof window !== 'undefined')
            window.print();
    };
    return (<div className="space-y-4 max-w-3xl mx-auto print:p-0">
      <div className="flex justify-end print:hidden">
        <button_1.Button onClick={triggerPrintWindow} variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
          <lucide_react_1.Printer className="h-4 w-4"/> Print/Export Reference Document
        </button_1.Button>
      </div>

      <div className="bg-white border-8 border-double border-slate-200 p-12 rounded-lg relative overflow-hidden shadow-sm aspect-[1.414/1] flex flex-col justify-between items-center text-center selection:bg-indigo-50 selection:text-indigo-900">
        <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-50/40 rounded-full blur-3xl pointer-events-none"/>
        <div className="absolute bottom-0 left-0 h-40 w-40 bg-emerald-50/40 rounded-full blur-3xl pointer-events-none"/>

        <div className="flex flex-col items-center gap-2">
          <div className="h-12 w-12 rounded-full bg-indigo-50 border flex items-center justify-center text-indigo-600 mb-2">
            <lucide_react_1.Award className="h-6 w-6"/>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-slate-900">Certificate of Completion</h1>
          <p className="text-[10px] tracking-widest font-bold uppercase text-muted-foreground">Agilisium Learning Management System</p>
        </div>

        <div className="my-6 space-y-2">
          <p className="text-xs italic text-slate-500">This documentation token officially confirms that</p>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight underline decoration-indigo-500 decoration-2 underline-offset-4">{recipientName}</h2>
          <p className="text-xs italic text-slate-500 max-w-md mx-auto pt-1">
            has successfully completed all required training modules, course assignments, and passed the final competency assessment for
          </p>
          <h3 className="text-base font-bold text-slate-900 pt-2 tracking-wide font-mono bg-slate-50 border rounded px-3 py-1 w-max mx-auto">{courseName}</h3>
        </div>

        <div className="w-full border-t border-slate-100 pt-6 flex justify-between items-end text-left text-[11px] font-medium text-muted-foreground">
          <div className="space-y-1">
            <p className="uppercase tracking-wider text-[9px] font-bold text-slate-400">Verification Ledger Code</p>
            <p className="font-mono text-indigo-600 font-bold uppercase tracking-tight flex items-center gap-1">
              <lucide_react_1.ShieldCheck className="h-3.5 w-3.5 text-indigo-500"/> {code}
            </p>
          </div>
          <div className="text-right space-y-1">
            <p className="uppercase tracking-wider text-[9px] font-bold text-slate-400">Authorization Date</p>
            <p className="text-slate-800 font-semibold">{issuedAt}</p>
          </div>
        </div>
      </div>
    </div>);
}
