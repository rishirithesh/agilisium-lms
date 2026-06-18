"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const handlers_1 = require("../jobs/handlers");
(async () => {
    try {
        await (0, handlers_1.runAllJobs)();
        console.log('Jobs finished successfully');
        process.exit(0);
    }
    catch (err) {
        console.error('Error running jobs:', err);
        process.exit(1);
    }
})();
