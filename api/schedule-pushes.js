const { sendBatch } = require('@vercel/queue');
const { TOPIC, upcomingPushChecks } = require('./_push-schedule');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const now = Date.now();
    const checks = upcomingPushChecks(now);
    const results = await sendBatch(TOPIC, checks.map((checkAt) => ({
      payload: { checkAt },
      delaySeconds: Math.ceil((checkAt - now) / 1000),
      retentionSeconds: 4 * 24 * 60 * 60,
      idempotencyKey: String(checkAt)
    })), { region: 'fra1' });
    const failed = results.filter((result) => result.status === 'failed').length;
    console.info('VFS push checks queued', { queued: checks.length - failed, failed });
    return res.status(failed ? 502 : 200).json({ queued: checks.length - failed, failed });
  } catch (error) {
    console.error('VFS push schedule failed', error);
    return res.status(500).json({ error: 'Could not schedule push checks' });
  }
};
