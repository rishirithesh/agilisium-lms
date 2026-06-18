"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AdminReportsPage;
const react_1 = __importDefault(require("react"));
const card_1 = require("@/components/ui/card");
async function AdminReportsPage() {
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports Export</h1>
        <p className="text-sm text-muted-foreground">Export course, enrollment, and certificate data for auditing and operations.</p>
      </div>
      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle>Reporting center</card_1.CardTitle>
        </card_1.CardHeader>
        <card_1.CardContent className="text-sm text-slate-600">
          Reporting and export tools will be available here for platform administrators to extract analytics and compliance data.
        </card_1.CardContent>
      </card_1.Card>
    </div>);
}
