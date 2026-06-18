"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AdminSettingsPage;
const react_1 = __importDefault(require("react"));
const card_1 = require("@/components/ui/card");
async function AdminSettingsPage() {
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Platform Settings</h1>
        <p className="text-sm text-muted-foreground">Configure global LMS settings, user policies, and certification defaults.</p>
      </div>
      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle>Settings center</card_1.CardTitle>
        </card_1.CardHeader>
        <card_1.CardContent className="text-sm text-slate-600">
          System configuration controls will be available here for the overall administrator role.
        </card_1.CardContent>
      </card_1.Card>
    </div>);
}
