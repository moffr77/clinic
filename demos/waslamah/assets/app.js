/* واسلاماه — محرك حساب مواقيت الصلاة والقبلة
   حساب فلكي محلي بالكامل، بدون أي اتصال بالشبكة.
   المعاملات الافتراضية: الهيئة المصرية العامة للمساحة (الفجر 19.5°، العشاء 17.5°) */
(function (root) {
  'use strict';

  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;

  function sin(d) { return Math.sin(d * DEG); }
  function cos(d) { return Math.cos(d * DEG); }
  function tan(d) { return Math.tan(d * DEG); }
  function arcsin(x) { return Math.asin(x) * RAD; }
  function arccos(x) { return Math.acos(x) * RAD; }
  function arctan2(y, x) { return Math.atan2(y, x) * RAD; }
  function arccot(x) { return Math.atan(1 / x) * RAD; }

  function fixAngle(a) {
    a = a - 360 * Math.floor(a / 360);
    return a < 0 ? a + 360 : a;
  }
  function fixHour(a) {
    a = a - 24 * Math.floor(a / 24);
    return a < 0 ? a + 24 : a;
  }

  // اليوم اليولياني عند منتصف ليل اليوم الميلادي المعطى
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  // موقع الشمس: الميل (بالدرجات) ومعادلة الزمن (بالساعات)
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(arctan2(cos(e) * sin(L), cos(L)) / 15);
    var eqt = q / 15 - RA;
    var dec = arcsin(sin(e) * sin(L));
    return { dec: dec, eqt: eqt };
  }

  var DEFAULTS = {
    fajrAngle: 19.5,
    ishaAngle: 17.5,
    asrFactor: 1,
    sunriseAngle: 0.833,
    maghribMinutes: 0,
    ishaMinutes: 0
  };

  /* يحسب المواقيت كتوقيتات UTC (ساعات عشرية) ليوم محلي معطى.
     lat, lon بالدرجات (شرق موجب). */
  function computeUTC(y, m, d, lat, lon, opts) {
    var o = {};
    for (var k in DEFAULTS) o[k] = DEFAULTS[k];
    if (opts) for (var k2 in opts) if (opts[k2] !== undefined) o[k2] = opts[k2];

    var jd = julian(y, m, d) - lon / (15 * 24);

    function midDay(t) {
      var eqt = sunPosition(jd + t / 24).eqt;
      return fixHour(12 - eqt);
    }
    function sunAngleTime(angle, t, ccw) {
      var decl = sunPosition(jd + t / 24).dec;
      var noon = midDay(t);
      var cosH = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
      if (cosH > 1 || cosH < -1) return NaN; // لا تشرق/تغرب الشمس (خطوط العرض العالية)
      var h = arccos(cosH) / 15;
      return noon + (ccw ? -h : h);
    }
    function asrTime(factor, t) {
      var decl = sunPosition(jd + t / 24).dec;
      var angle = -arccot(factor + tan(Math.abs(lat - decl)));
      return sunAngleTime(angle, t, false);
    }

    // تقديرات ابتدائية ثم تصحيح بالتكرار (مثل PrayTimes)
    var t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
    for (var i = 0; i < 3; i++) {
      t.fajr = sunAngleTime(o.fajrAngle, t.fajr, true);
      t.sunrise = sunAngleTime(o.sunriseAngle, t.sunrise, true);
      t.dhuhr = midDay(t.dhuhr);
      t.asr = asrTime(o.asrFactor, t.asr);
      t.sunset = sunAngleTime(o.sunriseAngle, t.sunset, false);
      t.isha = o.ishaMinutes > 0 ? t.sunset + o.ishaMinutes / 60 : sunAngleTime(o.ishaAngle, t.isha, false);
    }
    var maghrib = t.sunset + o.maghribMinutes / 60;

    // من التوقيت الشمسي المحلي المتوسط إلى UTC
    var shift = -lon / 15;
    return {
      fajr: fixHour(t.fajr + shift),
      sunrise: fixHour(t.sunrise + shift),
      dhuhr: fixHour(t.dhuhr + shift),
      asr: fixHour(t.asr + shift),
      maghrib: fixHour(maghrib + shift),
      isha: fixHour(t.isha + shift)
    };
  }

  /* يرجع مواقيت اليوم ككائنات Date. اليوم المحلي (y,m,d) هو يوم التقويم على الجهاز. */
  function dayKey(dt) {
    return dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate();
  }

  function computeDay(y, m, d, lat, lon, opts) {
    var utc = computeUTC(y, m, d, lat, lon, opts);
    var base = Date.UTC(y, m - 1, d, 0, 0, 0, 0);
    var target = y * 10000 + m * 100 + d;
    var out = {};
    for (var k in utc) {
      var hours = utc[k];
      if (isNaN(hours)) { out[k] = null; continue; }
      var cand = new Date(base + hours * 3600000);
      // ضبط اليوم إن وقع الحدث على تاريخ محلي مختلف (مناطق التوقيت البعيدة عن خط الطول)
      for (var tries = 0; tries < 3 && dayKey(cand) !== target; tries++) {
        cand = new Date(cand.getTime() + (dayKey(cand) > target ? -86400000 : 86400000));
      }
      // تقريب لأقرب دقيقة (زي ما بتتعرض في تقاويم الصلاة)
      out[k] = new Date(Math.round(cand.getTime() / 60000) * 60000);
    }
    return out;
  }

  // زاوية القبلة (بالدرجات من الشمال الحقيقي، في اتجاه عقارب الساعة)
  function qiblaBearing(lat, lon) {
    var kaLat = 21.4225, kaLon = 39.8262;
    var dLon = kaLon - lon;
    var y = sin(dLon);
    var x = cos(lat) * tan(kaLat) - sin(lat) * cos(dLon);
    return fixAngle(arctan2(y, x));
  }

  // المسافة بالكيلومترات إلى الكعبة (للعرض فقط)
  function distanceToKaaba(lat, lon) {
    var kaLat = 21.4225, kaLon = 39.8262, R = 6371;
    var dLat = (kaLat - lat) * DEG, dLon = (kaLon - lon) * DEG;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat * DEG) * Math.cos(kaLat * DEG) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  var api = {
    computeDay: computeDay,
    computeUTC: computeUTC,
    qiblaBearing: qiblaBearing,
    distanceToKaaba: distanceToKaaba,
    params: DEFAULTS,
    _sun: sunPosition,
    _julian: julian
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WaslamahPrayer = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== واسلاماه — منطق الواجهة ===== */
(function () {
  'use strict';

  var D = window.__WSL_DATA__ || { adhkar: {}, quran: [] };
  var P = window.WaslamahPrayer;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var AR = '٠١٢٣٤٥٦٧٨٩';

  function ar(x) { return String(x).replace(/[0-9]/g, function (c) { return AR[+c]; }); }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtClock(dt) {
    if (!dt) return '—';
    var h = dt.getHours(), m = dt.getMinutes(), suf = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12;
    return ar(h12 + ':' + p2(m)) + ' ' + suf;
  }
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* ---------- تخزين محلي ---------- */
  var mem = {};
  function g(k, d) {
    try { var v = localStorage.getItem('wsl.' + k); return v == null ? d : JSON.parse(v); }
    catch (e) { return (k in mem) ? mem[k] : d; }
  }
  function st(k, v) {
    try { localStorage.setItem('wsl.' + k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
  }

  /* ---------- تنبيه صغير ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- الموقع ---------- */
  var FALLBACK = { lat: 31.0409, lon: 31.3785, label: 'المنصورة · الدقهلية', def: true };
  var loc = g('loc', null) || FALLBACK;

  /* ---------- التواريخ ---------- */
  var HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

  function tabularHijri(dt) {
    // تقويم هجري حسابي (خوارزمية الكويت) — بديل لو مفيش Intl
    var jd = Math.floor(dt.getTime() / 86400000) + 2440588;
    var l0 = jd - 1948440 + 10632;
    var n = Math.floor((l0 - 1) / 10631);
    var l = l0 - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var m = Math.floor((24 * l) / 709);
    var d = l - Math.floor((709 * m) / 24);
    var y = 30 * n + j - 30;
    return ar(d) + ' ' + HIJRI_MONTHS[Math.max(0, Math.min(11, m - 1))] + ' ' + ar(y) + ' هـ';
  }
  function hijriStr(dt) {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt);
    } catch (e) { return tabularHijri(dt); }
  }
  function gregStr(dt) {
    try {
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(dt);
    } catch (e) { return ar(dt.getDate() + '/' + (dt.getMonth() + 1) + '/' + dt.getFullYear()); }
  }

  /* ---------- مواقيت الصلاة ---------- */
  var PRAYERS = [['fajr', 'الفجر'], ['sunrise', 'الشروق'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  var tcache = { key: null, val: null };

  function timesFor(dt) {
    var key = dayKey(dt) + '|' + loc.lat.toFixed(3) + ',' + loc.lon.toFixed(3);
    if (tcache.key === key) return tcache.val;
    var v = P.computeDay(dt.getFullYear(), dt.getMonth() + 1, dt.getDate(), loc.lat, loc.lon);
    tcache.key = key; tcache.val = v;
    return v;
  }
  function nextInfo(now) {
    var t = timesFor(now);
    for (var i = 0; i < PRAYERS.length; i++) {
      var dt = t[PRAYERS[i][0]];
      if (dt && dt.getTime() > now.getTime()) {
        return { idx: i, key: PRAYERS[i][0], name: PRAYERS[i][1], at: dt, times: t, prev: i > 0 ? t[PRAYERS[i - 1][0]] : null };
      }
    }
    var tm = new Date(now.getTime() + 86400000);
    var t2 = timesFor(tm);
    return { idx: 0, key: 'fajr', name: 'الفجر', at: t2.fajr, times: t, prev: t.isha, tomorrow: true };
  }

  var rowEls = [];
  function renderPrayer(now) {
    var t = timesFor(now);
    var ul = $('#times');
    ul.innerHTML = '';
    rowEls = [];
    PRAYERS.forEach(function (p) {
      var li = document.createElement('li');
      li.className = 't-row';
      li.innerHTML = '<span class="dot"></span><span class="t-name">' + p[1] + '</span><span class="t-time">' + fmtClock(t[p[0]]) + '</span>';
      ul.appendChild(li);
      rowEls.push(li);
    });
    $('#hijriTop').textContent = hijriStr(now);
    $('#gregTop').textContent = gregStr(now);
    $('#locLabel').textContent = loc.label;
    $('#methodNote').textContent = 'حساب فلكي على الجهاز · طريقة الهيئة المصرية العامة للمساحة: الفجر ١٩٫٥° والعشاء ١٧٫٥° · بتوقيت جهازك.';
    $('#geoBtn').textContent = loc.def ? 'موقعي الحالي' : 'تحديث الموقع';
    tick();
  }

  var lastDay = null;
  function tick() {
    var now = new Date();
    if (lastDay && lastDay !== dayKey(now)) { lastDay = dayKey(now); renderPrayer(now); return; }
    lastDay = dayKey(now);

    var info = nextInfo(now);
    var ms = Math.max(0, info.at.getTime() - now.getTime());
    var h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
    $('#cdH').textContent = ar(String(h));
    $('#cdM').textContent = ar(p2(m));
    $('#cdS').textContent = ar(p2(s));
    $('#nextName').textContent = info.name;
    $('#heroPill').textContent = info.name + ' · ' + fmtClock(info.at) + (info.tomorrow ? ' · بكره' : '');
    $('#cdCap').textContent = (info.tomorrow ? 'باقي على فجر بكره' : 'باقي على ' + info.name);

    var pct = 0;
    if (info.prev) {
      var span = info.at.getTime() - info.prev.getTime();
      pct = span > 0 ? Math.min(100, Math.max(0, ((now.getTime() - info.prev.getTime()) / span) * 100)) : 0;
    }
    $('#progFill').style.width = pct.toFixed(1) + '%';

    for (var i = 0; i < rowEls.length; i++) {
      var cls = 't-row';
      if (!info.tomorrow && i === info.idx) cls += ' next';
      else if (info.tomorrow || i < info.idx) cls += ' past';
      if (rowEls[i].className !== cls) rowEls[i].className = cls;
    }
  }

  /* ---------- تحديد الموقع ---------- */
  function useLocation(l) {
    loc = l;
    tcache.key = null;
    st('loc', l.def ? null : l);
    renderPrayer(new Date());
    updateQibla();
  }
  function locate(manual) {
    var btn = $('#geoBtn');
    if (!navigator.geolocation) {
      if (manual) toast('المتصفح ده مش بيدعم تحديد الموقع');
      return;
    }
    btn.disabled = true; btn.textContent = 'بيحدد…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      btn.disabled = false;
      useLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude, label: 'موقعك الحالي' });
      if (manual) toast('تم تحديد موقعك، والمواقيت اتحدّثت');
    }, function (err) {
      btn.disabled = false;
      btn.textContent = loc.def ? 'موقعي الحالي' : 'تحديث الموقع';
      if (manual) {
        toast(err && err.code === 1
          ? 'رفضت إذن الموقع — ماشيين على المنصورة · الدقهلية'
          : 'مش قادرين نحدد موقعك — ماشيين على المنصورة · الدقهلية');
      }
    }, { timeout: 9000, maximumAge: 600000, enableHighAccuracy: false });
  }

  /* ---------- الأذكار ---------- */
  var ADH = D.adhkar || {};
  var PERIOD_NAME = { morning: 'الصباح', evening: 'المساء', sleep: 'النوم' };
  var period = g('adh.period', null) || ((function () { var h = new Date().getHours(); return (h >= 4 && h < 15) ? 'morning' : 'evening'; })());
  var adh = g('adh.state', null);

  function adhEnsure() {
    var today = dayKey(new Date());
    if (!adh || adh.day !== today) {
      adh = { day: today, morning: {}, evening: {}, sleep: {} };
      st('adh.state', adh);
    }
    ['morning', 'evening', 'sleep'].forEach(function (p) { if (!adh[p]) adh[p] = {}; });
  }

  function renderAdhkar() {
    adhEnsure();
    var list = ADH[period] || [];
    var wrap = $('#adhList');
    wrap.innerHTML = '';
    var done = 0;
    list.forEach(function (item, i) {
      var c = Math.min(item.n, adh[period][i] || 0);
      if (c >= item.n) done++;
      var card = document.createElement('div');
      card.className = 'card dhikr' + (c >= item.n ? ' done' : '');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.innerHTML =
        '<p class="dh-text">' + item.t + '</p>' +
        '<div class="dh-foot">' +
        '<span class="dh-count" dir="ltr">' + ar(c) + ' / ' + ar(item.n) + '</span>' +
        '<div class="dh-bar"><i style="width:' + Math.round((c / item.n) * 100) + '%"></i></div>' +
        '<button class="dh-reset" type="button" aria-label="تصفير الذكر"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7"/><path d="M4 4.6V9h4.4"/></svg></button>' +
        '</div>';
      var bump = function (ev) {
        if (ev.target && ev.target.classList && ev.target.classList.contains('dh-reset')) return;
        var cur = adh[period][i] || 0;
        if (cur >= item.n) { return; }
        {
          adh[period][i] = cur + 1;
          if (navigator.vibrate) { try { navigator.vibrate(adh[period][i] >= item.n ? [18, 40, 18] : 12); } catch (e) { } }
        }
        st('adh.state', adh);
        var all = list.every(function (it2, idx2) { return (adh[period][idx2] || 0) >= it2.n; });
        renderAdhkar();
        if (all) toast('خلصت أذكار ' + PERIOD_NAME[period]);
      };
      card.addEventListener('click', bump);
      card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bump(e); } });
      var rb = card.querySelector('.dh-reset');
      rb.addEventListener('click', function (e) {
        e.stopPropagation();
        adh[period][i] = 0;
        st('adh.state', adh);
        renderAdhkar();
      });
      wrap.appendChild(card);
    });
    $('#adhDone').textContent = ar(done);
    $('#adhTotal').textContent = ar(list.length);
    Array.prototype.forEach.call(document.querySelectorAll('#seg button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-p') === period);
    });
  }

  /* ---------- القرآن ---------- */
  var QURAN = D.quran || [];
  var qfont = g('qfont', 22);
  function clampFont(v) { return Math.max(18, Math.min(32, v)); }

  function renderQuranList() {
    $('#quranReader').style.display = 'none';
    var list = $('#quranList');
    list.style.display = '';
    list.innerHTML = '<div class="sec-title">سور مختارة</div>';
    QURAN.forEach(function (s) {
      var a = document.createElement('a');
      a.className = 'card surah';
      a.href = '#quran/' + s.n;
      a.style.textDecoration = 'none';
      a.style.color = 'inherit';
      a.innerHTML = '<span class="snum">' + ar(s.n) + '</span>' +
        '<span class="sname">' + s.name + '</span>' +
        '<span class="smeta">' + ar(s.ayahs.length) + ' آية · ' + s.type + '</span>' +
        '<svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>';
      list.appendChild(a);
    });
    list.innerHTML += '<p class="note">النص القرآني مكتوب داخل الصفحة نفسها (رواية حفص، رسم إملائي حديث)، فبيقرا أوفلاين بدون أي تحميل.</p>';
  }

  function openSurah(n) {
    var s = null;
    for (var i = 0; i < QURAN.length; i++) if (QURAN[i].n === n) s = QURAN[i];
    if (!s) { renderQuranList(); return; }
    $('#quranList').style.display = 'none';
    var rd = $('#quranReader');
    rd.style.display = '';
    var body = '';
    s.ayahs.forEach(function (t, i) {
      var cut = t.lastIndexOf(' ');
      var head = cut > 0 ? t.slice(0, cut) + ' ' : '';
      var tail = cut > 0 ? t.slice(cut + 1) : t;
      body += '<span class="ay">' + head + '<span class="nw">' + tail + '<span class="vn">' + ar(i + 1) + '</span></span></span> ';
    });
    rd.innerHTML =
      '<div class="reader-head">' +
      '<a class="back" href="#quran" aria-label="رجوع"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg></a>' +
      '<div class="reader-title">' + s.name + '<small>' + ar(s.ayahs.length) + ' آية · ' + s.type + '</small></div>' +
      '<div class="fs"><button type="button" id="fsMinus" aria-label="تصغير الخط">أ-</button><button type="button" id="fsPlus" aria-label="تكبير الخط">أ+</button></div>' +
      '</div>' +
      (s.n === 1 ? '' : '<div class="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>') +
      '<div class="mushaf" id="mushaf" style="font-size:' + qfont + 'px">' + body + '</div>' +
      '<p class="qfoot">حجم الخط: ' + ar(qfont) + '</p>';
    rd.querySelector('#fsMinus').addEventListener('click', function () { qfont = clampFont(qfont - 2); st('qfont', qfont); openSurah(n); });
    rd.querySelector('#fsPlus').addEventListener('click', function () { qfont = clampFont(qfont + 2); st('qfont', qfont); openSurah(n); });
    rd.querySelector('#fsMinus').disabled = qfont <= 18;
    rd.querySelector('#fsPlus').disabled = qfont >= 32;
    window.scrollTo(0, 0);
    var mn = document.querySelector('main'); if (mn) mn.scrollTop = 0;
    syncPadding();
  }

  /* ---------- القبلة ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var bearing = 0, heading = null, compassStarted = false;

  function svgEl(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function buildRose() {
    var svg = $('#roseSvg');
    if (!svg) return;
    svg.innerHTML = '';
    var c = 134, r = 118;
    svg.appendChild(svgEl('circle', { cx: c, cy: c, r: r, fill: 'none', stroke: 'rgba(217,180,106,.34)', 'stroke-width': 1 }));
    svg.appendChild(svgEl('circle', { cx: c, cy: c, r: r - 11, fill: 'none', stroke: 'rgba(217,180,106,.13)', 'stroke-width': 1 }));
    for (var a = 0; a < 360; a += 5) {
      var major = a % 45 === 0;
      var rad = (a - 90) * Math.PI / 180;
      var r1 = r - 2, r2 = r - (major ? 15 : 8);
      svg.appendChild(svgEl('line', {
        x1: (c + r1 * Math.cos(rad)).toFixed(1), y1: (c + r1 * Math.sin(rad)).toFixed(1),
        x2: (c + r2 * Math.cos(rad)).toFixed(1), y2: (c + r2 * Math.sin(rad)).toFixed(1),
        stroke: major ? 'rgba(217,180,106,.6)' : 'rgba(217,180,106,.22)', 'stroke-width': major ? 1.3 : 1
      }));
    }
    var cards = [['ش', c, 32], ['ق', c + r - 26, c + 5], ['ج', c, c + r - 16], ['غ', c - r + 26, c + 5]];
    cards.forEach(function (l) {
      var t = svgEl('text', {
        x: l[1], y: l[2], 'text-anchor': 'middle', fill: 'rgba(217,180,106,.72)',
        'font-size': 12, 'font-family': 'Kufi, sans-serif'
      });
      t.textContent = l[0];
      svg.appendChild(t);
    });
  }

  function updateQibla() {
    bearing = P.qiblaBearing(loc.lat, loc.lon);
    var dist = P.distanceToKaaba(loc.lat, loc.lon);
    $('#qDeg').textContent = ar(Math.round(bearing)) + '°';
    $('#factDeg').textContent = ar(Math.round(bearing)) + '°';
    $('#factDist').textContent = ar(Math.round(dist).toLocaleString('en-US').replace(/,/g, '،')) + ' كم';
    var wrap = $('#kaabaWrap');
    wrap.style.transform = 'rotate(' + bearing.toFixed(1) + 'deg) translateY(-104px)';
    if (heading === null) {
      $('#rose').style.transform = 'rotate(0deg)';
      $('#kaabaMark').style.transform = 'rotate(' + (-bearing).toFixed(1) + 'deg)';
    }
  }

  function onOrient(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
    else if (e.absolute === true && typeof e.alpha === 'number') h = 360 - e.alpha;
    if (h === null || isNaN(h)) return;
    heading = ((h % 360) + 360) % 360;
    applyHeading();
  }
  function applyHeading() {
    $('#rose').style.transform = 'rotate(' + (-heading).toFixed(1) + 'deg)';
    $('#kaabaMark').style.transform = 'rotate(' + (heading - bearing).toFixed(1) + 'deg)';
    var diff = Math.abs(((bearing - heading + 540) % 360) - 180);
    var aligned = diff < 6;
    $('#qStatus').innerHTML = 'البوصلة شغّالة · اتجاه الجهاز <b>' + ar(Math.round(heading)) + '°</b>' +
      (aligned ? '<br><b>أنت متجه للقبلة دلوقتي</b>' : '<br>لف التليفون لحد ما علامة الكعبة تقف عند السهم اللي فوق');
  }
  function noSensor() {
    $('#qStatus').innerHTML = 'حسّاس البوصلة مش متاح في المتصفح ده.<br>القبلة على <b>' + ar(Math.round(bearing)) + '°</b> من الشمال — استخدم بوصلة الموبايل أو أي تطبيق زاوية، والزاوية اللي فوق دي مظبوطة على موقعك.';
    $('#rose').style.transform = 'rotate(0deg)';
    $('#kaabaMark').style.transform = 'rotate(' + (-bearing).toFixed(1) + 'deg)';
  }
  function startCompass() {
    if (compassStarted) return;
    compassStarted = true;
    $('#qStatus').innerHTML = 'بيجرّب حسّاس البوصلة…';
    var needsPermission = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
    if (needsPermission) {
      DeviceOrientationEvent.requestPermission().then(function (res) {
        if (res === 'granted') {
          window.addEventListener('deviceorientation', onOrient, true);
          setTimeout(function () { if (heading === null) noSensor(); }, 1800);
        } else {
          noSensor();
        }
      }).catch(function () { noSensor(); });
      return;
    }
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    setTimeout(function () { if (heading === null) noSensor(); }, 1800);
  }

  /* ---------- المسبحة ---------- */
  var tas = g('tas', null) || { target: 33, count: 0, rounds: 0, total: 0, day: '' };
  var vibe = g('vibe', true);

  function tasEnsure() {
    var today = dayKey(new Date());
    if (tas.day !== today) { tas.day = today; tas.total = 0; st('tas', tas); }
  }
  function buildBeads() {
    var svg = $('#beads');
    svg.innerHTML = '';
    var c = 125, r = 100, n = 33;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 360 - 90;
      var rad = a * Math.PI / 180;
      svg.appendChild(svgEl('circle', {
        cx: (c + r * Math.cos(rad)).toFixed(1), cy: (c + r * Math.sin(rad)).toFixed(1), r: 2.6,
        fill: 'rgba(217,180,106,.22)', stroke: 'none', 'data-b': i
      }));
    }
  }
  function renderTas() {
    tasEnsure();
    $('#tasNum').textContent = String(tas.count);
    $('#tasOf').textContent = tas.target ? 'من ' + tas.target : 'بلا حد';
    $('#tasRounds').textContent = String(tas.rounds);
    $('#tasTotal').textContent = String(tas.total);
    Array.prototype.forEach.call(document.querySelectorAll('#tasChips .chip'), function (b) {
      b.classList.toggle('on', +b.getAttribute('data-t') === tas.target);
    });
    $('#tasVibe').textContent = 'اهتزاز: ' + (vibe ? 'مفعّل' : 'مقفول');
    var dots = document.querySelectorAll('#beads circle');
    var filled = tas.target ? Math.round((tas.count / tas.target) * 33) : (tas.count % 33);
    for (var i = 0; i < dots.length; i++) {
      dots[i].setAttribute('fill', i < filled ? '#d9b46a' : 'rgba(217,180,106,.22)');
      dots[i].setAttribute('r', i < filled ? 3.2 : 2.6);
    }
  }
  function tapTas() {
    tas.count++;
    tas.total++;
    if (tas.target && tas.count >= tas.target) {
      tas.rounds++;
      tas.count = 0;
      if (vibe && navigator.vibrate) { try { navigator.vibrate([18, 45, 18]); } catch (e) { } }
      toast('خلصت دورة — ' + tas.rounds + ' دورة');
    } else if (vibe && navigator.vibrate) {
      try { navigator.vibrate(12); } catch (e) { }
    }
    st('tas', tas);
    renderTas();
  }

  /* ---------- التوجيه بين الأقسام ---------- */
  function showView(name) {
    var ids = { prayer: 'v-prayer', adhkar: 'v-adhkar', quran: 'v-quran', qibla: 'v-qibla', tasbih: 'v-tasbih' };
    Object.keys(ids).forEach(function (k) {
      var el = document.getElementById(ids[k]);
      if (el) el.classList.toggle('on', k === name);
    });
    Array.prototype.forEach.call(document.querySelectorAll('nav button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-go') === name);
    });
    var m = document.querySelector('main');
    if (m) m.scrollTop = 0;
    if (name === 'qibla') { updateQibla(); startCompass(); }
    if (name === 'tasbih') renderTas();
    if (name === 'adhkar') renderAdhkar();
  }

  function route() {
    var h = (location.hash || '#prayer').replace(/^#/, '');
    var parts = h.split('/');
    var name = parts[0] || 'prayer';
    if (['prayer', 'adhkar', 'quran', 'qibla', 'tasbih'].indexOf(name) < 0) name = 'prayer';
    if (name === 'quran') {
      if (parts[1]) openSurah(parseInt(parts[1], 10)); else renderQuranList();
    }
    showView(name);
    if (name !== 'quran') window.scrollTo(0, 0);
  }

  /* ---------- التشغيل ---------- */
  function bind() {
    Array.prototype.forEach.call(document.querySelectorAll('nav button'), function (b) {
      b.addEventListener('click', function () { location.hash = b.getAttribute('data-go'); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#seg button'), function (b) {
      b.addEventListener('click', function () {
        period = b.getAttribute('data-p');
        st('adh.period', period);
        renderAdhkar();
      });
    });
    $('#adhResetAll').addEventListener('click', function () {
      adh[period] = {};
      st('adh.state', adh);
      renderAdhkar();
      toast('اتصفّر القسم');
    });
    $('#geoBtn').addEventListener('click', function () { locate(true); });
    $('#tasBtn').addEventListener('click', tapTas);
    Array.prototype.forEach.call(document.querySelectorAll('#tasChips .chip'), function (b) {
      b.addEventListener('click', function () {
        tas.target = +b.getAttribute('data-t');
        tas.count = 0;
        st('tas', tas);
        renderTas();
      });
    });
    $('#tasReset').addEventListener('click', function () {
      tas.count = 0; tas.rounds = 0;
      st('tas', tas);
      renderTas();
    });
    $('#tasVibe').addEventListener('click', function () {
      vibe = !vibe; st('vibe', vibe); renderTas();
    });
    window.addEventListener('hashchange', route);
  }

  function syncPadding() {
    var nav = document.querySelector('nav'), m = document.querySelector('main');
    if (!nav || !m) return;
    var h = nav.getBoundingClientRect().height || 67;
    m.style.paddingBottom = Math.round(h + 34) + 'px';
  }

  function init() {
    syncPadding();
    window.addEventListener('resize', syncPadding);
    window.addEventListener('orientationchange', syncPadding);
    buildRose();
    buildBeads();
    bind();
    adhEnsure();
    renderPrayer(new Date());
    renderAdhkar();
    renderQuranList();
    updateQibla();
    route();
    setInterval(tick, 1000);
    // محاولة تحديد الموقع تلقائيًا لو مفيش موقع محفوظ
    if (!g('loc', null)) locate(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
