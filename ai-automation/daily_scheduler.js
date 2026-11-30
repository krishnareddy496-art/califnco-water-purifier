/**
 * Califnco Automated Daily Scheduler
 * Runs every day at 09:00 AM IST via node-cron without manual intervention.
 */

import cron from 'node-cron';
import { runDailyPostPipeline } from './run_daily_post.js';

console.log('⏰ [Califnco Scheduler] Initializing Daily 09:00 AM IST Cron Job...');
console.log('   • Cron Expression: 0 9 * * * (Asia/Kolkata)');
console.log('   • Channels: Instagram (Meta Graph API) + WhatsApp Status (WAHA)');

// Run an immediate verification pass on startup
runDailyPostPipeline({ dryRun: !process.env.META_GRAPH_ACCESS_TOKEN })
  .then(() => {
    console.log('\n✅ Initial verification complete. Cron daemon active and waiting for 09:00 AM IST...');
  })
  .catch(console.error);

// Schedule daily at 09:00 AM IST
cron.schedule(
  '0 9 * * *',
  () => {
    console.log('⏰ Daily 09:00 AM IST trigger fired! Running AI post pipeline...');
    runDailyPostPipeline().catch(console.error);
  },
  {
    scheduled: true,
    timezone: 'Asia/Kolkata'
  }
);
