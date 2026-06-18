"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = SessionHostDashboardControl;
const react_1 = __importDefault(require("react"));
const db_1 = require("@/lib/db");
const auth_1 = require("@/lib/auth");
const link_1 = __importDefault(require("next/link"));
const card_1 = require("@/components/ui/card");
const button_1 = require("@/components/ui/button");
const lucide_react_1 = require("lucide-react");
const date_fns_1 = require("date-fns");
exports.dynamic = 'force-dynamic';
async function SessionHostDashboardControl() {
    const sessionUser = await (0, auth_1.auth)();
    const userId = sessionUser?.user?.id;
    const tasks = await db_1.db.session.findMany({
        where: { hostId: userId },
        orderBy: { date: 'asc' },
        include: {
            course: true,
            video: true,
            attendance: true,
        }
    });
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Instructor Control Desk</h1>
        <p className="text-sm text-muted-foreground">Manage synchronizations, upload analytical VOD tracks, and log attendee compliance manifests.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map((sess) => (<card_1.Card key={sess.id} className="flex flex-col justify-between">
            <card_1.CardHeader className="pb-3">
              <span className="text-[10px] font-bold tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-200 w-max px-2 py-0.5 rounded uppercase mb-1">
                {sess.course.name}
              </span>
              <card_1.CardTitle className="text-base line-clamp-1">{sess.title}</card_1.CardTitle>
              <card_1.CardDescription className="text-xs line-clamp-2">{sess.description}</card_1.CardDescription>
            </card_1.CardHeader>
            <card_1.CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <lucide_react_1.CalendarRange className="h-3.5 w-3.5 text-slate-400"/>
                <span>{(0, date_fns_1.format)(new Date(sess.date), 'PPPP p')}</span>
              </div>
              
              <div className="flex flex-col gap-1 text-[11px] font-medium pt-2 border-t">
                <div className="flex justify-between">
                  <span className="text-slate-500">Video Asset Stream:</span>
                  {sess.video ? (<span className="text-emerald-600 font-bold">ONLINE_VOD_LOCKED</span>) : (<span className="text-rose-600 font-bold">MISSING_UPLOADS</span>)}
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Attendance Logged:</span>
                  {sess.attendance.length > 0 ? (<span className="text-emerald-600 font-bold">{sess.attendance.length} staff records</span>) : (<span className="text-amber-600 font-bold">PENDING_REGISTER</span>)}
                </div>
              </div>
            </card_1.CardContent>
            <div className="p-3 bg-slate-50 border-t flex gap-2 rounded-b-xl">
              <button_1.Button asChild size="sm" variant="outline" className="w-full text-xs">
                <link_1.default href="/session-host/upload-video">
                  <lucide_react_1.Video className="mr-1 h-3.5 w-3.5"/> Synchronize Stream
                </link_1.default>
              </button_1.Button>
              <button_1.Button asChild size="sm" variant="outline" className="w-full text-xs">
                <link_1.default href="/session-host/attendance/upload">
                  <lucide_react_1.ClipboardPlus className="mr-1 h-3.5 w-3.5"/> Attendance
                </link_1.default>
              </button_1.Button>
            </div>
          </card_1.Card>))}

        {tasks.length === 0 && (<div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center text-xs text-muted-foreground">
            No instructional sessions assigned to your profile identifier within active registries.
          </div>)}
      </div>
    </div>);
}
