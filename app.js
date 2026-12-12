(() => {
  'use strict';

  const STORAGE_KEY = 'vfs_radar_pl_state_v1';
  const TR_OFFSET_MS = 3 * 60 * 60 * 1000;
  const DEPARTURE_ISO = '2027-02-25T00:00:00+03:00';

  const DAY_NAMES = {
    1: 'Pazartesi',
    2: 'Salı',
    3: 'Çarşamba',
    4: 'Perşembe',
    5: 'Cuma',
    6: 'Cumartesi',
    7: 'Pazar'
  };

  const DAY_SHORT = {
    1: 'Pzt',
    2: 'Sal',
    3: 'Çar',
    4: 'Per',
    5: 'Cum',
    6: 'Cmt',
    7: 'Paz'
  };

  const ICS_BYDAY = { 1: 'MO', 2: 'TU', 3: 'WE', 4: 'TH', 5: 'FR' };

  const BELL_SVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';

  const CHECK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>';

  const CENTERS = [
    {
      id: 'istanbul',
      name: 'İstanbul',
      region: 'İstanbul Başkonsolosluğu',
      primary: true,
      schedule: { 1: '09:00', 2: '12:00', 3: '14:00', 4: '15:00', 5: '17:00' }
    },
    {
      id: 'izmir',
      name: 'İzmir',
      region: 'İstanbul Başkonsolosluğu',
      primary: true,
      schedule: { 1: '16:00', 2: '16:00', 3: '16:00', 4: '16:00', 5: '16:00' }
    },
    {
      id: 'ankara',
      name: 'Ankara',
      region: 'Ankara Büyükelçiliği',
      primary: false,
      schedule: { 1: '09:00', 2: '10:00', 3: '11:00', 4: '13:00', 5: '14:00' }
    },
    {
      id: 'antalya',
      name: 'Antalya',
      region: 'Ankara Büyükelçiliği',
      primary: false,
      schedule: { 1: '09:00', 2: '09:00', 3: '09:00', 4: '09:00', 5: '09:00' }
    },
    {
      id: 'gaziantep',
      name: 'Gaziantep',
      region: 'Ankara Büyükelçiliği',
      primary: false,
      schedule: { 1: '10:00', 2: '10:00', 3: '10:00', 4: '10:00', 5: '10:00' }
    },
    {
      id: 'trabzon',
      name: 'Trabzon',
      region: 'Ankara Büyükelçiliği',
      primary: false,
      schedule: { 1: '13:00', 2: '13:00', 3: '13:00', 4: '13:00', 5: '13:00' }
    }
  ];

  const DEFAULT_DOCS = [
    {
      group: 'Tamamlananlar ve hazırlar',
      id: 'doc_passport',
      title: 'Pasaport (en az Ekim 2027 geçerli + 2 boş sayfa)',
      note: 'Kimlik sayfası ve son 3 yıl vizelerin fotokopisi ile.',
      defaultDone: true
    },
    {
      group: 'Tamamlananlar ve hazırlar',
      id: 'doc_acceptance',
      title: 'BUT Kabul Mektubu (Acceptance Letter)',
      note: '25.02.2027 – 07.07.2027, renkli çıktı al.',
      defaultDone: true
    },
    {
      group: 'Tamamlananlar ve hazırlar',
      id: 'doc_ola',
      title: '3 taraflı imzalı OLA (Learning Agreement)',
      note: 'Sen, Esma Hoca ve Servando imzalı PDF çıktısı.',
      defaultDone: true
    },
    {
      group: 'Tamamlananlar ve hazırlar',
      id: 'doc_dorm_apply',
      title: 'BUT yurt başvurusu (Şubat 2027)',
      note: 'Form gönderildi, erken teyit maili takip ediliyor.',
      defaultDone: true
    },
    {
      group: 'Kritik bekleyenler',
      id: 'doc_dorm_confirm',
      title: 'Resmî yurt veya konaklama onay belgesi',
      note: 'Yurt adı, adresi ve aylık ücret yazılı olmalı (dormitory@pb.edu.pl).',
      defaultDone: false
    },
    {
      group: 'Kritik bekleyenler',
      id: 'doc_comu_letter',
      title: 'ÇOMÜ İngilizce hibesiz Erasmus seçilme yazısı',
      note: 'erasmusogrenim@comu.edu.tr — imzalı ve mühürlü konsolosluk hitaplı.',
      defaultDone: false
    },
    {
      group: 'Kritik bekleyenler',
      id: 'doc_sponsor_notary',
      title: 'Noter onaylı sponsor taahhütnamesi (anne veya baba)',
      note: '25.02–07.07.2027 tüm eğitim, konaklama, yaşam ve dönüş masrafları.',
      defaultDone: false
    },
    {
      group: 'Kritik bekleyenler',
      id: 'doc_bank',
      title: 'Sponsorun son 3 aylık banka dökümü + imza sirküleri',
      note: 'Randevudan en fazla 7–10 gün önce alınmış, kaşeli ve ıslak imzalı (~3.000–3.500 € karşılığı).',
      defaultDone: false
    },
    {
      group: 'Kritik bekleyenler',
      id: 'doc_income',
      title: 'Sponsor gelir belgeleri',
      note: 'Son 3 ay maaş bordrosu, SGK ve işyeri yazısı (veya emekli maaş dökümü).',
      defaultDone: false
    },
    {
      group: 'Kritik bekleyenler',
      id: 'doc_insurance',
      title: 'Seyahat sağlık sigortası (min. 30.000 €, İngilizce)',
      note: '22.02.2027 – 10.07.2027 kesintisiz, Polonya onaylı şirket ve ödeme makbuzu.',
      defaultDone: false
    },
    {
      group: 'Randevu öncesi son adımlar',
      id: 'doc_ekonsulat',
      title: 'e-Konsulat ulusal D vize formu (imzalı)',
      note: 'secure.e-konsulat.gov.pl üzerinden doldurulup mavi kalemle imzalanacak.',
      defaultDone: false
    },
    {
      group: 'Randevu öncesi son adımlar',
      id: 'doc_protocol',
      title: 'Pasaport protokolü (Nüfus Müdürlüğü)',
      note: 'Nüfus Müdürlüğünden alınıyor.',
      defaultDone: false
    },
    {
      group: 'Randevu öncesi son adımlar',
      id: 'doc_edevlet',
      title: 'e-Devlet ve okul evrakları',
      note: 'İngilizce öğrenci belgesi, transkript, dil belgesi, lise diploması, ikametgah, adli sicil, tam tekmil nüfus kayıt örneği.',
      defaultDone: false
    },
    {
      group: 'Randevu öncesi son adımlar',
      id: 'doc_photo_fee',
      title: '2 adet 35×45 mm biyometrik fotoğraf + 235 USD nakit',
      note: 'Dolar banknotları yırtıksız, temiz, yeni seri olmalı.',
      defaultDone: false
    }
  ];

  const COPY_ITEMS = [
    { k: 'BUT adres (e-Konsulat)', v: 'Bialystok University of Technology, 45A Wiejska Street, 15-351 Bialystok, Poland' },
    { k: 'BUT yetkili kişi', v: 'Servando Herrera Zuazo' },
    { k: 'BUT koordinatör e-posta', v: 's.zuazo@pb.edu.pl' },
    { k: 'BUT telefon', v: '+48 85 746 90 47' },
    { k: 'Kabul mektubu tarihleri', v: '25.02.2027 - 07.07.2027' },
    { k: 'Önerilen vize ve sigorta aralığı', v: '22.02.2027 - 10.07.2027' },
    { k: 'ÇOMÜ Erasmus Ofisi', v: 'erasmusogrenim@comu.edu.tr' },
    { k: 'BUT yurt idaresi', v: 'dormitory@pb.edu.pl' },
    { k: 'VFS İstanbul destek', v: 'info.pltrist@vfshelpline.com | +90 212 970 45 18' },
    { k: 'VFS Ankara destek', v: 'info.pltr@vfshelpline.com | +90 212 373 58 01' }
  ];

  // ==================== STATE ====================
  function defaultState() {
    const docs = {};
    DEFAULT_DOCS.forEach((d) => { docs[d.id] = d.defaultDone; });
    return {
      theme: 'light',
      enabledCities: CENTERS.map((c) => c.id),
      leadMinutes: 10,
      icsWeeks: 8,
      soundEnabled: true,
      selectedDay: null,
      docs,
      logs: [],
      lockoutUntilMs: null,
      booked: null
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        docs: { ...base.docs, ...(parsed.docs || {}) },
        enabledCities: Array.isArray(parsed.enabledCities) && parsed.enabledCities.length
          ? parsed.enabledCities
          : base.enabledCities,
        logs: Array.isArray(parsed.logs) ? parsed.logs : []
      };
    } catch {
      return base;
    }
  }

  let state = loadState();
  const firedAlerts = new Set();
  let currentNextGroup = null;
  let toastTimer = null;
  let modalReturnFocus = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }

  // ==================== THEME ====================
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.getElementById('themeIconSun').classList.toggle('hidden', !isDark);
    document.getElementById('themeIconMoon').classList.toggle('hidden', isDark);
    const meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', isDark ? '#131618' : '#FFFFFF');
  }

  // ==================== TURKEY TIME ====================
  function getTrNowParts(nowMs = Date.now()) {
    const shifted = new Date(nowMs + TR_OFFSET_MS);
    const jsDay = shifted.getUTCDay();
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth() + 1,
      day: shifted.getUTCDate(),
      dow: jsDay === 0 ? 7 : jsDay,
      hour: shifted.getUTCHours(),
      minute: shifted.getUTCMinutes(),
      second: shifted.getUTCSeconds()
    };
  }

  function trDateTimeToUtcMs(year, month, day, hour, minute, second = 0) {
    return Date.UTC(year, month - 1, day, hour, minute, second) - TR_OFFSET_MS;
  }

  function addDaysToTrDate(year, month, day, deltaDays) {
    const d = new Date(Date.UTC(year, month - 1, day + deltaDays));
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      dow: d.getUTCDay() === 0 ? 7 : d.getUTCDay()
    };
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function subtractMinutesFromTimeStr(hhmm, mins) {
    const [h, m] = hhmm.split(':').map(Number);
    let total = h * 60 + m - mins;
    if (total < 0) total += 24 * 60;
    return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
  }

  function formatHms(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
  }

  function getNextOpeningGroup(nowMs = Date.now()) {
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    if (!enabled.length) return null;

    const tr = getTrNowParts(nowMs);
    const groupsMap = new Map();

    for (let dOff = 0; dOff <= 8; dOff++) {
      const target = addDaysToTrDate(tr.year, tr.month, tr.day, dOff);
      if (target.dow > 5) continue;

      for (const center of enabled) {
        const hhmm = center.schedule[target.dow];
        if (!hhmm) continue;
        const [h, m] = hhmm.split(':').map(Number);
        const utcMs = trDateTimeToUtcMs(target.year, target.month, target.day, h, m, 0);
        if (utcMs + 5 * 60 * 1000 <= nowMs) continue;

        const key = `${target.year}-${pad2(target.month)}-${pad2(target.day)}_${hhmm}`;
        if (!groupsMap.has(key)) {
          groupsMap.set(key, {
            key,
            year: target.year,
            month: target.month,
            day: target.day,
            dow: target.dow,
            hhmm,
            utcMs,
            centers: []
          });
        }
        groupsMap.get(key).centers.push(center);
      }
    }

    const sorted = Array.from(groupsMap.values()).sort((a, b) => a.utcMs - b.utcMs);
    return sorted[0] || null;
  }

  // ==================== AUDIO & NOTIFICATIONS ====================
  let sharedAudioCtx = null;

  function playAlarmTone() {
    if (!state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
        sharedAudioCtx = new AudioCtx();
      }
      const ctx = sharedAudioCtx;
      const playNotes = () => {
        const notes = [880, 1174.66, 1318.51];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const start = ctx.currentTime + idx * 0.16;
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.3);
        });
      };
      if (ctx.state === 'suspended') {
        ctx.resume().then(playNotes).catch(() => {});
      } else {
        playNotes();
      }
    } catch {
      // blocked before user gesture
    }
  }

  function triggerBrowserNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = {
      body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag: 'vfs-radar-alert',
      renotify: true,
      data: { url: 'https://visa.vfsglobal.com/tur/tr/pol/login' }
    };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, opts))
        .catch(() => new Notification(title, opts));
    } else {
      try {
        new Notification(title, opts);
      } catch {
        // ignore
      }
    }
  }

  // ==================== WEB PUSH ENGINE ====================
  let pushSubscribed = false;
  let pushBusy = false;

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  function isIosDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isStandalonePwa() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function updateNotifStatusUI() {
    const pill = document.getElementById('notifStatusPill');
    const enableBtn = document.getElementById('enableNotifBtn');
    const enableLabel = document.getElementById('enableNotifLabel');
    const activeActions = document.getElementById('pushActiveActions');
    const quickBtn = document.getElementById('quickPushBtn');
    const quickLabel = document.getElementById('quickPushLabel');
    const footnote = document.getElementById('pushFootnote');

    const supportsPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    const iosNeedsInstall = isIosDevice() && !isStandalonePwa();

    if (iosNeedsInstall) {
      if (pill) { pill.textContent = 'Ana ekrana ekle'; pill.className = 'badge badge-amber'; }
      if (enableBtn) { enableBtn.classList.remove('hidden'); enableBtn.disabled = false; }
      if (enableLabel) enableLabel.textContent = 'Bildirimleri aç';
      if (activeActions) activeActions.classList.add('hidden');
      if (quickLabel) quickLabel.textContent = 'Bildirimleri aç';
      if (footnote) {
        footnote.innerHTML = 'iPhone’da bildirim alabilmek için önce Safari’den <strong>Paylaş (↑) → Ana Ekrana Ekle</strong> yap, sonra ana ekrandaki <strong>VFS Radar</strong> ikonundan açıp bu butona bas.';
      }
      return;
    }

    if (!supportsPush) {
      if (pill) { pill.textContent = 'Desteklenmiyor'; pill.className = 'badge'; }
      if (enableBtn) { enableBtn.classList.remove('hidden'); enableBtn.disabled = true; }
      if (enableLabel) enableLabel.textContent = 'Bu tarayıcı desteklemiyor';
      if (activeActions) activeActions.classList.add('hidden');
      if (quickLabel) quickLabel.textContent = 'Desteklenmiyor';
      return;
    }

    const perm = Notification.permission;
    if (pushSubscribed && perm === 'granted') {
      if (pill) { pill.textContent = 'Açık'; pill.className = 'badge badge-green'; }
      if (enableBtn) enableBtn.classList.add('hidden');
      if (activeActions) activeActions.classList.remove('hidden');
      if (quickLabel) quickLabel.textContent = `Bildirim açık (${state.leadMinutes} dk)`;
      if (quickBtn) quickBtn.setAttribute('aria-pressed', 'true');
      if (footnote) {
        footnote.textContent = `Bildirimler aktif. Uygulama kapalıyken bile seçili merkezlerin açılışından ${state.leadMinutes} dk önce telefonuna bildirim düşer.`;
      }
    } else if (perm === 'denied') {
      if (pill) { pill.textContent = 'Engelli'; pill.className = 'badge badge-red'; }
      if (enableBtn) { enableBtn.classList.remove('hidden'); enableBtn.disabled = false; }
      if (enableLabel) enableLabel.textContent = 'Ayarlardan bildirim izni ver';
      if (activeActions) activeActions.classList.add('hidden');
      if (quickLabel) quickLabel.textContent = 'Bildirim engelli';
      if (footnote) {
        footnote.textContent = 'Bildirim izni daha önce reddedilmiş. Telefon ayarlarından VFS Radar bildirimlerine izin ver.';
      }
    } else {
      if (pill) { pill.textContent = 'Kapalı'; pill.className = 'badge badge-amber'; }
      if (enableBtn) { enableBtn.classList.remove('hidden'); enableBtn.disabled = false; }
      if (enableLabel) enableLabel.textContent = pushBusy ? 'Bağlanıyor…' : 'Bildirimleri aç';
      if (activeActions) activeActions.classList.add('hidden');
      if (quickLabel) quickLabel.textContent = pushBusy ? 'Bağlanıyor…' : 'Bildirimleri aç';
      if (quickBtn) quickBtn.setAttribute('aria-pressed', 'false');
      if (footnote) {
        footnote.textContent = `Açtığında seçili merkezlerin açılışından ${state.leadMinutes} dk önce telefonuna doğrudan bildirim gelir.`;
      }
    }
  }

  async function refreshPushStatus() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      pushSubscribed = false;
      updateNotifStatusUI();
      return;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      pushSubscribed = !!(sub && Notification.permission === 'granted');
      if (pushSubscribed && sub) {
        // Keep server preferences silently synced
        fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscription: sub.toJSON(),
            enabledCities: state.enabledCities,
            leadMinutes: state.leadMinutes,
            sendTest: false
          })
        }).catch(() => {});
      }
    } catch {
      pushSubscribed = false;
    }
    updateNotifStatusUI();
  }

  async function syncPushPreferencesSilently() {
    if (!pushSubscribed || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (!sub) return;
      await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub.toJSON(),
          enabledCities: state.enabledCities,
          leadMinutes: state.leadMinutes,
          sendTest: false
        })
      });
    } catch {
      // ignore transient network failure
    }
  }

  async function enablePushNotifications(sendTest = true) {
    if (pushBusy) return;
    if (isIosDevice() && !isStandalonePwa()) {
      switchTab('alerts');
      showToast('iPhone’da önce Ana Ekrana Ekle yapıp oradan aç');
      return;
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      showToast('Bu tarayıcı push bildirimlerini desteklemiyor');
      return;
    }

    pushBusy = true;
    updateNotifStatusUI();
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        pushSubscribed = false;
        showToast('Bildirim izni verilmedi');
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        const keyRes = await fetch('/api/vapid-public-key', { cache: 'no-store' });
        if (!keyRes.ok) throw new Error('Sunucu anahtarı alınamadı');
        const { publicKey } = await keyRes.json();
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey)
        });
      }

      const saveRes = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub.toJSON(),
          enabledCities: state.enabledCities,
          leadMinutes: state.leadMinutes,
          sendTest
        })
      });
      if (!saveRes.ok) throw new Error('Abonelik kaydedilemedi');

      pushSubscribed = true;
      playAlarmTone();
      showToast(sendTest ? 'Bildirimler açıldı — test gönderildi' : 'Bildirimler açıldı');
    } catch (err) {
      console.error('Push subscribe error:', err);
      showToast('Bildirim açılamadı — sayfayı yenileyip tekrar dene');
    } finally {
      pushBusy = false;
      updateNotifStatusUI();
    }
  }

  async function sendServerTestPush() {
    if (!pushSubscribed) {
      await enablePushNotifications(true);
      return;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (!sub) {
        await enablePushNotifications(true);
        return;
      }
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub.toJSON(),
          enabledCities: state.enabledCities,
          leadMinutes: state.leadMinutes,
          sendTest: true
        })
      });
      if (!res.ok) throw new Error('Test gönderilemedi');
      playAlarmTone();
      showToast('Test bildirimi gönderildi');
    } catch {
      showToast('Test bildirimi gönderilemedi');
    }
  }

  async function disablePushNotifications() {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        const endpoint = sub.endpoint;
        await sub.unsubscribe();
        await fetch('/api/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint })
        }).catch(() => {});
      }
      pushSubscribed = false;
      updateNotifStatusUI();
      showToast('Bildirimler kapatıldı');
    } catch {
      showToast('Bildirim kapatılırken hata oluştu');
    }
  }

  // ==================== RFC 5545 ICS GENERATOR ====================
  function escapeIcsText(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function foldIcsLine(line) {
    const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
    const byteLen = (s) => (encoder ? encoder.encode(s).length : s.length * 2);
    if (byteLen(line) <= 75) return line;
    const parts = [];
    let current = '';
    let maxOctets = 75;
    for (const ch of line) {
      if (byteLen(current + ch) > maxOctets) {
        parts.push(parts.length === 0 ? current : ' ' + current);
        current = ch;
        maxOctets = 74;
      } else {
        current += ch;
      }
    }
    if (current) parts.push(parts.length === 0 ? current : ' ' + current);
    return parts.join('\r\n');
  }

  function generateIcsContent() {
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    if (!enabled.length) return null;

    const lead = state.leadMinutes;
    const weeks = state.icsWeeks;
    const nowTr = getTrNowParts();
    const dtstamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const bySlot = new Map();
    for (let dow = 1; dow <= 5; dow++) {
      for (const c of enabled) {
        const hhmm = c.schedule[dow];
        if (!hhmm) continue;
        const key = `${dow}_${hhmm}`;
        if (!bySlot.has(key)) bySlot.set(key, { dow, hhmm, centers: [] });
        bySlot.get(key).centers.push(c);
      }
    }

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//VFS Radar PL//Erasmus D Visa Alarms//TR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:VFS Polonya Erasmus D Alarmlar',
      'X-WR-TIMEZONE:Europe/Istanbul',
      'BEGIN:VTIMEZONE',
      'TZID:Europe/Istanbul',
      'BEGIN:STANDARD',
      'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0300',
      'TZOFFSETTO:+0300',
      'TZNAME:TRT',
      'END:STANDARD',
      'END:VTIMEZONE'
    ];

    bySlot.forEach((slot) => {
      const [h, m] = slot.hhmm.split(':').map(Number);
      let delta = (slot.dow - nowTr.dow + 7) % 7;
      if (delta === 0) {
        const nowMin = nowTr.hour * 60 + nowTr.minute;
        if (nowMin >= h * 60 + m) delta = 7;
      }
      const firstDate = addDaysToTrDate(nowTr.year, nowTr.month, nowTr.day, delta);
      const dtStart = `${firstDate.year}${pad2(firstDate.month)}${pad2(firstDate.day)}T${pad2(h)}${pad2(m)}00`;
      const endMinTotal = h * 60 + m + 15;
      const dtEnd = `${firstDate.year}${pad2(firstDate.month)}${pad2(firstDate.day)}T${pad2(Math.floor(endMinTotal / 60))}${pad2(endMinTotal % 60)}00`;

      const cityList = slot.centers.map((c) => c.name).join(', ');
      const uid = `vfs-pl-${slot.dow}-${slot.hhmm.replace(':', '')}-${lead}m@vfsradar.app`;
      const rawDesc = [
        `Polonya Ulusal D Vizesi (ERASMUS D) açılışı: ${cityList} (${slot.hhmm} TR).`,
        'Giriş: https://visa.vfsglobal.com/tur/tr/pol/login',
        'Hazırlık: VPN kapalı, gizli sekme, tek sekme, pasaport, kart ve Türk GSM hazır.'
      ].join('\n');

      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART;TZID=Europe/Istanbul:${dtStart}`,
        `DTEND;TZID=Europe/Istanbul:${dtEnd}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${ICS_BYDAY[slot.dow]};COUNT=${weeks}`,
        'STATUS:CONFIRMED',
        'TRANSP:TRANSPARENT',
        `SUMMARY:${escapeIcsText(`VFS Polonya (${slot.hhmm}) — ${cityList}`)}`,
        `DESCRIPTION:${escapeIcsText(rawDesc)}`,
        'URL:https://visa.vfsglobal.com/tur/tr/pol/login',
        'BEGIN:VALARM',
        `TRIGGER:-PT${lead}M`,
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(`${lead} dk sonra VFS Polonya (${cityList}) açılıyor. ERASMUS D için hazırlan.`)}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    return lines.map(foldIcsLine).join('\r\n') + '\r\n';
  }

  function downloadIcs() {
    const ics = generateIcsContent();
    if (!ics) {
      showToast('Önce en az bir şehir seç.');
      return;
    }
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vfs-polonya-erasmus-${state.leadMinutes}dk.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    showToast(`Takvim indirildi (${state.leadMinutes} dk önce alarmlı)`);
  }

  // ==================== RENDERING ====================
  function renderLiveTick() {
    const nowMs = Date.now();
    const tr = getTrNowParts(nowMs);

    document.getElementById('trClock').textContent = `${pad2(tr.hour)}:${pad2(tr.minute)}:${pad2(tr.second)}`;

    const depMs = Date.parse(DEPARTURE_ISO);
    const daysLeft = Math.max(0, Math.ceil((depMs - nowMs) / 86400000));
    document.getElementById('daysToDeparture').textContent = `${daysLeft} gün`;

    renderLockout(nowMs);

    const next = getNextOpeningGroup(nowMs);
    currentNextGroup = next;
    const heroCard = document.getElementById('heroCard');
    const heroStatusText = document.getElementById('heroStatusText');
    const heroDayTime = document.getElementById('heroDayTime');
    const heroDayName = document.getElementById('heroDayName');
    const heroCities = document.getElementById('heroCities');
    const heroJurisdiction = document.getElementById('heroJurisdiction');
    const heroCaption = document.getElementById('heroCaption');
    const countdownGrid = document.getElementById('heroCountdownGrid');
    const liveText = document.getElementById('heroLiveText');

    if (!next) {
      heroCard.classList.remove('is-prep', 'is-live');
      heroStatusText.textContent = 'Merkez seçilmedi';
      heroDayTime.textContent = '—';
      heroDayName.textContent = '';
      heroCities.textContent = 'Takvim sekmesinden şehir seç';
      heroJurisdiction.textContent = 'En az bir VFS merkezi aktif olmalı';
      countdownGrid.classList.remove('hidden');
      liveText.classList.add('hidden');
      document.getElementById('tDays').textContent = '00';
      document.getElementById('tHours').textContent = '00';
      document.getElementById('tMins').textContent = '00';
      document.getElementById('tSecs').textContent = '00';
      heroCaption.textContent = 'Türkiye saati (UTC+3)';
      return;
    }

    const diffMs = next.utcMs - nowMs;
    const leadMs = state.leadMinutes * 60 * 1000;
    const cityNames = next.centers.map((c) => c.name).join(', ');
    const regions = [...new Set(next.centers.map((c) => c.region))].join(' ve ');

    const tomorrowTr = addDaysToTrDate(tr.year, tr.month, tr.day, 1);
    const nextIsToday = next.year === tr.year && next.month === tr.month && next.day === tr.day;
    const nextIsTomorrow = next.year === tomorrowTr.year && next.month === tomorrowTr.month && next.day === tomorrowTr.day;
    heroDayTime.textContent = next.hhmm;
    heroDayName.textContent = nextIsToday
      ? 'Bugün'
      : nextIsTomorrow
        ? 'Yarın'
        : `${DAY_NAMES[next.dow]}, ${pad2(next.day)}.${pad2(next.month)}`;
    heroCities.textContent = cityNames;
    heroJurisdiction.textContent = regions;

    if (diffMs <= 0) {
      heroCard.classList.remove('is-prep');
      heroCard.classList.add('is-live');
      heroStatusText.textContent = 'Açılış şu an aktif';
      countdownGrid.classList.add('hidden');
      liveText.classList.remove('hidden');
      heroCaption.textContent = `${next.hhmm} penceresi açık. Ulusal Vize D altında ERASMUS D kategorisini seç.`;

      const liveKey = `live_${next.key}`;
      if (!firedAlerts.has(liveKey)) {
        firedAlerts.add(liveKey);
        playAlarmTone();
        triggerBrowserNotification(
          `VFS Polonya şimdi açıldı (${next.hhmm})`,
          `${cityNames} — Ulusal Vize D, ERASMUS D kategorisini kontrol et.`
        );
      }
    } else {
      countdownGrid.classList.remove('hidden');
      liveText.classList.add('hidden');

      const totalSec = Math.max(0, Math.floor(diffMs / 1000));
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      const showDays = days > 0;
      document.getElementById('unitDaysWrap').classList.toggle('hidden', !showDays);
      document.getElementById('sepDays').classList.toggle('hidden', !showDays);
      document.getElementById('tDays').textContent = pad2(days);
      document.getElementById('tHours').textContent = pad2(hours);
      document.getElementById('tMins').textContent = pad2(mins);
      document.getElementById('tSecs').textContent = pad2(secs);

      if (diffMs <= leadMs) {
        heroCard.classList.remove('is-live');
        heroCard.classList.add('is-prep');
        heroStatusText.textContent = `Son ${state.leadMinutes} dakika, hazırlan`;
        heroCaption.textContent = 'VPN’i kapat, gizli sekmede giriş ekranını açık tut.';

        const prepKey = `prep_${next.key}_${state.leadMinutes}`;
        if (!firedAlerts.has(prepKey)) {
          firedAlerts.add(prepKey);
          playAlarmTone();
          triggerBrowserNotification(
            `${state.leadMinutes} dk kaldı — VFS Polonya (${next.hhmm})`,
            `${cityNames} açılıyor. Pasaport, kart ve Türk GSM hazır olsun.`
          );
        }
      } else {
        heroCard.classList.remove('is-prep', 'is-live');
        heroStatusText.textContent = nextIsToday
          ? 'Bugün sıradaki açılış'
          : `${DAY_NAMES[next.dow]} açılışı`;
        heroCaption.textContent = `Alarm ${subtractMinutesFromTimeStr(next.hhmm, state.leadMinutes)} TR, açılıştan ${state.leadMinutes} dakika önce.`;
      }
    }

    if (tr.second === 0 || !renderLiveTick._didTimeline) {
      renderLiveTick._didTimeline = true;
      renderTodayTimeline(nowMs);
    }
  }

  function renderLockout(nowMs) {
    const banner = document.getElementById('lockoutBanner');
    if (!state.lockoutUntilMs) {
      banner.classList.add('hidden');
      return;
    }
    const rem = state.lockoutUntilMs - nowMs;
    if (rem <= 0) {
      state.lockoutUntilMs = null;
      saveState();
      banner.classList.add('hidden');
      playAlarmTone();
      triggerBrowserNotification('429201 soğuma süresi doldu', 'Temiz IP ve gizli sekme ile tekrar deneyebilirsin.');
      showToast('429201 soğuma süresi doldu');
      return;
    }
    banner.classList.remove('hidden');
    document.getElementById('lockoutTimer').textContent = formatHms(rem);
    const endTr = getTrNowParts(state.lockoutUntilMs);
    document.getElementById('lockoutUntil').textContent = `${pad2(endTr.hour)}:${pad2(endTr.minute)} TR`;
  }

  function renderDayRuler(items, isToday, nowTr, nowMs) {
    const track = document.getElementById('dayRulerTrack');
    const minHour = 9 * 60;
    const maxHour = 17 * 60;
    const span = maxHour - minHour;

    // Group pins by hhmm so overlapping times show one crisp marker
    const seen = new Map();
    items.forEach((item) => {
      const [h, m] = item.hhmm.split(':').map(Number);
      const mins = h * 60 + m;
      const pct = Math.max(0, Math.min(100, ((mins - minHour) / span) * 100));
      const isPast = item.utcMs + 5 * 60 * 1000 <= nowMs;
      const existing = seen.get(item.hhmm);
      if (!existing) {
        seen.set(item.hhmm, {
          pct,
          primary: item.center.primary,
          past: isPast,
          label: `${item.hhmm} ${item.center.name}`
        });
      } else {
        existing.primary = existing.primary || item.center.primary;
        existing.label += `, ${item.center.name}`;
      }
    });

    let html = '';
    seen.forEach((pin) => {
      const cls = ['ruler-pin', pin.primary ? 'is-primary' : '', pin.past ? 'is-past' : ''].filter(Boolean).join(' ');
      html += `<span class="${cls}" style="left:${pin.pct}%" title="${pin.label}"></span>`;
    });

    if (isToday) {
      const nowMins = nowTr.hour * 60 + nowTr.minute;
      if (nowMins >= minHour && nowMins <= maxHour) {
        const nowPct = ((nowMins - minHour) / span) * 100;
        html += `<span class="ruler-now" style="left:${nowPct}%" title="Şu an"></span>`;
      }
    }

    track.innerHTML = html;
  }

  function renderTodayTimeline(nowMs = Date.now()) {
    const tr = getTrNowParts(nowMs);
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    const container = document.getElementById('todayTimeline');
    const titleEl = document.getElementById('timelineTitle');
    const subEl = document.getElementById('timelineSub');

    if (!enabled.length) {
      container.innerHTML = '<div class="empty-state">Takvim sekmesinden en az bir merkez aç.</div>';
      document.getElementById('dayRulerTrack').innerHTML = '';
      return;
    }

    let displayDay = tr.dow;
    let dayOffset = 0;
    if (tr.dow > 5) {
      displayDay = 1;
      dayOffset = 8 - tr.dow;
    } else {
      const anyLeftToday = enabled.some((c) => {
        const [h, m] = c.schedule[tr.dow].split(':').map(Number);
        const utc = trDateTimeToUtcMs(tr.year, tr.month, tr.day, h, m, 0);
        return utc + 5 * 60 * 1000 > nowMs;
      });
      if (!anyLeftToday) {
        dayOffset = tr.dow === 5 ? 3 : 1;
        displayDay = tr.dow === 5 ? 1 : tr.dow + 1;
      }
    }

    const targetDate = addDaysToTrDate(tr.year, tr.month, tr.day, dayOffset);
    const isToday = dayOffset === 0;
    titleEl.textContent = isToday
      ? `Bugün, ${DAY_NAMES[displayDay]}`
      : `${DAY_NAMES[displayDay]}, ${pad2(targetDate.day)}.${pad2(targetDate.month)}`;
    subEl.textContent = `${enabled.length} merkez takipte, alarm ${state.leadMinutes} dk önce`;

    const items = enabled
      .map((c) => {
        const hhmm = c.schedule[displayDay];
        const [h, m] = hhmm.split(':').map(Number);
        const utcMs = trDateTimeToUtcMs(targetDate.year, targetDate.month, targetDate.day, h, m, 0);
        return { center: c, hhmm, utcMs };
      })
      .sort((a, b) => a.utcMs - b.utcMs || (b.center.primary ? 1 : 0) - (a.center.primary ? 1 : 0));

    renderDayRuler(items, isToday, tr, nowMs);

    const firstUpcomingMs = items.find((i) => i.utcMs + 5 * 60 * 1000 > nowMs)?.utcMs;

    container.innerHTML = items.map((item) => {
      const diff = item.utcMs - nowMs;
      let rowCls = 'slot-row';
      let statusTxt = 'Bekliyor';
      let statusCls = 'upcoming';

      if (diff + 5 * 60 * 1000 <= 0) {
        rowCls += ' is-past';
        statusTxt = 'Geçti';
        statusCls = 'past';
      } else if (diff <= 0) {
        rowCls += ' is-next';
        statusTxt = 'Şimdi';
        statusCls = 'next';
      } else if (diff <= state.leadMinutes * 60 * 1000) {
        rowCls += ' is-prep';
        statusTxt = `${Math.ceil(diff / 60000)} dk`;
        statusCls = 'prep';
      } else if (item.utcMs === firstUpcomingMs) {
        rowCls += ' is-next';
        statusTxt = 'Sıradaki';
        statusCls = 'next';
      }

      const alarmTime = subtractMinutesFromTimeStr(item.hhmm, state.leadMinutes);
      const badge = item.center.primary ? '<span class="region-tag">Bölgen</span>' : '';

      return `
        <div class="${rowCls}">
          <div class="slot-left">
            <div class="slot-time-col num">
              <span class="slot-open-time">${item.hhmm}</span>
              <span class="slot-alarm-sub">${BELL_SVG} ${alarmTime}</span>
            </div>
            <div class="slot-info">
              <div class="slot-city-line">
                <span class="slot-city">${item.center.name}</span>
                ${badge}
              </div>
              <div class="slot-region">${item.center.region}</div>
            </div>
          </div>
          <span class="slot-status ${statusCls}">${statusTxt}</span>
        </div>
      `;
    }).join('');
  }

  function renderBookedBanner() {
    const banner = document.getElementById('bookedBanner');
    if (!state.booked) {
      banner.classList.add('hidden');
      return;
    }
    banner.classList.remove('hidden');
    document.getElementById('bookedCity').textContent = state.booked.city;
    const [y, m, d] = (state.booked.date || '').split('-');
    const prettyDate = d ? `${d}.${m}.${y}` : state.booked.date;
    document.getElementById('bookedDatetime').textContent = `${prettyDate} ${state.booked.time}`;
    const parts = [];
    if (state.booked.ref) parts.push(`Ref: ${state.booked.ref}`);
    if (state.booked.note) parts.push(state.booked.note);
    document.getElementById('bookedMeta').textContent = parts.join(', ') || '235 USD temiz nakit, e-Konsulat çıktısı ve tam dosya hazır olsun.';
  }

  function renderCityToggles() {
    const grid = document.getElementById('cityToggleGrid');
    grid.innerHTML = CENTERS.map((c) => {
      const on = state.enabledCities.includes(c.id);
      return `
        <button class="city-pill ${on ? 'active' : ''}" data-city-toggle="${c.id}" type="button" aria-pressed="${on}">
          <span class="cp-dot" aria-hidden="true"></span>
          <span>${c.name}</span>
        </button>
      `;
    }).join('');

    const allOn = state.enabledCities.length === CENTERS.length;
    document.getElementById('toggleAllCitiesBtn').textContent = allOn ? 'Sadece İST & İZM' : 'Tümünü seç';
    document.getElementById('activeCitiesStat').textContent = `${state.enabledCities.length}/${CENTERS.length}`;
    document.getElementById('leadMinStat').textContent = `${state.leadMinutes} dk önce`;
    renderPushSummary();
  }

  function renderDaySchedule() {
    const tr = getTrNowParts();
    if (!state.selectedDay) {
      state.selectedDay = tr.dow <= 5 ? tr.dow : 1;
    }
    const day = state.selectedDay;

    document.querySelectorAll('#dayTabs .seg-btn').forEach((btn) => {
      const active = Number(btn.dataset.day) === day;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const list = document.getElementById('daySlotsList');
    const items = CENTERS
      .map((c) => ({
        center: c,
        hhmm: c.schedule[day],
        enabled: state.enabledCities.includes(c.id)
      }))
      .sort((a, b) => a.hhmm.localeCompare(b.hhmm));

    list.innerHTML = items.map(({ center, hhmm, enabled }) => {
      const alarmTime = subtractMinutesFromTimeStr(hhmm, state.leadMinutes);
      return `
        <div class="slot-row ${enabled ? '' : 'is-past'}">
          <div class="slot-left">
            <div class="slot-time-col num">
              <span class="slot-open-time">${hhmm}</span>
              <span class="slot-alarm-sub">${BELL_SVG} ${alarmTime}</span>
            </div>
            <div class="slot-info">
              <div class="slot-city-line">
                <span class="slot-city">${center.name}</span>
                ${center.primary ? '<span class="region-tag">Bölgen</span>' : ''}
              </div>
              <div class="slot-region">${center.region}</div>
            </div>
          </div>
          <span class="slot-status ${enabled ? 'upcoming' : 'past'}">${enabled ? 'Takipte' : 'Kapalı'}</span>
        </div>
      `;
    }).join('');

    const table = document.getElementById('scheduleMatrix');
    const todayDow = tr.dow;
    const dayCls = (d) => (d === todayDow ? ' class="is-today"' : '');
    const head = `<thead><tr><th scope="col">Merkez</th>${[1, 2, 3, 4, 5].map((d) => `<th scope="col"${dayCls(d)}>${DAY_SHORT[d]}</th>`).join('')}</tr></thead>`;
    const body = CENTERS.map((c) => {
      const off = !state.enabledCities.includes(c.id);
      const cells = [1, 2, 3, 4, 5].map((d) => `<td${dayCls(d)}>${c.schedule[d]}</td>`).join('');
      return `<tr class="${off ? 'dimmed' : ''}"><td>${c.name}</td>${cells}</tr>`;
    }).join('');
    table.innerHTML = head + `<tbody>${body}</tbody>`;
  }

  function renderLogs() {
    const el = document.getElementById('logList');
    if (!state.logs.length) {
      el.innerHTML = '<div class="empty-state">Henüz kayıt yok. Bir sonraki denemeden sonra Radar’daki üç düğmeden birine dokun.</div>';
      return;
    }
    const labelMap = {
      no_slot: { txt: 'Slot yok', cls: '' },
      locked: { txt: '429201 kilit', cls: 'badge-amber' },
      booked: { txt: 'Randevu alındı', cls: 'badge-green' }
    };
    el.innerHTML = state.logs.slice(0, 25).map((log) => {
      const info = labelMap[log.type] || { txt: log.type, cls: '' };
      return `
        <div class="log-row">
          <div>
            <div class="row-title">${log.cities}</div>
            <div class="row-sub num">${log.timeLabel}</div>
          </div>
          <span class="badge ${info.cls}">${info.txt}</span>
        </div>
      `;
    }).join('');
  }

  function renderDocs() {
    const container = document.getElementById('docsContainer');
    const groups = [...new Set(DEFAULT_DOCS.map((d) => d.group))];
    let doneCount = 0;
    DEFAULT_DOCS.forEach((d) => { if (state.docs[d.id]) doneCount++; });
    const total = DEFAULT_DOCS.length;
    const pct = Math.round((doneCount / total) * 100);

    document.getElementById('docsBadge').textContent = `${doneCount}/${total}`;
    document.getElementById('docsBarFill').style.width = `${pct}%`;
    document.getElementById('docsProgressStat').textContent = `%${pct}`;
    document.getElementById('docsCountStat').textContent = `${doneCount}/${total} hazır`;

    container.innerHTML = groups.map((g) => {
      const items = DEFAULT_DOCS.filter((d) => d.group === g);
      return `
        <div class="doc-section-title">${g}</div>
        <div class="sheet">
          ${items.map((item) => {
            const isDone = !!state.docs[item.id];
            return `
              <div class="doc-row ${isDone ? 'done' : ''}" data-doc-id="${item.id}" role="checkbox" aria-checked="${isDone}" tabindex="0">
                <span class="doc-box" aria-hidden="true">${isDone ? CHECK_SVG : ''}</span>
                <div>
                  <div class="row-title">${item.title}</div>
                  <div class="row-sub">${item.note}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('');
  }

  function renderCopyCards() {
    const grid = document.getElementById('copyGrid');
    grid.innerHTML = COPY_ITEMS.map((item, idx) => `
      <button class="copy-row" data-copy-idx="${idx}" type="button">
        <div>
          <span class="copy-k">${item.k}</span>
          <span class="copy-v">${item.v}</span>
        </div>
        <span class="copy-action">Kopyala</span>
      </button>
    `).join('');
  }

  function renderPushSummary() {
    const el = document.getElementById('pushSummary');
    if (!el) return;
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    const uniqueSlots = new Set();
    for (let dow = 1; dow <= 5; dow++) {
      enabled.forEach((c) => uniqueSlots.add(`${dow}_${c.schedule[dow]}`));
    }
    const cityStr = enabled.length === CENTERS.length
      ? 'Tüm Türkiye (6 merkez)'
      : enabled.map((c) => c.name).join(', ') || 'Seçim yok';
    el.textContent =
      `${cityStr}: hafta içi ${uniqueSlots.size} açılış penceresi, her birinden ${state.leadMinutes} dk önce bildirim.`;
  }

  function renderAlertsControls() {
    document.querySelectorAll('#leadMinutesGroup .seg-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.min) === state.leadMinutes);
    });
    document.getElementById('soundToggle').checked = !!state.soundEnabled;
    updateNotifStatusUI();
    renderPushSummary();
  }

  // ==================== NAVIGATION & TOAST ====================
  function switchTab(tabName) {
    const valid = ['radar', 'schedule', 'docs', 'alerts'];
    if (!valid.includes(tabName)) tabName = 'radar';
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.dataset.view === tabName));
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    window.scrollTo(0, 0);
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function addLog(type, customLabel) {
    const tr = getTrNowParts();
    const timeLabel = `${pad2(tr.day)}.${pad2(tr.month)} ${DAY_SHORT[tr.dow]} ${pad2(tr.hour)}:${pad2(tr.minute)} TR`;
    const cities = customLabel || (currentNextGroup ? currentNextGroup.centers.map((c) => c.name).join(', ') : 'Genel kontrol');
    state.logs.unshift({ id: Date.now(), type, cities, timeLabel });
    state.logs = state.logs.slice(0, 50);
    saveState();
    renderLogs();
  }

  // ==================== MODAL ====================
  function openBookedModal() {
    const modal = document.getElementById('bookedModal');
    const delBtn = document.getElementById('deleteBookedBtn');
    modalReturnFocus = document.activeElement;
    if (state.booked) {
      document.getElementById('bfCity').value = state.booked.city;
      document.getElementById('bfDate').value = state.booked.date;
      document.getElementById('bfTime').value = state.booked.time;
      document.getElementById('bfRef').value = state.booked.ref || '';
      document.getElementById('bfNote').value = state.booked.note || '';
      delBtn.classList.remove('hidden');
    } else {
      const tr = getTrNowParts();
      const suggested = addDaysToTrDate(tr.year, tr.month, tr.day, 5);
      document.getElementById('bfDate').value = `${suggested.year}-${pad2(suggested.month)}-${pad2(suggested.day)}`;
      document.getElementById('bfTime').value = '09:30';
      document.getElementById('bfRef').value = '';
      document.getElementById('bfNote').value = '';
      delBtn.classList.add('hidden');
    }
    modal.classList.remove('hidden');
    if (window.matchMedia('(min-width: 840px)').matches) {
      document.getElementById('bfCity').focus();
    } else {
      document.getElementById('closeBookedModalBtn').focus();
    }
  }

  function closeBookedModal() {
    document.getElementById('bookedModal').classList.add('hidden');
    if (modalReturnFocus instanceof HTMLElement) modalReturnFocus.focus();
    modalReturnFocus = null;
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (btn.tagName === 'A') e.preventDefault();
        switchTab(btn.dataset.tab);
      });
    });

    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto));
    });

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme(state.theme);
    });

    document.getElementById('statDocsTile').addEventListener('click', () => switchTab('docs'));
    document.getElementById('statCitiesTile').addEventListener('click', () => switchTab('schedule'));

    document.getElementById('quickPushBtn').addEventListener('click', () => {
      if (pushSubscribed) {
        switchTab('alerts');
      } else {
        enablePushNotifications(true);
      }
    });

    document.querySelectorAll('[data-quick-log]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.quickLog;
        addLog(type);
        if (type === 'locked') {
          state.lockoutUntilMs = Date.now() + 3 * 60 * 60 * 1000;
          saveState();
          renderLockout(Date.now());
          showToast('429201 kaydedildi, 3 saat soğuma başladı');
        } else {
          showToast('Slot yok olarak kaydedildi');
        }
      });
    });

    document.getElementById('clearLockoutBtn').addEventListener('click', () => {
      state.lockoutUntilMs = null;
      saveState();
      renderLockout(Date.now());
      showToast('Kilit sayacı kapatıldı');
    });

    document.querySelectorAll('[data-lock-hours]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hrs = Number(btn.dataset.lockHours);
        state.lockoutUntilMs = Date.now() + hrs * 3600 * 1000;
        saveState();
        renderLockout(Date.now());
        showToast(`${hrs} saatlik 429201 soğuma başlatıldı`);
        switchTab('radar');
      });
    });

    document.getElementById('cityToggleGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-city-toggle]');
      if (!btn) return;
      const id = btn.dataset.cityToggle;
      if (state.enabledCities.includes(id)) {
        if (state.enabledCities.length === 1) {
          showToast('En az bir şehir seçili kalmalı');
          return;
        }
        state.enabledCities = state.enabledCities.filter((x) => x !== id);
      } else {
        state.enabledCities.push(id);
      }
      saveState();
      renderCityToggles();
      renderDaySchedule();
      renderTodayTimeline();
      renderLiveTick();
      syncPushPreferencesSilently();
    });

    document.getElementById('toggleAllCitiesBtn').addEventListener('click', () => {
      if (state.enabledCities.length === CENTERS.length) {
        state.enabledCities = ['istanbul', 'izmir'];
        showToast('Sadece İstanbul ve İzmir seçildi');
      } else {
        state.enabledCities = CENTERS.map((c) => c.id);
        showToast('Tüm altı merkez seçildi');
      }
      saveState();
      renderCityToggles();
      renderDaySchedule();
      renderTodayTimeline();
      renderLiveTick();
      syncPushPreferencesSilently();
    });

    document.getElementById('dayTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      state.selectedDay = Number(btn.dataset.day);
      saveState();
      renderDaySchedule();
    });

    document.getElementById('clearLogsBtn').addEventListener('click', () => {
      if (!state.logs.length) return;
      state.logs = [];
      saveState();
      renderLogs();
      showToast('Deneme günlüğü temizlendi');
    });

    const toggleDoc = (row) => {
      const id = row.dataset.docId;
      state.docs[id] = !state.docs[id];
      saveState();
      renderDocs();
    };

    document.getElementById('docsContainer').addEventListener('click', (e) => {
      const row = e.target.closest('[data-doc-id]');
      if (row) toggleDoc(row);
    });

    document.getElementById('docsContainer').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const row = e.target.closest('[data-doc-id]');
      if (row) {
        e.preventDefault();
        toggleDoc(row);
      }
    });

    document.getElementById('copyGrid').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-copy-idx]');
      if (!btn) return;
      const item = COPY_ITEMS[Number(btn.dataset.copyIdx)];
      try {
        await navigator.clipboard.writeText(item.v);
        showToast(`Kopyalandı: ${item.k}`);
      } catch {
        showToast(item.v);
      }
    });

    document.getElementById('leadMinutesGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-min]');
      if (!btn) return;
      state.leadMinutes = Number(btn.dataset.min);
      saveState();
      renderAlertsControls();
      renderCityToggles();
      renderDaySchedule();
      renderTodayTimeline();
      renderLiveTick();
      syncPushPreferencesSilently();
      showToast(`Uyarı süresi ${state.leadMinutes} dk olarak güncellendi`);
    });

    document.getElementById('soundToggle').addEventListener('change', (e) => {
      state.soundEnabled = e.target.checked;
      saveState();
      if (state.soundEnabled) playAlarmTone();
    });

    document.getElementById('enableNotifBtn').addEventListener('click', () => enablePushNotifications(true));
    document.getElementById('testAlertBtn').addEventListener('click', sendServerTestPush);
    document.getElementById('disableNotifBtn').addEventListener('click', disablePushNotifications);

    document.getElementById('openBookedModalBtn').addEventListener('click', openBookedModal);
    document.getElementById('editBookedBtn').addEventListener('click', openBookedModal);
    document.getElementById('closeBookedModalBtn').addEventListener('click', closeBookedModal);
    document.getElementById('bookedModal').addEventListener('click', (e) => {
      if (e.target.id === 'bookedModal') closeBookedModal();
    });
    document.getElementById('bookedModal').addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const modal = e.currentTarget;
      const focusable = [...modal.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.classList.contains('hidden'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeBookedModal();
    });

    document.getElementById('bookedForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.booked = {
        city: document.getElementById('bfCity').value,
        date: document.getElementById('bfDate').value,
        time: document.getElementById('bfTime').value,
        ref: document.getElementById('bfRef').value.trim(),
        note: document.getElementById('bfNote').value.trim()
      };
      addLog('booked', `${state.booked.city} (${state.booked.date} ${state.booked.time})`);
      saveState();
      renderBookedBanner();
      closeBookedModal();
      playAlarmTone();
      showToast('Randevun kaydedildi');
    });

    document.getElementById('deleteBookedBtn').addEventListener('click', () => {
      state.booked = null;
      saveState();
      renderBookedBanner();
      closeBookedModal();
      showToast('Randevu kaydı silindi');
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js')
        .then(() => refreshPushStatus())
        .catch(() => updateNotifStatusUI());
    } else {
      updateNotifStatusUI();
    }
  }

  function init() {
    applyTheme(state.theme);
    const hashTab = location.hash.replace('#', '');
    if (['radar', 'schedule', 'docs', 'alerts'].includes(hashTab)) {
      switchTab(hashTab);
    }
    renderBookedBanner();
    renderCityToggles();
    renderDaySchedule();
    renderLogs();
    renderDocs();
    renderCopyCards();
    renderAlertsControls();
    renderLiveTick();
    bindEvents();
    registerServiceWorker();
    setInterval(renderLiveTick, 1000);
    // first-load entrance plays once; later tab switches stay still
    setTimeout(() => document.documentElement.classList.add('is-settled'), 1400);
  }

  init();
})();
