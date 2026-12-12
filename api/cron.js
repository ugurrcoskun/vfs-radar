const {
  CENTERS,
  configureWebPush,
  hashEndpoint,
  readStore,
  writeStore,
  sanitizeCities,
  sanitizeLeadMinutes
} = require('./_store');

const TR_OFFSET_MS = 3 * 60 * 60 * 1000;

function pad2(n) {
  return String(n).padStart(2, '0');
}

function getTrParts(nowMs = Date.now()) {
  const shifted = new Date(nowMs + TR_OFFSET_MS);
  const jsDay = shifted.getUTCDay();
  const dow = jsDay === 0 ? 7 : jsDay; // 1=Mon..7=Sun
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  return {
    dateKey: `${year}-${pad2(month)}-${pad2(day)}`,
    dow,
    minutesOfDay: shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const tr = getTrParts();
    if (tr.dow > 5) {
      return res.status(200).json({ ok: true, skipped: 'weekend', sent: 0 });
    }

    const store = await readStore();
    if (!store.subscriptions.length) {
      return res.status(200).json({ ok: true, sent: 0, subscribers: 0 });
    }

    // Prune sentLog keys from previous days
    const nextSentLog = {};
    for (const [k, v] of Object.entries(store.sentLog || {})) {
      if (k.includes(`_${tr.dateKey}_`)) nextSentLog[k] = v;
    }

    const webpush = await configureWebPush();
    const deadEndpoints = new Set();
    let sentCount = 0;
    let dirty = Object.keys(nextSentLog).length !== Object.keys(store.sentLog || {}).length;

    for (const item of store.subscriptions) {
      const sub = item.subscription;
      if (!sub || !sub.endpoint) continue;

      const enabled = sanitizeCities(item.enabledCities);
      const lead = sanitizeLeadMinutes(item.leadMinutes);
      const subHash = hashEndpoint(sub.endpoint);

      // Group enabled centers for today by HH:MM
      const byTime = new Map();
      for (const c of CENTERS) {
        if (!enabled.includes(c.id)) continue;
        const hhmm = c.schedule[tr.dow];
        if (!hhmm) continue;
        if (!byTime.has(hhmm)) byTime.set(hhmm, []);
        byTime.get(hhmm).push(c.name);
      }

      for (const [hhmm, cityNames] of byTime.entries()) {
        const [h, m] = hhmm.split(':').map(Number);
        const openMin = h * 60 + m;
        const minsUntil = openMin - tr.minutesOfDay;

        // Fire when within [lead - 5, lead + 3] minutes before opening (handles GitHub Actions cron jitter cleanly)
        if (minsUntil < Math.max(1, lead - 5) || minsUntil > lead + 3) continue;

        const dedupeKey = `${subHash}_${tr.dateKey}_${hhmm}`;
        if (nextSentLog[dedupeKey]) continue;

        const citiesStr = cityNames.join(', ');
        const payload = JSON.stringify({
          title: `${minsUntil} dk kaldı — VFS Polonya (${hhmm})`,
          body: `${citiesStr} açılıyor. VPN kapalı, gizli sekmede ERASMUS D için hazırlan.`,
          url: 'https://visa.vfsglobal.com/tur/tr/pol/login'
        });

        try {
          await webpush.sendNotification(sub, payload, { TTL: 600, urgency: 'high' });
          nextSentLog[dedupeKey] = new Date().toISOString();
          sentCount += 1;
          dirty = true;
        } catch (err) {
          const code = err && err.statusCode;
          if (code === 404 || code === 410) {
            deadEndpoints.add(sub.endpoint);
            dirty = true;
          } else {
            console.error('push send failed:', code, err && err.message);
          }
        }
      }
    }

    if (deadEndpoints.size > 0) {
      store.subscriptions = store.subscriptions.filter(
        (s) => s.subscription && !deadEndpoints.has(s.subscription.endpoint)
      );
    }

    if (dirty) {
      store.sentLog = nextSentLog;
      await writeStore(store);
    }

    return res.status(200).json({
      ok: true,
      trDate: tr.dateKey,
      sent: sentCount,
      removedDead: deadEndpoints.size,
      subscribers: store.subscriptions.length
    });
  } catch (err) {
    console.error('cron error:', err);
    return res.status(500).json({ error: err && err.message ? err.message : 'Cron error' });
  }
};
