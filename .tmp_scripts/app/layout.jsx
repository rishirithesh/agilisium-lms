"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metadata = void 0;
exports.default = RootLayout;
const google_1 = require("next/font/google");
require("@/app/globals.css");
const toaster_1 = require("@/components/ui/toaster");
const inter = (0, google_1.Inter)({ subsets: ['latin'] });
exports.metadata = {
    title: 'Agilisium LMS',
    description: 'Enterprise-grade talent and knowledge capability training platform.',
};
function RootLayout({ children, }) {
    return (<html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased`}>
        <main>{children}</main>
        <toaster_1.Toaster />
      </body>
    </html>);
}
