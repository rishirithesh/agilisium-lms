import 'dotenv/config';
import { runAllJobs } from '../jobs/handlers';

(async () => {
  try {
    await runAllJobs();
    console.log('Jobs finished successfully');
    process.exit(0);
  } catch (err) {
    console.error('Error running jobs:', err);
    process.exit(1);
  }
})();
