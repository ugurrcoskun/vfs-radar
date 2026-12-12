(() => {
  'use strict';

  const STORAGE_KEY = 'vfs_radar_pl_state_v1';
  const TR_OFFSET_MS = 3 * 60 * 60 * 1000; // Turkey is permanently UTC+3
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
    1: 'PZT',
    2: 'SAL',
    3: 'ÇAR',
    4: 'PER',
    5: 'CUM',
    6: 'CMT',
    7: 'PAZ'
  };

  const ICS_BYDAY = { 1: 'MO', 2: 'TU', 3: 'WE', 4: 'TH', 5: 'FR' };

  // Known weekly slot opening times (Turkey time, Mon=1 .. Fri=5)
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

  // Personalized Erasmus D Visa (Zero-Grant) checklist
  const DEFAULT_DOCS = [
    {
      group: 'Tamamlananlar & Hazırlar',
      id: 'doc_passport',
      title: 'Pasaport (en az Ekim 2027 geçerli + 2 boş sayfa)',
      note: 'Kimlik sayfası ve son 3 yıl vizelerin fotokopisi ile.',
      defaultDone: true
    },
    {
      group: 'Tamamlananlar & Hazırlar',
      id: 'doc_acceptance',
      title: 'BUT Kabul Mektubu (Acceptance Letter)',
      note: '25.02.2027 – 07.07.2027 · Renkli çıktı al.',
      defaultDone: true
    },
    {
      group: 'Tamamlananlar & Hazırlar',
      id: 'doc_ola',
      title: '3 Taraflı İmzalı OLA (Learning Agreement)',
      note: 'Sen, Esma Hoca ve Servando imzalı PDF çıktısı.',
      defaultDone: true
    },
    {
      group: 'Tamamlananlar & Hazırlar',
      id: 'doc_dorm_apply',
      title: 'BUT Yurt Başvurusu (Şubat 2027)',
      note: 'Form gönderildi — erken teyit maili takip ediliyor.',
      defaultDone: true
    },
    {
      group: 'Kritik Bekleyenler',
      id: 'doc_dorm_confirm',
      title: 'Resmî Yurt / Konaklama Onay Belgesi',
      note: 'Yurt adı, adresi ve aylık ücret yazılı olmalı (dormitory@pb.edu.pl).',
      defaultDone: false
    },
    {
      group: 'Kritik Bekleyenler',
      id: 'doc_comu_letter',
      title: 'ÇOMÜ İngilizce Hibesiz Erasmus Seçilme Yazısı',
      note: 'erasmusogrenim@comu.edu.tr · İmzalı/mühürlü konsolosluk hitaplı.',
      defaultDone: false
    },
    {
      group: 'Kritik Bekleyenler',
      id: 'doc_sponsor_notary',
      title: 'Noter Onaylı Sponsor Taahhütnamesi (Anne/Baba)',
      note: '25.02–07.07.2027 tüm eğitim, konaklama, yaşam ve dönüş masrafları.',
      defaultDone: false
    },
    {
      group: 'Kritik Bekleyenler',
      id: 'doc_bank',
      title: 'Sponsorun Son 3 Aylık Banka Dökümü + İmza Sirküleri',
      note: 'Randevudan en fazla 7–10 gün önce alınmış, kaşeli/ıslak imzalı (~3.000–3.500 € karşılığı).',
      defaultDone: false
    },
    {
      group: 'Kritik Bekleyenler',
      id: 'doc_income',
      title: 'Sponsor Gelir Belgeleri',
      note: 'Son 3 ay maaş bordrosu + SGK + işyeri yazısı (veya emekli maaş dökümü).',
      defaultDone: false
    },
    {
      group: 'Kritik Bekleyenler',
      id: 'doc_insurance',
      title: 'Seyahat Sağlık Sigortası (Min. 30.000 € · İngilizce)',
      note: '22.02.2027 – 10.07.2027 kesintisiz · Polonya onaylı şirket + makbuz.',
      defaultDone: false
    },
    {
      group: 'Randevu Öncesi Son Adımlar',
      id: 'doc_ekonsulat',
      title: 'e-Konsulat Ulusal D Vize Formu (İmzalı)',
      note: 'secure.e-konsulat.gov.pl üzerinden doldurulup mavi kalemle imzalanacak.',
      defaultDone: false
    },
    {
      group: 'Randevu Öncesi Son Adımlar',
      id: 'doc_protocol',
      title: 'Pasaport Protokolü (Nüfus Müdürlüğü)',
      note: 'Nüfus Müdürlüğünden alınıyor.',
      defaultDone: false
    },
    {
      group: 'Randevu Öncesi Son Adımlar',
      id: 'doc_edevlet',
      title: 'e-Devlet & Okul Evrakları',
      note: 'İngilizce öğrenci belgesi, transkript, dil belgesi, lise diploması, ikametgah, adli sicil, tam tekmil nüfus kayıt örneği.',
      defaultDone: false
    },
    {
      group: 'Randevu Öncesi Son Adımlar',
      id: 'doc_photo_fee',
      title: '2 Adet 35×45 mm Biyometrik Foto + 235 USD Nakit',
      note: 'Dolar banknotları yırtıksız, temiz, yeni seri olmalı.',
      defaultDone: false
    }
  ];

  const COPY_ITEMS = [
    { k: 'BUT Adres (e-Konsulat)', v: 'Bialystok University of Technology, 45A Wiejska Street, 15-351 Bialystok, Poland' },
    { k: 'BUT Yetkili Kişi', v: 'Servando Herrera Zuazo' },
    { k: 'BUT Koordinatör Mail & Tel', v: 's.zuazo@pb.edu.pl / +48 85 746 90 47' },
    { k: 'Kabul Mektubu Tarihleri', v: '25.02.2027 - 07.07.2027' },
    { k: 'Önerilen Vize & Sigorta Aralığı', v: '22.02.2027 - 10.07.2027' },
    { k: 'ÇOMÜ Erasmus Ofisi', v: 'erasmusogrenim@comu.edu.tr' },
    { k: 'BUT Yurt İdaresi', v: 'dormitory@pb.edu.pl' },
    { k: 'VFS İstanbul Destek', v: 'info.pltrist@vfshelpline.com · +90 212 970 45 18' },
    { k: 'VFS Ankara Destek', v: 'info.pltr@vfshelpline.com · +90 212 373 58 01' }
  ];

  // ==================== STATE ====================
  function defaultState() {
    const docs = {};
    DEFAULT_DOCS.forEach((d) => { docs[d.id] = d.defaultDone; });
    return {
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

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }

  // ==================== TURKEY TIME HELPERS ====================
  function getTrNowParts(nowMs = Date.now()) {
    const shifted = new Date(nowMs + TR_OFFSET_MS);
    const jsDay = shifted.getUTCDay(); // 0=Sun..6=Sat
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth() + 1,
      day: shifted.getUTCDate(),
      dow: jsDay === 0 ? 7 : jsDay, // 1=Mon..7=Sun
      hour: shifted.getUTCHours(),
      minute: shifted.getUTCMinutes(),
      second: shifted.getUTCSeconds(),
      ms: shifted.getUTCMilliseconds()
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

  function formatCountdown(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (days > 0) {
      return `${days}g ${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
    }
    return `${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
  }

  // Build upcoming grouped opening windows (same day + same HH:MM grouped together)
  function getNextOpeningGroup(nowMs = Date.now()) {
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    if (!enabled.length) return null;

    const tr = getTrNowParts(nowMs);
    const groupsMap = new Map();

    // Look ahead 8 days to cover full week + weekend rollover
    for (let dOff = 0; dOff <= 8; dOff++) {
      const target = addDaysToTrDate(tr.year, tr.month, tr.day, dOff);
      if (target.dow > 5) continue; // Mon-Fri only

      for (const center of enabled) {
        const hhmm = center.schedule[target.dow];
        if (!hhmm) continue;
        const [h, m] = hhmm.split(':').map(Number);
        const utcMs = trDateTimeToUtcMs(target.year, target.month, target.day, h, m, 0);
        // Keep active window for 5 minutes after opening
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
  function playAlarmTone() {
    if (!state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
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
    } catch {
      // AudioContext blocked before gesture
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
        // ignore on restricted iOS Safari outside PWA
      }
    }
  }

  function updateNotifStatusUI() {
    const pill = document.getElementById('notifStatusPill');
    const btn = document.getElementById('enableNotifBtn');
    if (!('Notification' in window)) {
      pill.textContent = 'Desteklenmiyor';
      pill.className = 'pill';
      btn.textContent = 'Tarayıcı Desteklemiyor';
      btn.disabled = true;
      return;
    }
    const perm = Notification.permission;
    if (perm === 'granted') {
      pill.textContent = 'AKTİF';
      pill.className = 'pill pill-green';
      btn.textContent = 'Bildirimler Açık ✓';
    } else if (perm === 'denied') {
      pill.textContent = 'ENGELLİ';
      pill.className = 'pill pill-red';
      btn.textContent = 'Ayarlardan İzin Ver';
    } else {
      pill.textContent = 'İZİN BEKLİYOR';
      pill.className = 'pill pill-amber';
      btn.textContent = 'Bildirim İzni Ver';
    }
  }

  // ==================== ICS CALENDAR GENERATOR ====================
  function generateIcsContent() {
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    if (!enabled.length) return null;

    const lead = state.leadMinutes;
    const weeks = state.icsWeeks;
    const nowTr = getTrNowParts();
    const dtstamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    // Group by (dow, hhmm) so simultaneous openings become one clean alert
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
      // Find next occurrence of this weekday in TR time
      let delta = (slot.dow - nowTr.dow + 7) % 7;
      if (delta === 0) {
        const nowMin = nowTr.hour * 60 + nowTr.minute;
        if (nowMin >= h * 60 + m) delta = 7;
      }
      const firstDate = addDaysToTrDate(nowTr.year, nowTr.month, nowTr.day, delta);
      const dtStart = `${firstDate.year}${pad2(firstDate.month)}${pad2(firstDate.day)}T${pad2(h)}${pad2(m)}00`;
      const endMinTotal = h * 60 + m + 15;
      const dtEnd = `${firstDate.year}${pad2(firstDate.month)}${pad2(firstDate.day)}T${pad2(Math.floor(endMinTotal / 60))}${pad2(endMinTotal % 60)}00`;

      const cityList = slot.centers.map((c) => c.name).join(' · ');
      const uid = `vfs-pl-${slot.dow}-${slot.hhmm.replace(':', '')}-${lead}m@vfsradar.local`;
      const desc = [
        `Polonya Ulusal D Vizesi (ERASMUS D) slot açılışı: ${cityList} (${slot.hhmm} TR).`,
        'Giriş: https://visa.vfsglobal.com/tur/tr/pol/login',
        'Hazırlık: VPN kapalı, gizli sekme, tek sekme, pasaport + kart + Türk GSM hazır.'
      ].join('\\n');

      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART;TZID=Europe/Istanbul:${dtStart}`,
        `DTEND;TZID=Europe/Istanbul:${dtEnd}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${ICS_BYDAY[slot.dow]};COUNT=${weeks}`,
        `SUMMARY:VFS Polonya Açılış (${slot.hhmm}) · ${cityList}`,
        `DESCRIPTION:${desc}`,
        'URL:https://visa.vfsglobal.com/tur/tr/pol/login',
        'BEGIN:VALARM',
        `TRIGGER:-PT${lead}M`,
        'ACTION:DISPLAY',
        `DESCRIPTION:${lead} dk sonra VFS Polonya (${cityList}) açılıyor! ERASMUS D kategorisi için hazırlan.`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function downloadIcs() {
    const ics = generateIcsContent();
    if (!ics) {
      showToast('Önce en az 1 şehir seç.');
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
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Takvim indirildi (${state.leadMinutes} dk kala alarmlı)`);
  }

  // ==================== RENDERING ====================
  function renderLiveTick() {
    const nowMs = Date.now();
    const tr = getTrNowParts(nowMs);

    // Top clock
    document.getElementById('trClock').textContent = `${pad2(tr.hour)}:${pad2(tr.minute)}:${pad2(tr.second)}`;

    // Departure countdown
    const depMs = Date.parse(DEPARTURE_ISO);
    const daysLeft = Math.max(0, Math.ceil((depMs - nowMs) / 86400000));
    document.getElementById('daysToDeparture').textContent = `${daysLeft} gün`;

    // Lockout timer
    renderLockout(nowMs);

    // Hero next opening
    const next = getNextOpeningGroup(nowMs);
    currentNextGroup = next;
    const heroCard = document.getElementById('heroCard');
    const heroStatusText = document.getElementById('heroStatusText');
    const heroDayTime = document.getElementById('heroDayTime');
    const heroCities = document.getElementById('heroCities');
    const heroJurisdiction = document.getElementById('heroJurisdiction');
    const heroCountdown = document.getElementById('heroCountdown');
    const heroCaption = document.getElementById('heroCaption');
    const heroProgress = document.getElementById('heroProgressBar');

    if (!next) {
      heroCard.classList.remove('is-prep', 'is-live');
      heroStatusText.textContent = 'MERKEZ SEÇİLMEDİ';
      heroDayTime.textContent = '—';
      heroCities.textContent = 'Takvim’den şehir seç';
      heroJurisdiction.textContent = 'En az bir VFS merkezi aktif olmalı';
      heroCountdown.textContent = '--:--:--';
      heroCaption.textContent = 'Türkiye saati (UTC+3)';
      heroProgress.style.width = '0%';
      return;
    }

    const diffMs = next.utcMs - nowMs;
    const leadMs = state.leadMinutes * 60 * 1000;
    const cityNames = next.centers.map((c) => c.name).join(' · ');
    const regions = [...new Set(next.centers.map((c) => c.region))].join(' + ');

    heroDayTime.textContent = `${DAY_SHORT[next.dow]} ${next.hhmm}`;
    heroCities.textContent = cityNames;
    heroJurisdiction.textContent = regions;

    if (diffMs <= 0) {
      // Currently live opening window (0 to +5 min)
      heroCard.classList.remove('is-prep');
      heroCard.classList.add('is-live');
      heroStatusText.textContent = 'AÇILIŞ ŞU AN AKTİF';
      heroCountdown.textContent = 'ŞİMDİ GİR!';
      heroCaption.textContent = `${next.hhmm} slot penceresi açık · ERASMUS D seç`;
      heroProgress.style.width = '100%';

      const liveKey = `live_${next.key}`;
      if (!firedAlerts.has(liveKey)) {
        firedAlerts.add(liveKey);
        playAlarmTone();
        triggerBrowserNotification(
          `VFS Polonya ŞİMDİ AÇILDI (${next.hhmm})`,
          `${cityNames} · Ulusal Vize D → ERASMUS D kategorisini kontrol et!`
        );
      }
    } else if (diffMs <= leadMs) {
      // Prep mode (within leadMinutes, e.g. <= 10 min)
      heroCard.classList.remove('is-live');
      heroCard.classList.add('is-prep');
      heroStatusText.textContent = `SON ${state.leadMinutes} DK · HAZIRLAN`;
      heroCountdown.textContent = formatCountdown(diffMs);
      heroCaption.textContent = `VPN kapalı, gizli sekmede girişe hazır ol`;
      const pct = Math.min(100, Math.max(8, ((leadMs - diffMs) / leadMs) * 100));
      heroProgress.style.width = `${pct}%`;

      const prepKey = `prep_${next.key}_${state.leadMinutes}`;
      if (!firedAlerts.has(prepKey)) {
        firedAlerts.add(prepKey);
        playAlarmTone();
        triggerBrowserNotification(
          `${state.leadMinutes} dk kaldı! VFS Polonya (${next.hhmm})`,
          `${cityNames} açılıyor. Pasaport, kart ve Türk GSM hazır olsun.`
        );
      }
    } else {
      heroCard.classList.remove('is-prep', 'is-live');
      const isToday = next.year === tr.year && next.month === tr.month && next.day === tr.day;
      heroStatusText.textContent = isToday ? 'BUGÜN SIRADAKİ' : `${DAY_NAMES[next.dow].toUpperCase()} AÇILIŞI`;
      heroCountdown.textContent = formatCountdown(diffMs);
      heroCaption.textContent = `${state.leadMinutes} dk kala alarm: ${subtractMinutesFromTimeStr(next.hhmm, state.leadMinutes)} TR`;
      // Smooth progress within last 6 hours
      const sixHours = 6 * 3600 * 1000;
      const pct = diffMs < sixHours ? ((sixHours - diffMs) / sixHours) * 100 : 4;
      heroProgress.style.width = `${Math.max(4, Math.min(100, pct))}%`;
    }

    // Refresh timeline statuses once per minute or on start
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
      triggerBrowserNotification('429201 Soğuma Süresi Bitti', 'Temiz IP / mobil veri + gizli sekme ile tekrar deneyebilirsin.');
      showToast('429201 soğuma süresi doldu!');
      return;
    }
    banner.classList.remove('hidden');
    document.getElementById('lockoutTimer').textContent = formatCountdown(rem);
    const endTr = getTrNowParts(state.lockoutUntilMs);
    document.getElementById('lockoutUntil').textContent = `Açılış: ${pad2(endTr.hour)}:${pad2(endTr.minute)} TR`;
  }

  function renderTodayTimeline(nowMs = Date.now()) {
    const tr = getTrNowParts(nowMs);
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    const container = document.getElementById('todayTimeline');
    const titleEl = document.getElementById('timelineTitle');
    const subEl = document.getElementById('timelineSub');

    if (!enabled.length) {
      container.innerHTML = '<div class="empty-state">Takvim sekmesinden en az bir şehir aç.</div>';
      return;
    }

    // If weekend or all today's slots passed > 5 min ago, show next active weekday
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
      ? `Bugünün Açılışları (${DAY_NAMES[displayDay]})`
      : `Sıradaki Gün: ${DAY_NAMES[displayDay]} (${pad2(targetDate.day)}.${pad2(targetDate.month)})`;
    subEl.textContent = `${enabled.length} merkez · Alarm: ${state.leadMinutes} dk önce`;

    const items = enabled
      .map((c) => {
        const hhmm = c.schedule[displayDay];
        const [h, m] = hhmm.split(':').map(Number);
        const utcMs = trDateTimeToUtcMs(targetDate.year, targetDate.month, targetDate.day, h, m, 0);
        return { center: c, hhmm, utcMs };
      })
      .sort((a, b) => a.utcMs - b.utcMs || (b.center.primary ? 1 : 0) - (a.center.primary ? 1 : 0));

    const firstUpcomingMs = items.find((i) => i.utcMs + 5 * 60 * 1000 > nowMs)?.utcMs;

    container.innerHTML = items.map((item) => {
      const diff = item.utcMs - nowMs;
      let rowCls = 'slot-row';
      let statusTxt = 'BEKLİYOR';
      let statusCls = 'upcoming';

      if (diff + 5 * 60 * 1000 <= 0) {
        rowCls += ' is-past';
        statusTxt = 'GEÇTİ';
        statusCls = 'past';
      } else if (diff <= 0) {
        rowCls += ' is-next';
        statusTxt = 'ŞİMDİ!';
        statusCls = 'next';
      } else if (diff <= state.leadMinutes * 60 * 1000) {
        rowCls += ' is-prep';
        statusTxt = `${Math.ceil(diff / 60000)} DK`;
        statusCls = 'prep';
      } else if (item.utcMs === firstUpcomingMs) {
        rowCls += ' is-next';
        statusTxt = 'SIRADAKİ';
        statusCls = 'next';
      }

      const alarmTime = subtractMinutesFromTimeStr(item.hhmm, state.leadMinutes);
      const badge = item.center.primary
        ? '<span class="slot-tag primary">Bölgen</span>'
        : '<span class="slot-tag">Diğer</span>';

      return `
        <div class="${rowCls}">
          <div class="slot-left">
            <div class="slot-time-box mono">
              <span class="slot-open-time">${item.hhmm}</span>
              <span class="slot-alarm-time">🔔 ${alarmTime}</span>
            </div>
            <div class="slot-info">
              <div class="slot-city">${item.center.name} ${badge}</div>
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
    document.getElementById('bookedDatetime').textContent = `${prettyDate} · ${state.booked.time}`;
    const parts = [];
    if (state.booked.ref) parts.push(`Ref: ${state.booked.ref}`);
    if (state.booked.note) parts.push(state.booked.note);
    document.getElementById('bookedMeta').textContent = parts.join(' · ') || '235 USD nakit + e-Konsulat çıktısı + tüm dosya hazır olsun.';
  }

  function renderCityToggles() {
    const grid = document.getElementById('cityToggleGrid');
    grid.innerHTML = CENTERS.map((c) => {
      const on = state.enabledCities.includes(c.id);
      return `
        <button class="city-chip ${on ? 'active' : ''}" data-city-toggle="${c.id}" type="button">
          <div>
            <span class="city-chip-name">${c.name}</span>
            <span class="city-chip-sub">${c.primary ? 'Birincil Bölge' : 'Ankara Yetki'}</span>
          </div>
          <span class="city-check">${on ? '✓' : ''}</span>
        </button>
      `;
    }).join('');

    const allOn = state.enabledCities.length === CENTERS.length;
    document.getElementById('toggleAllCitiesBtn').textContent = allOn ? 'Sadece İST & İZM' : 'Tümünü Seç';
    document.getElementById('activeCitiesStat').textContent = `${state.enabledCities.length}/${CENTERS.length}`;
    document.getElementById('leadMinStat').textContent = `${state.leadMinutes} dk kala`;
    renderIcsSummary();
  }

  function renderDaySchedule() {
    const tr = getTrNowParts();
    if (!state.selectedDay) {
      state.selectedDay = tr.dow <= 5 ? tr.dow : 1;
    }
    const day = state.selectedDay;

    document.querySelectorAll('#dayTabs .day-tab').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.day) === day);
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
            <div class="slot-time-box mono">
              <span class="slot-open-time">${hhmm}</span>
              <span class="slot-alarm-time">🔔 ${alarmTime}</span>
            </div>
            <div class="slot-info">
              <div class="slot-city">${center.name} ${center.primary ? '<span class="slot-tag primary">Bölgen</span>' : ''}</div>
              <div class="slot-region">${center.region}</div>
            </div>
          </div>
          <span class="slot-status ${enabled ? 'upcoming' : 'past'}">${enabled ? 'TAKİPTE' : 'KAPALI'}</span>
        </div>
      `;
    }).join('');

    // Matrix table
    const table = document.getElementById('scheduleMatrix');
    const head = '<thead><tr><th>Merkez</th><th>Pzt</th><th>Sal</th><th>Çar</th><th>Per</th><th>Cum</th></tr></thead>';
    const body = CENTERS.map((c) => {
      const off = !state.enabledCities.includes(c.id);
      return `<tr class="${off ? 'dimmed' : ''}"><td>${c.name}</td><td>${c.schedule[1]}</td><td>${c.schedule[2]}</td><td>${c.schedule[3]}</td><td>${c.schedule[4]}</td><td>${c.schedule[5]}</td></tr>`;
    }).join('');
    table.innerHTML = head + `<tbody>${body}</tbody>`;
  }

  function renderLogs() {
    const el = document.getElementById('logList');
    if (!state.logs.length) {
      el.innerHTML = '<div class="empty-state">Henüz deneme kaydı yok. Radar’dan tek tıkla kaydedebilirsin.</div>';
      return;
    }
    const labelMap = {
      no_slot: { txt: 'SLOT YOK', cls: '' },
      locked: { txt: '429201 KİLİT', cls: 'pill-amber' },
      booked: { txt: 'RANDEVU ALINDI', cls: 'pill-green' }
    };
    el.innerHTML = state.logs.slice(0, 25).map((log) => {
      const info = labelMap[log.type] || { txt: log.type, cls: '' };
      return `
        <div class="log-item">
          <div>
            <div class="doc-title">${log.cities}</div>
            <div class="log-meta mono">${log.timeLabel}</div>
          </div>
          <span class="pill ${info.cls}">${info.txt}</span>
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
        <div class="doc-group-title">${g}</div>
        ${items.map((item) => {
          const isDone = !!state.docs[item.id];
          return `
            <div class="doc-item ${isDone ? 'done' : ''}" data-doc-id="${item.id}" role="checkbox" aria-checked="${isDone}" tabindex="0">
              <span class="doc-checkbox">${isDone ? '✓' : ''}</span>
              <div>
                <div class="doc-title">${item.title}</div>
                <div class="doc-note">${item.note}</div>
              </div>
            </div>
          `;
        }).join('')}
      `;
    }).join('');
  }

  function renderCopyCards() {
    const grid = document.getElementById('copyGrid');
    grid.innerHTML = COPY_ITEMS.map((item, idx) => `
      <button class="copy-card" data-copy-idx="${idx}" type="button">
        <div>
          <span class="copy-k">${item.k}</span>
          <span class="copy-v">${item.v}</span>
        </div>
        <span class="copy-badge">Kopyala</span>
      </button>
    `).join('');
  }

  function renderIcsSummary() {
    const enabled = CENTERS.filter((c) => state.enabledCities.includes(c.id));
    const uniqueSlots = new Set();
    for (let dow = 1; dow <= 5; dow++) {
      enabled.forEach((c) => uniqueSlots.add(`${dow}_${c.schedule[dow]}`));
    }
    const cityStr = enabled.length === CENTERS.length
      ? 'Tüm Türkiye (6 merkez)'
      : enabled.map((c) => c.name).join(', ') || 'Hiçbiri';
    document.getElementById('icsSummary').textContent =
      `Kapsam: ${cityStr} · Haftada ${uniqueSlots.size} alarm · ${state.leadMinutes} dk kala · ${state.icsWeeks} hafta tekrarlı`;
  }

  function renderAlertsControls() {
    document.querySelectorAll('#leadMinutesGroup .seg-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.min) === state.leadMinutes);
    });
    document.querySelectorAll('#weeksCountGroup .seg-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.weeks) === state.icsWeeks);
    });
    document.getElementById('soundToggle').checked = !!state.soundEnabled;
    updateNotifStatusUI();
    renderIcsSummary();
  }

  // ==================== NAVIGATION & TOAST ====================
  function switchTab(tabName) {
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.dataset.view === tabName));
    document.querySelectorAll('.bottom-nav .nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function addLog(type, customLabel) {
    const tr = getTrNowParts();
    const timeLabel = `${pad2(tr.day)}.${pad2(tr.month)} ${DAY_SHORT[tr.dow]} · ${pad2(tr.hour)}:${pad2(tr.minute)} TR`;
    const cities = customLabel || (currentNextGroup ? currentNextGroup.centers.map((c) => c.name).join(' · ') : 'Genel Kontrol');
    state.logs.unshift({ id: Date.now(), type, cities, timeLabel });
    state.logs = state.logs.slice(0, 50);
    saveState();
    renderLogs();
  }

  // ==================== MODAL ====================
  function openBookedModal() {
    const modal = document.getElementById('bookedModal');
    const delBtn = document.getElementById('deleteBookedBtn');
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
  }

  function closeBookedModal() {
    document.getElementById('bookedModal').classList.add('hidden');
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    // Bottom nav
    document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto));
    });

    document.getElementById('statDocsTile').addEventListener('click', () => switchTab('docs'));
    document.getElementById('statCitiesTile').addEventListener('click', () => switchTab('schedule'));

    // Quick ICS from hero
    document.getElementById('quickIcsBtn').addEventListener('click', downloadIcs);
    document.getElementById('downloadIcsBtn').addEventListener('click', downloadIcs);

    // Quick log buttons
    document.querySelectorAll('[data-quick-log]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.quickLog;
        addLog(type);
        if (type === 'locked') {
          state.lockoutUntilMs = Date.now() + 3 * 60 * 60 * 1000;
          saveState();
          renderLockout(Date.now());
          showToast('429201 kaydedildi · 3 saatlik soğuma başlatıldı');
        } else {
          showToast('Slot yok olarak günlüğe eklendi');
        }
      });
    });

    // Lockout controls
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

    // City toggle
    document.getElementById('cityToggleGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-city-toggle]');
      if (!btn) return;
      const id = btn.dataset.cityToggle;
      if (state.enabledCities.includes(id)) {
        if (state.enabledCities.length === 1) {
          showToast('En az 1 şehir seçili kalmalı');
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
    });

    document.getElementById('toggleAllCitiesBtn').addEventListener('click', () => {
      if (state.enabledCities.length === CENTERS.length) {
        state.enabledCities = ['istanbul', 'izmir'];
        showToast('Sadece İstanbul & İzmir seçildi');
      } else {
        state.enabledCities = CENTERS.map((c) => c.id);
        showToast('Türkiye’deki tüm 6 merkez seçildi');
      }
      saveState();
      renderCityToggles();
      renderDaySchedule();
      renderTodayTimeline();
      renderLiveTick();
    });

    // Day tabs
    document.getElementById('dayTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.day-tab');
      if (!btn) return;
      state.selectedDay = Number(btn.dataset.day);
      saveState();
      renderDaySchedule();
    });

    // Clear logs
    document.getElementById('clearLogsBtn').addEventListener('click', () => {
      if (!state.logs.length) return;
      state.logs = [];
      saveState();
      renderLogs();
      showToast('Deneme günlüğü temizlendi');
    });

    // Docs checklist
    document.getElementById('docsContainer').addEventListener('click', (e) => {
      const row = e.target.closest('[data-doc-id]');
      if (!row) return;
      const id = row.dataset.docId;
      state.docs[id] = !state.docs[id];
      saveState();
      renderDocs();
    });

    // Copy cards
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

    // Lead minutes & weeks segmented controls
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
      showToast(`Uyarı süresi: ${state.leadMinutes} dk kala`);
    });

    document.getElementById('weeksCountGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-weeks]');
      if (!btn) return;
      state.icsWeeks = Number(btn.dataset.weeks);
      saveState();
      renderAlertsControls();
    });

    document.getElementById('soundToggle').addEventListener('change', (e) => {
      state.soundEnabled = e.target.checked;
      saveState();
      if (state.soundEnabled) playAlarmTone();
    });

    // Browser notifications
    document.getElementById('enableNotifBtn').addEventListener('click', async () => {
      if (!('Notification' in window)) return;
      try {
        const res = await Notification.requestPermission();
        updateNotifStatusUI();
        if (res === 'granted') {
          playAlarmTone();
          triggerBrowserNotification('VFS Radar Bildirimleri Aktif!', 'Açılışlardan 10 dk önce seni uyaracağım.');
          showToast('Canlı bildirimler açıldı!');
        } else {
          showToast('Bildirim izni verilmedi — .ics takvim alarmlarını kullan.');
        }
      } catch {
        showToast('Bildirim izni için Safari’den Ana Ekrana Ekle.');
      }
    });

    document.getElementById('testAlertBtn').addEventListener('click', () => {
      playAlarmTone();
      triggerBrowserNotification(
        'Test Alarmı · VFS Polonya (10 dk kaldı)',
        'İstanbul · Ankara · Antalya açılıyor! ERASMUS D kategorisi için hazırlan.'
      );
      showToast('Test alarmı çalındı!');
    });

    // Booked modal
    document.getElementById('openBookedModalBtn').addEventListener('click', openBookedModal);
    document.getElementById('editBookedBtn').addEventListener('click', openBookedModal);
    document.getElementById('closeBookedModalBtn').addEventListener('click', closeBookedModal);
    document.getElementById('bookedModal').addEventListener('click', (e) => {
      if (e.target.id === 'bookedModal') closeBookedModal();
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
      showToast('Tebrikler! Randevun kaydedildi 🎉');
    });

    document.getElementById('deleteBookedBtn').addEventListener('click', () => {
      state.booked = null;
      saveState();
      renderBookedBanner();
      closeBookedModal();
      showToast('Randevu kaydı silindi');
    });
  }

  // ==================== INIT ====================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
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
  }

  init();
})();
