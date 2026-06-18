"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AdminAnalyticsPage;
const react_1 = __importDefault(require("react"));
const card_1 = require("@/components/ui/card");
async function AdminAnalyticsPage() {
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">Platform analytics and course performance insights for admins.</p>
      </div>
      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle>Platform metrics</card_1.CardTitle>
        </card_1.CardHeader>
        <card_1.CardContent className="text-sm text-slate-600">
          Analytics visualizations and KPI summaries will be displayed here for overall LMS operations.
        </card_1.CardContent>
      </card_1.Card>
    </div>);
}
