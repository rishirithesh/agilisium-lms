"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CourseAdminCertificatesPage;
const react_1 = __importDefault(require("react"));
const card_1 = require("@/components/ui/card");
async function CourseAdminCertificatesPage() {
    return (<div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="text-sm text-muted-foreground">Monitor issued certificates and validation status for learners.</p>
      </div>
      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle>Certificate management</card_1.CardTitle>
        </card_1.CardHeader>
        <card_1.CardContent className="text-sm text-slate-600">
          Certificate issuance and revocation tools will be available here for authorized training administrators.
        </card_1.CardContent>
      </card_1.Card>
    </div>);
}
