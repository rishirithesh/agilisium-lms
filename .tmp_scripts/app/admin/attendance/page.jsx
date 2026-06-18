"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AdminAttendancePage;
const react_1 = __importDefault(require("react"));
const card_1 = require("@/components/ui/card");
async function AdminAttendancePage() {
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance Management</h1>
        <p className="text-sm text-muted-foreground">Review attendance summaries and export session compliance records.</p>
      </div>
      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle>Attendance tracking</card_1.CardTitle>
        </card_1.CardHeader>
        <card_1.CardContent className="text-sm text-slate-600">
          This dashboard will be used to monitor course attendance, validate session participation, and generate exportable records.
        </card_1.CardContent>
      </card_1.Card>
    </div>);
}
