const { CENTERS, ALARM_LEAD_MINUTES } = require('./_store');

const TOPIC = 'vfs-radar-push-checks';
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const TR_OFFSET_MS = 3 * 60 * MINUTE_MS;
const MAX_TICK_DELAY_MS = 4 * MINUTE_MS;

function upcomingPushChecks(now = Date.now()) {
  const today = new Date(now + TR_OFFSET_MS);
  const midnight = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const checks = new Set();

  // Prequeue the next weekday as well, so one missed morning run does not skip a day.
  let weekdays = 0;
  for (let day = midnight; weekdays < 2; day += DAY_MS) {
    const dow = new Date(day).getUTCDay();
    if (dow === 0 || dow === 6) continue;
    weekdays++;
    for (const center of CENTERS) {
      const [hour, minute] = center.schedule[dow].split(':').map(Number);
      const opensAt = day - TR_OFFSET_MS + (hour * 60 + minute) * MINUTE_MS;
      for (const lead of ALARM_LEAD_MINUTES) {
        const checkAt = opensAt - lead * MINUTE_MS;
        if (checkAt >= now) checks.add(checkAt);
      }
    }
  }
  return [...checks].sort((a, b) => a - b);
}

module.exports = { TOPIC, MAX_TICK_DELAY_MS, TR_OFFSET_MS, upcomingPushChecks };
