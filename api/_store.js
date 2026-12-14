const crypto = require('crypto');

const BLOB_PATH = 'vfs-radar-subscriptions.json';

const CENTERS = [
  { id: 'istanbul', name: 'İstanbul', schedule: { 1: '09:00', 2: '12:00', 3: '14:00', 4: '15:00', 5: '17:00' } },
  { id: 'izmir', name: 'İzmir', schedule: { 1: '16:00', 2: '16:00', 3: '16:00', 4: '16:00', 5: '16:00' } },
  { id: 'ankara', name: 'Ankara', schedule: { 1: '09:00', 2: '10:00', 3: '11:00', 4: '13:00', 5: '14:00' } },
  { id: 'antalya', name: 'Antalya', schedule: { 1: '09:00', 2: '09:00', 3: '09:00', 4: '09:00', 5: '09:00' } },
  { id: 'gaziantep', name: 'Gaziantep', schedule: { 1: '10:00', 2: '10:00', 3: '10:00', 4: '10:00', 5: '10:00' } },
  { id: 'trabzon', name: 'Trabzon', schedule: { 1: '13:00', 2: '13:00', 3: '13:00', 4: '13:00', 5: '13:00' } }
];

const ALL_CITY_IDS = CENTERS.map((c) => c.id);
const ALARM_LEAD_MINUTES = [5, 10, 15, 30];

async function configureWebPush() {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subj = process.env.VAPID_SUBJECT || 'mailto:ugurcoskun0804@gmail.com';
  if (!pub || !priv) {
    throw new Error('VAPID keys are not configured');
  }
  const mod = await import('web-push');
  const webpush = mod.default || mod;
  webpush.setVapidDetails(subj, pub, priv);
  return webpush;
}

function hashEndpoint(endpoint) {
  return crypto.createHash('sha256').update(String(endpoint)).digest('hex').slice(0, 16);
}

async function readStore() {
  try {
    const { get } = await import('@vercel/blob');
    const res = await get(BLOB_PATH, { access: 'private' });
    if (!res || res.statusCode !== 200 || !res.stream) {
      return { subscriptions: [], sentLog: {} };
    }
    const text = await new Response(res.stream).text();
    const parsed = JSON.parse(text);
    return {
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      sentLog: parsed.sentLog && typeof parsed.sentLog === 'object' ? parsed.sentLog : {}
    };
  } catch (err) {
    if (err && (err.name === 'BlobNotFoundError' || /not found/i.test(String(err.message)))) {
      return { subscriptions: [], sentLog: {} };
    }
    throw err;
  }
}

async function writeStore(data) {
  const { put } = await import('@vercel/blob');
  await put(BLOB_PATH, JSON.stringify(data), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json'
  });
}

function sanitizeCities(cities) {
  if (!Array.isArray(cities)) return ALL_CITY_IDS;
  const valid = cities.filter((id) => ALL_CITY_IDS.includes(id));
  return valid.length ? [...new Set(valid)] : ALL_CITY_IDS;
}

function sanitizeLeadMinutes(val) {
  const n = Number(val);
  return ALARM_LEAD_MINUTES.includes(n) ? n : 10;
}

module.exports = {
  CENTERS,
  ALL_CITY_IDS,
  ALARM_LEAD_MINUTES,
  configureWebPush,
  hashEndpoint,
  readStore,
  writeStore,
  sanitizeCities,
  sanitizeLeadMinutes
};
