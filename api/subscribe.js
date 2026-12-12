const {
  configureWebPush,
  readStore,
  writeStore,
  sanitizeCities,
  sanitizeLeadMinutes
} = require('./_store');

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) return JSON.parse(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    const body = await readJsonBody(req);

    if (req.method === 'DELETE') {
      const endpoint = body && body.endpoint;
      if (!endpoint) return res.status(400).json({ error: 'Missing endpoint' });
      const store = await readStore();
      store.subscriptions = store.subscriptions.filter((s) => s.subscription && s.subscription.endpoint !== endpoint);
      await writeStore(store);
      return res.status(200).json({ ok: true, count: store.subscriptions.length });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const sub = body && body.subscription;
    if (!sub || !sub.endpoint || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) {
      return res.status(400).json({ error: 'Invalid push subscription' });
    }

    const enabledCities = sanitizeCities(body.enabledCities);
    const leadMinutes = sanitizeLeadMinutes(body.leadMinutes);

    const store = await readStore();
    const nowIso = new Date().toISOString();
    const existingIdx = store.subscriptions.findIndex(
      (item) => item.subscription && item.subscription.endpoint === sub.endpoint
    );

    const record = {
      subscription: {
        endpoint: sub.endpoint,
        expirationTime: sub.expirationTime || null,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }
      },
      enabledCities,
      leadMinutes,
      updatedAt: nowIso
    };

    if (existingIdx >= 0) {
      store.subscriptions[existingIdx] = record;
    } else {
      store.subscriptions.push(record);
    }

    await writeStore(store);

    let testSent = false;
    if (body.sendTest) {
      const webpush = await configureWebPush();
      const payload = JSON.stringify({
        title: 'VFS Radar bildirimleri aktif',
        body: `Açılışlardan ${leadMinutes} dk önce doğrudan bildirim göndereceğim (${enabledCities.length} merkez).`,
        url: 'https://vfs-radar.vercel.app/'
      });
      await webpush.sendNotification(record.subscription, payload, { TTL: 300, urgency: 'high' });
      testSent = true;
    }

    return res.status(200).json({ ok: true, testSent, enabledCities, leadMinutes });
  } catch (err) {
    console.error('subscribe error:', err);
    return res.status(500).json({ error: err && err.message ? err.message : 'Internal error' });
  }
};
