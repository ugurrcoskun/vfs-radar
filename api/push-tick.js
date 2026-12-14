const { QueueClient } = require('@vercel/queue');
const { MAX_TICK_DELAY_MS } = require('./_push-schedule');
const { runPushCron } = require('./cron');

const queue = new QueueClient({ region: 'fra1' });

module.exports = queue.handleNodeCallback(async ({ checkAt }) => {
  if (!Number.isSafeInteger(checkAt) || Date.now() - checkAt > MAX_TICK_DELAY_MS) return;
  const result = await runPushCron();
  console.info('VFS scheduled push check', result);
  if (result.failed) throw new Error('Push delivery failed for at least one subscription');
});
