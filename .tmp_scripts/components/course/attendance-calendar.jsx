"use client";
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
exports.AttendanceCalendar = AttendanceCalendar;
const React = __importStar(require("react"));
const lucide_react_1 = require("lucide-react");
const utils_1 = require("@/lib/utils");
function AttendanceCalendar({ records }) {
    const [currentDate, setCurrentDate] = React.useState(new Date());
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const recordMap = React.useMemo(() => {
        return new Map(records.map(r => [r.date, r.status]));
    }, [records]);
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    return (<div className="p-4 border rounded-xl bg-card shadow-sm max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">{monthNames[month]} {year}</h3>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="p-1.5 border rounded hover:bg-accent"><lucide_react_1.ChevronLeft className="h-4 w-4"/></button>
          <button onClick={nextMonth} className="p-1.5 border rounded hover:bg-accent"><lucide_react_1.ChevronRight className="h-4 w-4"/></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground mb-2">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => <div key={d}>{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDayIndex }).map((_, i) => (<div key={`empty-\${i}`}/>))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `\${year}-\${String(month + 1).padStart(2, "0")}-\&{String(day).padStart(2, "0")}`;
            const status = recordMap.get(dateStr);
            return (<div key={day} className={(0, utils_1.cn)("h-9 flex flex-col items-center justify-center rounded-md text-sm font-medium relative border border-transparent", status === "present" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", status === "absent" && "bg-destructive/10 text-destructive border-destructive/20", status === "late" && "bg-amber-500/10 text-amber-600 border-amber-500/20", !status && "hover:bg-accent")}>
              {day}
              <div className="absolute bottom-1 flex gap-0.5">
                {status === "present" && <span className="h-1 w-1 bg-emerald-500 rounded-full"/>}
                {status === "absent" && <span className="h-1 w-1 bg-destructive rounded-full"/>}
                {status === "late" && <span className="h-1 w-1 bg-amber-500 rounded-full"/>}
              </div>
            </div>);
        })}
      </div>
    </div>);
}
