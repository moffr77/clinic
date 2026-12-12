/* ================= CHAT XM — web build logic =================
   Demo replies are local and labelled. Real replies only when the visitor
   adds their own OpenAI-compatible key in Settings (kept in localStorage). */

var LS = { convs: 'chatxm.convs.v1', cur: 'chatxm.cur.v1', set: 'chatxm.settings.v1', lang: 'chatxm.lang.v1' };

var I18N = {
  ar: {
    brandTag: 'نسخة المتصفح',
    demoTitle: 'وضع تجريبي',
    demoText: 'الردود جاهزة محليًا في الصفحة، مش ذكاء اصطناعي حقيقي.',
    demoCta: 'مفتاحك',
    liveTitle: 'متصل',
    liveText: 'الردود جاية من السيرفر اللي انت حطيته.',
    liveCta: 'إعدادات',
    failTitle: 'السيرفر مش بيرد',
    failText: 'الطلب فشل. اتأكد من Base URL، ومن إن السيرفر بيسمح بطلبات المتصفح (CORS).',
    ceT: 'أهلاً! أنا CHAT XM',
    ceS: 'ده وضع تجريبي، مش ذكاء اصطناعي حقيقي. جرّب اللي تحت.',
    chips: ['سلّم عليّ', 'احسب \u206612 × 8\u2069', 'ترجم كلمة \u2066book\u2069', 'كود بسيط'],
    attach: 'مرفق', image: 'صورة', mic: 'صوت',
    send: 'إرسال', stop: 'قف', placeholder: 'اكتب رسالتك…',
    menu: 'القائمة', mChats: 'المحادثات المحفوظة', mSettings: 'الإعدادات ومفتاح API', mAbout: 'عن CHAT XM',
    back: 'رجوع', cTitle: 'المحادثات المحفوظة', cNew: 'محادثة جديدة', cEmpty: 'مفيش محادثات محفوظة لسه.',
    sTitle: 'الإعدادات', sLang: 'اللغة', sLangNote: 'عربي (RTL) / English (LTR)',
    sApiH: 'مفتاح API بتاعك (اختياري)',
    sApiNote: '<b>من غير مفتاح:</b> الشات شغال بوضع تجريبي بردود جاهزة. لو حطيت مفتاح OpenAI-compatible، الشات هيبقى ردود حقيقية من المتصفح على طول.',
    sBase: 'Base URL', sKey: 'API key',
    sKeyHint: 'بيتخزن في localStorage على الجهاز ده بس، ومش بيتبعت لأي حد غير السيرفر اللي انت كاتبه.',
    sModel: 'Model', sTest: 'اختبر', sSave: 'احفظ',
    sCors: '<b>مهم:</b> الطلب بيطلع من المتصفح مباشرة، فالسيرفر لازم يسمح بـ CORS. لو ظهر خطأ اتصال، جرّب سيرفر تاني بيسمح بالطلبات من المتصفح.',
    sMicOn: '<b>الميكروفون:</b> المتصفح ده بيدعم SpeechRecognition، فالزرار شغال (محتاج نت و HTTPS).',
    sMicOff: '<b>الميكروفون:</b> المتصفح ده مش بيدعم SpeechRecognition، فالزرار متشال خالص. الكتابة شغالة عادي.',
    sClear: 'امسح المفتاح والمحادثات من الجهاز',
    aTitle: 'عن التطبيق', aTag: 'نسخة المتصفح من تطبيق أندرويد',
    aP1: 'دي نسخة ويب من تطبيق CHAT XM، شغالة في المتصفح من غير تحميل.',
    aP2: '<b>إيه اللي شغال فعلاً هنا:</b> واجهة الشات كاملة، ردود تجريبية محلية، حفظ المحادثات على جهازك، رفع صورة بمعاينة، ونسخ وإعادة توليد.',
    aP3: '<b>إيه اللي مش شغال:</b> مفيش ذكاء اصطناعي حقيقي في الوضع التجريبي، والبث الحي للردود بيعتمد على السيرفر اللي تحطه، والميكروفون محتاج متصفح بيدعم SpeechRecognition واتصال نت.',
    aP4: 'مفيش مفتاح API مكتوب جوه الصفحة، ومفيش أي رقم أو إيميل.',
    copy: 'نسخ', regen: 'إعادة توليد', del: 'حذف', delConv: 'حذف', open: 'فتح',
    copied: 'اتنسخت', copyFail: 'النسخ التلقائي مش متاح. النص تحت جاهز للنسخ اليدوي.',
    copyManual: 'النسخ التلقائي مش متاح في المتصفح ده. النص جاهز تحت، اعمله نسخ يدوي.', copyOk: 'تمام',
    cleared: 'اتمسح كله من الجهاز', saved: 'اتحفظ', savedKey: 'المفتاح اتحفظ على الجهاز',
    emptyMsg: 'اكتب رسالة الأول', deleted: 'اتحذفت',
    testing: 'بختبر…', testOk: 'الاتصال شغال', testBad: 'الاتصال فشل',
    needKey: 'محتاج Base URL ومفتاح وموديل',
    imgOnly: 'صور بس', fileBig: 'الملف كبير (أقصى ٢٠٠ ك.ب)',
    fileRead: 'مش قادر أقرا الملف ده كنص',
    imgNote: 'وضع تجريبي: وصلت الصورة وعرضتها، بس مش هحللها. الوضع التجريبي مش بيقرا صور.',
    apiErr: 'الرد فشل',
    corsErr: 'السيرفر ده مش بيسمح بطلبات من المتصفح (CORS)، أو الـBase URL غلط.\n\nده أشهر سبب لفشل مفتاح في المتصفح: السيرفر لازم يرد بترويسة Access-Control-Allow-Origin. جرّب سيرفر بيسمح بطلبات المتصفح، أو مرّر الطلب عبر وسيط (proxy) بتاعك.',
    modelHint: 'اكتب اسم الموديل زي ما سيرفرك بيسميه بالظبط. مثال: gpt-4o-mini — الحرف الرابع o مش صفر.',
    noKeyHint: 'الوضع التجريبي مش بيعرف السؤال ده. حط مفتاحك من الإعدادات عشان تاخد رد حقيقي.',
    listening: 'بسمعك…', micNo: 'الميكروفون مش متاح هنا',
    regenNone: 'مفيش رد يتولد تاني',
    welcome: 'أهلاً! أنا CHAT XM.\nأنا هنا في **وضع تجريبي**: ردودي جاهزة جوه الصفحة، مش ذكاء اصطناعي حقيقي.\nجرّب: تحية، حسبة بسيطة، ترجمة كلمة، تلخيص نص، أو كود بسيط.',
    stopNote: 'الرد اتوقف',
    newConvTitle: 'محادثة جديدة',
    you: 'إنت', xm: 'CHAT XM',
    attachBtn: 'مرفق', imageBtn: 'صورة',
    fileSent: 'ملف', imgSent: 'صورة',
    sumTitle: 'ملخص سريع (استخراجي)', codeTitle: 'كود', trTitle: 'ترجمة',
    langSwitched: 'اللغة اتغيرت'
  },
  en: {
    brandTag: 'Browser build',
    demoTitle: 'Demo mode',
    demoText: 'Replies are canned, generated in this page. Not a real AI.',
    demoCta: 'Add key',
    liveTitle: 'Connected',
    liveText: 'Replies come from the server you set.',
    liveCta: 'Settings',
    failTitle: 'Server not responding',
    failText: 'The request failed. Check the Base URL, and that the server allows browser requests (CORS).',
    ceT: "Hi, I'm CHAT XM",
    ceS: 'Demo mode, not a real AI. Try one of these.',
    chips: ['Say hello', '12 × 8 = ?', 'Translate "book"', 'Simple code'],
    attach: 'File', image: 'Image', mic: 'Voice',
    send: 'Send', stop: 'Stop', placeholder: 'Type a message…',
    menu: 'Menu', mChats: 'Saved chats', mSettings: 'Settings & API key', mAbout: 'About CHAT XM',
    back: 'Back', cTitle: 'Saved chats', cNew: 'New chat', cEmpty: 'No saved chats yet.',
    sTitle: 'Settings', sLang: 'Language', sLangNote: 'العربية (RTL) / English (LTR)',
    sApiH: 'Your API key (optional)',
    sApiNote: '<b>Without a key:</b> chat runs in demo mode with canned replies. Add an OpenAI-compatible key and chat answers for real, straight from the browser.',
    sBase: 'Base URL', sKey: 'API key',
    sKeyHint: 'Stored in this browser’s localStorage only, and sent only to the server you typed.',
    sModel: 'Model', sTest: 'Test', sSave: 'Save',
    sCors: '<b>Important:</b> the request goes straight from your browser, so the server must allow CORS. If you get a connection error, try a server that allows browser requests.',
    sMicOn: '<b>Microphone:</b> this browser supports SpeechRecognition, so the button works (needs network and HTTPS).',
    sMicOff: '<b>Microphone:</b> this browser has no SpeechRecognition, so the button is removed. Typing works fine.',
    sClear: 'Erase key and chats from this device',
    aTitle: 'About', aTag: 'Browser build of the Android app',
    aP1: 'A web version of CHAT XM that runs in the browser, nothing to install.',
    aP2: '<b>What really works here:</b> the full chat UI, local demo replies, chats saved on your device, image upload with a preview, copy and regenerate.',
    aP3: '<b>What does not:</b> demo mode is not a real AI; streaming replies depend on the server you set; the mic needs a browser with SpeechRecognition and a network connection.',
    aP4: 'No API key is written inside this page, and there is no phone number or email.',
    copy: 'Copy', regen: 'Regenerate', del: 'Delete', delConv: 'Delete', open: 'Open',
    copied: 'Copied', copyFail: 'Automatic copy is blocked here. The text is ready below.',
    copyManual: 'Automatic copy is blocked in this browser. The text is ready below, copy it by hand.', copyOk: 'Done',
    cleared: 'Everything erased from this device', saved: 'Saved', savedKey: 'Key saved on this device',
    emptyMsg: 'Type something first', deleted: 'Deleted',
    testing: 'Testing…', testOk: 'Connection works', testBad: 'Connection failed',
    needKey: 'Base URL, key and model are needed',
    imgOnly: 'Images only', fileBig: 'File too big (200 KB max)',
    fileRead: 'Could not read that file as text',
    imgNote: 'Demo mode: the image arrived and is shown, but it is not analysed. Demo mode does not read images.',
    apiErr: 'The reply failed',
    corsErr: 'This server does not allow requests from a browser (CORS), or the Base URL is wrong.\n\nThat is the most common reason a key fails in a browser: the server must answer with an Access-Control-Allow-Origin header. Try a server that allows browser requests, or route the call through your own proxy.',
    modelHint: 'Type the model name exactly as your server names it. Example: gpt-4o-mini — the fourth character is the letter o, not a zero.',
    noKeyHint: 'Demo mode does not know this one. Add your key in Settings for a real answer.',
    listening: 'Listening…', micNo: 'Mic not available here',
    regenNone: 'Nothing to regenerate',
    welcome: "Hi, I'm CHAT XM.\nI'm in **demo mode**: my replies are canned inside this page, not a real AI.\nTry: a greeting, simple maths, a word translation, a summary, or simple code.",
    stopNote: 'Reply stopped',
    newConvTitle: 'New chat',
    you: 'You', xm: 'CHAT XM',
    attachBtn: 'File', imageBtn: 'Image',
    fileSent: 'File', imgSent: 'Image',
    sumTitle: 'Quick summary (extractive)', codeTitle: 'Code', trTitle: 'Translation',
    langSwitched: 'Language changed'
  }
};

var lang = 'ar';
var S = { baseUrl: '', key: '', model: '' };
var convs = [];
var cur = null;
var busy = false;
var apiState = 'idle';   // idle | ready | ok | fail
var pendingImg = null;
var pendingFile = null;

function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.ar[k] || k; }
function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function isAr(s) { return /[\u0600-\u06FF]/.test(String(s || '')); }
function dirOf(s) { return isAr(s) ? 'rtl' : 'ltr'; }
function fmtSize(b) { return b < 1024 ? b + ' B' : Math.round(b / 1024) + ' KB'; }

function load() {
  try { lang = localStorage.getItem(LS.lang) === 'en' ? 'en' : 'ar'; } catch (e) { lang = 'ar'; }
  try {
    var c = JSON.parse(localStorage.getItem(LS.convs) || '[]');
    convs = Array.isArray(c) ? c : [];
  } catch (e) { convs = []; }
  try {
    var s = JSON.parse(localStorage.getItem(LS.set) || '{}');
    S = { baseUrl: s.baseUrl || '', key: s.key || '', model: s.model || '' };
  } catch (e) { S = { baseUrl: '', key: '', model: '' }; }
  convs.forEach(function (c) {
    (c.messages || []).forEach(function (m) {
      if (m.streaming) { m.streaming = false; if (!m.text) m.text = '…'; }
    });
  });
  var cid = null;
  try { cid = localStorage.getItem(LS.cur); } catch (e) {}
  cur = convs.filter(function (c) { return c.id === cid; })[0] || convs[0] || null;
}

function save() {
  try {
    localStorage.setItem(LS.convs, JSON.stringify(convs));
    localStorage.setItem(LS.cur, cur ? cur.id : '');
    return true;
  } catch (e) {
    // most likely the storage quota: keep text, drop image data
    try {
      var slim = convs.map(function (c) {
        return {
          id: c.id, title: c.title, ts: c.ts,
          messages: c.messages.map(function (m) {
            var o = { id: m.id, role: m.role, text: m.text, ts: m.ts };
            if (m.img) o.img = null;
            if (m.file) o.file = m.file;
            return o;
          })
        };
      });
      localStorage.setItem(LS.convs, JSON.stringify(slim));
      convs = slim;
      toast(t('fileBig'));
      return false;
    } catch (e2) { return false; }
  }
}
function saveSettings() {
  try { localStorage.setItem(LS.set, JSON.stringify(S)); } catch (e) {}
}
function hasKey() { return !!(S.baseUrl && S.key && S.model); }

/* ---------- markdown-lite: bold, inline code, code fences, lists ---------- */
function mdLite(src) {
  var s = esc(src || '');
  var blocks = [];
  s = s.replace(/```([a-z0-9+#-]*)\n([\s\S]*?)```/gi, function (m, lg, body) {
    blocks.push('<pre><code>' + body.replace(/\n$/, '') + '</code></pre>');
    return '\u0000B' + (blocks.length - 1) + '\u0000';
  });
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  var lines = s.split('\n'), out = [], items = null;
  for (var i = 0; i < lines.length; i++) {
    var L = lines[i];
    if (/^\s*[-*]\s+/.test(L)) {
      if (!items) items = [];
      items.push('<li>' + L.replace(/^\s*[-*]\s+/, '') + '</li>');
    } else {
      if (items) { out.push('<ul>' + items.join('') + '</ul>'); items = null; }
      out.push(L);
    }
  }
  if (items) out.push('<ul>' + items.join('') + '</ul>');
  s = out.join('\n');
  s = s.replace(/\u0000B(\d+)\u0000/g, function (m, n) { return blocks[+n]; });
  return s;
}

/* ================= demo engine ================= */
var DICT = {
  book: ['كتاب', 'a set of printed pages'], water: ['مياه', 'the clear liquid you drink'],
  cat: ['قطة', 'a small domestic animal'], dog: ['كلب', 'a domestic animal that barks'],
  house: ['بيت', 'a building where people live'], school: ['مدرسة', 'a place where children learn'],
  friend: ['صديق', 'a person you like and trust'], love: ['حب', 'a strong feeling of affection'],
  hello: ['أهلاً', 'a greeting'], thanks: ['شكرًا', 'an expression of gratitude'],
  'thank you': ['شكرًا', 'an expression of gratitude'], morning: ['صباح', 'the early part of the day'],
  night: ['ليل', 'the dark part of the day'], food: ['أكل', 'what people eat'],
  work: ['شغل', 'a job or task'], time: ['وقت', 'the passing of minutes and hours'],
  phone: ['تليفون', 'a device for calls'], city: ['مدينة', 'a large town'],
  كتاب: ['book', 'a set of printed pages'], مياه: ['water', 'the clear liquid you drink'],
  قطة: ['cat', 'a small domestic animal'], بيت: ['house', 'a building where people live'],
  مدرسة: ['school', 'a place where children learn'], صديق: ['friend', 'a person you like and trust'],
  حب: ['love', 'a strong feeling of affection'], شكرا: ['thanks', 'an expression of gratitude'],
  شكرًا: ['thanks', 'an expression of gratitude'], صباح: ['morning', 'the early part of the day'],
  اكل: ['food', 'what people eat'], أكل: ['food', 'what people eat'],
  وقت: ['time', 'the passing of minutes and hours'], تليفون: ['phone', 'a device for calls'],
  مدينة: ['city', 'a large town']
};

/* safe arithmetic: digits, + - * / % ^ ( ) and decimals only */
function calc(expr) {
  var e = String(expr).replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/[٠-٩]/g, function (d) {
    return String(d.charCodeAt(0) - 0x0660);
  }).replace(/\s+/g, '');
  if (!/^[-+*/%^().0-9]+$/.test(e)) return null;
  var i = 0;
  function peek() { return e[i]; }
  function num() {
    var st = i;
    while (i < e.length && /[0-9.]/.test(e[i])) i++;
    if (st === i) throw 0;
    return parseFloat(e.slice(st, i));
  }
  function factor() {
    if (peek() === '(') { i++; var v = addsub(); if (peek() !== ')') throw 0; i++; return v; }
    if (peek() === '-') { i++; return -factor(); }
    if (peek() === '+') { i++; return factor(); }
    return num();
  }
  function power() {
    var b = factor();
    if (peek() === '^') { i++; return Math.pow(b, power()); }
    return b;
  }
  function muldiv() {
    var v = power();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      var op = e[i++]; var r = power();
      if (op === '*') v *= r; else if (op === '/') v /= r; else v %= r;
    }
    return v;
  }
  function addsub() {
    var v = muldiv();
    while (peek() === '+' || peek() === '-') {
      var op = e[i++]; var r = muldiv();
      if (op === '+') v += r; else v -= r;
    }
    return v;
  }
  try {
    var out = addsub();
    if (i !== e.length || !isFinite(out)) return null;
    return Math.round(out * 1e10) / 1e10;
  } catch (err) { return null; }
}

function looksMath(s) {
  return /[-+*/×÷^%]/.test(s) && /[0-9٠-٩]/.test(s) && !/[a-z\u0600-\u06FF]{3,}/i.test(s.replace(/[a-z]/gi, function (c) { return c; }).replace(/\b(what|is|كم|يساوي|احسب|حساب|calculate)\b/gi, ''));
}

function demoReply(text, meta) {
  var raw = String(text || '').trim();
  var low = raw.toLowerCase();
  var ar = isAr(raw) || (!raw && lang === 'ar');
  var out = '';

  // image attached
  if (meta && meta.img) {
    return ar
      ? 'شفت الصورة وعرضتها في الشات.\n\n**وضع تجريبي:** أنا مش بقرا الصور ولا بحللها. عشان تاخد تحليل حقيقي للصورة، حط مفتاحك من الإعدادات وموديل بيقرا صور.'
      : 'I see the image and showed it in the chat.\n\n**Demo mode:** I do not read or analyse images. Add your key in Settings and use a vision model for a real answer.';
  }

  // attached text file -> extractive summary
  if (meta && meta.file && meta.file.text) {
    return summarize(meta.file.text, ar, meta.file.name);
  }

  // greeting
  if (/^(hi|hey|hello|yo|good (morning|evening)|salam|salaam)\b/i.test(low) ||
      /^(السلام عليكم|سلام عليكم|اهلا|أهلا|هاي|هلا|صباح الخير|مساء الخير|ازيك|إزيك)/.test(raw)) {
    return ar
      ? 'أهلاً بيك! 👋\nأنا **CHAT XM** في نسخته اللي بتشتغل في المتصفح.\n\n**وضع تجريبي:** ردودي جاهزة محليًا، مش ذكاء اصطناعي حقيقي.\nاسألني: حسبة، ترجمة كلمة، تلخيص نص، أو كود بسيط.'
      : "Hey! 👋\nI'm **CHAT XM**, the browser build.\n\n**Demo mode:** my replies are canned locally, not a real AI.\nAsk me for: maths, a word translation, a text summary, or simple code.";
  }

  // maths
  var mExpr = raw.match(/(-?\d[\d.,]*\s*(?:[-+*/×÷^%]\s*-?\d[\d.,]*\s*)+)/);
  if (mExpr) {
    var expr = mExpr[1].replace(/,/g, '');
    var v = calc(expr);
    if (v !== null) {
      return ar
        ? '**\u2066' + expr.trim() + ' = ' + v + '\u2069**\n\n(حساب محلي في الصفحة، مش نموذج ذكاء اصطناعي.)'
        : '**' + expr.trim() + ' = ' + v + '**\n\n(Computed locally in the page, not an AI model.)';
    }
  }
  var q = raw.match(/(?:كم|يساوي|احسب|حساب)\s*([-+*/×÷^%().\d\s٠-٩]+)/);
  if (q) {
    var v2 = calc(q[1]);
    if (v2 !== null) return ar ? '**\u2066' + q[1].trim() + ' = ' + v2 + '\u2069**' : '**' + q[1].trim() + ' = ' + v2 + '**';
  }

  // translation
  var tw = raw.match(/(?:ترجم|ترجمة|معنى|يعني|translate|meaning of|what does)\s*["'«“]?([^"'»”\n]{1,30})["'»”]?/i);
  if (tw) {
    var word = tw[1].trim().toLowerCase().replace(/[.؟?!]+$/, '').replace(/^(كلمة|the word|the)\s+/i, '').trim();
    var hit = DICT[word];
    if (hit) {
      return (ar
        ? '**\u2066' + word + '\u2069**\n\nالترجمة: **' + hit[0] + '**\n\n' + hit[1]
        : '**' + word + '**\n\nTranslation: **' + hit[0] + '**\n\n' + hit[1]) +
        (ar ? '\n\n_قاموس تجريبي صغير جوه الصفحة، مش ترجمة آلية حقيقية._' : '\n\n_A small demo dictionary inside the page, not real machine translation._');
    }
    return ar
      ? 'الكلمة دي مش في القاموس التجريبي الصغير اللي جوه الصفحة.\n\nالوضع التجريبي بيعرف كلمات زي: book, water, cat, dog, house, school, friend, love, hello, thanks, food, time, phone, city.\nعشان ترجمة حقيقية لأي كلمة، حط مفتاحك من الإعدادات.'
      : 'That word is not in the small demo dictionary inside this page.\n\nDemo mode knows words like: book, water, cat, dog, house, school, friend, love, hello, thanks, food, time, phone, city.\nFor real translation, add your key in Settings.';
  }

  // summarize
  if (/(لخص|تلخيص|ملخص|summar|tl;?dr|shorten)/i.test(low)) {
    var body = raw.replace(/^.*?(لخص|تلخيص|ملخص|summar\w*|tl;?dr|shorten)[^\n:：]*[:：]?\s*/i, '');
    if (body.replace(/\s/g, '').length > 60) return summarize(body, ar);
    return ar
      ? 'ابعت النص اللي عايز تلخيصه بعد كلمة «لخص»، وأنا هطلعلك أهم الجمل.\n\nالطريقة هنا **استخراجية**: بختار أهم جمل النص نفسه، مش بصيغها من جديد.'
      : 'Send the text after the word "summarize" and I will pull out the key sentences.\n\nThe method here is **extractive**: I pick the strongest sentences from your text, I do not rewrite them.';
  }

  // code
  if (/(كود|برمج|كود بسيط|code|snippet|function|دالة|برنامج)/i.test(low)) {
    var py = /python|بايثون|py\b/i.test(low);
    var html = /html|css|موقع|صفحة ويب/i.test(low);
    if (html) {
      return (ar ? '**صفحة HTML بسيطة:**\n\n' : '**A minimal HTML page:**\n\n') +
        '```html\n<!doctype html>\n<html lang="ar" dir="rtl">\n<head><meta charset="utf-8"><title>مرحبا</title></head>\n<body>\n  <h1>أهلاً</h1>\n  <button onclick="alert(\'تم\')">اضغط</button>\n</body>\n</html>\n```\n\n' +
        (ar ? '_كود جاهز من الوضع التجريبي، مش من نموذج._' : '_Canned demo code, not from a model._');
    }
    if (py) {
      return (ar ? '**دالة بايثون بسيطة:**\n\n' : '**A small Python function:**\n\n') +
        '```python\ndef unique(items):\n    """Keep order, drop repeats."""\n    seen = set()\n    out = []\n    for x in items:\n        if x not in seen:\n            seen.add(x)\n            out.append(x)\n    return out\n\nprint(unique([3, 1, 3, 2]))  # [3, 1, 2]\n```\n\n' +
        (ar ? '_كود جاهز من الوضع التجريبي._' : '_Canned demo code._');
    }
    return (ar ? '**دالة JavaScript بسيطة:**\n\n' : '**A small JavaScript function:**\n\n') +
      '```js\nfunction sum(nums) {\n  return nums.reduce((a, b) => a + b, 0);\n}\n\nconsole.log(sum([2, 4, 6])); // 12\n```\n\n' +
      (ar ? 'عايز بايثون؟ اكتب «كود بايثون». وعايز HTML؟ اكتب «كود صفحة».' : 'Want Python? Type "python code". Want a page? Type "html code".');
  }

  // fallback
  return ar
    ? 'الوضع التجريبي مش بيعرف يجاوب على السؤال ده.\n\nاللي بيعرفه: تحية، حسبة بسيطة، ترجمة كلمة من قاموس صغير، تلخيص نص، وكود بسيط.\n\n**عشان رد حقيقي:** افتح الإعدادات وحط مفتاح API بتاعك (OpenAI-compatible).'
    : 'Demo mode cannot answer that one.\n\nWhat it does: a greeting, simple maths, a word from a small dictionary, a text summary, and simple code.\n\n**For a real answer:** open Settings and add your own OpenAI-compatible API key.';
}

function summarize(text, ar, name) {
  var clean = String(text).replace(/\s+/g, ' ').trim();
  var sents = clean.split(/(?<=[.!?؟。])\s+|(?<=[،؛])\s+/).filter(function (s) { return s.length > 12; });
  if (!sents.length) sents = [clean.slice(0, 220)];
  var words = clean.split(/\s+/);
  var score = function (s) {
    var w = s.split(/\s+/);
    return Math.min(w.length, 22) - Math.abs(w.length - 14) * 0.3;
  };
  var ranked = sents.map(function (s, i) { return { s: s, i: i, k: score(s) }; })
    .sort(function (a, b) { return b.k - a.k; }).slice(0, Math.min(3, sents.length))
    .sort(function (a, b) { return a.i - b.i; });
  var head = (ar ? '**ملخص استخراجي**' : '**Extractive summary**') +
    (name ? ' — ' + esc(name) : '') + '\n\n';
  var body = ranked.map(function (r) { return '- ' + r.s.trim(); }).join('\n');
  var tail = ar
    ? '\n\n**الأرقام:** الكلمات ' + words.length + ' · الجمل ' + sents.length + '.\n\n_الطريقة استخراجية: بختار جمل من نصك زي ما هي، مش بصيغها. ده مش نموذج لغوي._'
    : '\n\n**Numbers:** ' + words.length + ' words, ' + sents.length + ' sentences.\n\n_Extractive: I pick sentences from your text as they are, I do not rewrite them. This is not a language model._';
  return head + body + tail;
}

/* ================= real API (visitor's own key) ================= */
function apiUrl() {
  var b = String(S.baseUrl || '').trim().replace(/\/+$/, '');
  if (!b) return '';
  if (/\/chat\/completions$/.test(b)) return b;
  return b + '/chat/completions';
}

function historyForApi(conv) {
  var out = [{ role: 'system', content: 'You are CHAT XM, a helpful assistant. Answer in the language the user writes in. Be concise.' }];
  conv.messages.forEach(function (m) {
    if (m.role === 'user') {
      if (m.img && m.img.indexOf('data:') === 0) {
        out.push({ role: 'user', content: [
          { type: 'text', text: m.text || 'What is in this image?' },
          { type: 'image_url', image_url: { url: m.img } }
        ] });
      } else if (m.file && m.file.text) {
        out.push({ role: 'user', content: (m.text ? m.text + '\n\n' : '') + 'File: ' + m.file.name + '\n\n' + m.file.text.slice(0, 8000) });
      } else {
        out.push({ role: 'user', content: m.text || '' });
      }
    } else if (m.role === 'ai' && !m.err && !m.streaming && (m.text || '').trim()) {
      out.push({ role: 'assistant', content: m.text || '' });
    }
  });
  return out;
}

/* ================= UI ================= */
function $(id) { return document.getElementById(id); }
var msgsEl, emptyEl, inputEl, sendBtn, toastEl, sheetEl;

var toastTimer = null;
function toast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
}

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('brand-tag').textContent = t('brandTag');
  $('ce-t').textContent = t('ceT');
  $('ce-s').textContent = t('ceS');
  var chips = document.querySelectorAll('#ce-chips .ce-chip span');
  var labels = t('chips');
  for (var i = 0; i < chips.length; i++) if (labels[i]) chips[i].textContent = labels[i];
  $('lbl-attach').textContent = t('attach');
  $('lbl-img').textContent = t('image');
  $('lbl-mic').textContent = t('mic');
  $('send-lbl').textContent = busy ? t('stop') : t('send');
  $('input').placeholder = t('placeholder');
  $('m-title').textContent = t('menu');
  $('m-chats').textContent = t('mChats');
  $('m-settings').textContent = t('mSettings');
  $('m-about').textContent = t('mAbout');
  $('b-back1').textContent = t('back'); $('b-back2').textContent = t('back'); $('b-back3').textContent = t('back');
  $('c-title').textContent = t('cTitle'); $('c-new').textContent = t('cNew');
  $('s-title').textContent = t('sTitle'); $('s-lang').textContent = t('sLang'); $('s-lang-note').textContent = t('sLangNote');
  $('s-api-h').textContent = t('sApiH'); $('s-api-note').innerHTML = t('sApiNote');
  $('s-base').textContent = t('sBase'); $('s-key').textContent = t('sKey'); $('s-key-hint').textContent = t('sKeyHint');
  $('s-model').textContent = t('sModel'); $('s-model-hint').textContent = t('modelHint'); $('s-test').textContent = t('sTest'); $('s-save').textContent = t('sSave');
  $('s-cors').innerHTML = t('sCors');
  $('s-clear').textContent = t('sClear');
  $('a-title').textContent = t('aTitle'); $('a-tag').textContent = t('aTag');
  $('a-p1').textContent = t('aP1'); $('a-p2').innerHTML = t('aP2'); $('a-p3').innerHTML = t('aP3'); $('a-p4').textContent = t('aP4');
  $('lang-sw').setAttribute('aria-checked', lang === 'ar' ? 'true' : 'false');
  $('lang-sw').classList.toggle('on', lang === 'ar');
  $('s-mic-note').innerHTML = hasSR() ? t('sMicOn') : t('sMicOff');
  updateDemoBar();
  renderConv(true);
}

function updateDemoBar() {
  var bar = $('demo-bar');
  bar.classList.toggle('fail', hasKey() && apiState === 'fail');
  if (hasKey() && apiState === 'fail') {
    bar.classList.remove('live');
    $('demo-title').textContent = t('failTitle');
    $('demo-text').textContent = t('failText');
    $('demo-cta').textContent = t('liveCta');
  } else if (hasKey()) {
    bar.classList.add('live');
    $('demo-title').textContent = t('liveTitle');
    $('demo-text').textContent = t('liveText');
    $('demo-cta').textContent = t('liveCta');
  } else {
    bar.classList.remove('live');
    $('demo-title').textContent = t('demoTitle');
    $('demo-text').textContent = t('demoText');
    $('demo-cta').textContent = t('demoCta');
  }
}

/* ---------- rendering ---------- */
function toolsRow(m) {
  var wrap = document.createElement('div');
  wrap.className = 'msg-tools';
  var mk = function (label, path, fn, danger) {
    var b = document.createElement('button');
    b.className = 'mini';
    b.type = 'button';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + label + '</span>';
    b.onclick = fn;
    if (danger) b.style.color = '#ff8b8b';
    wrap.appendChild(b);
  };
  mk(t('copy'), 'M9 9V6.5A1.5 1.5 0 0 1 10.5 5h7A1.5 1.5 0 0 1 19 6.5v7A1.5 1.5 0 0 1 17.5 15H15M6.5 9h7A1.5 1.5 0 0 1 15 10.5v7A1.5 1.5 0 0 1 13.5 19h-7A1.5 1.5 0 0 1 5 17.5v-7A1.5 1.5 0 0 1 6.5 9z', function () { copyText(m.text || ''); });
  if (m.role === 'ai') mk(t('regen'), 'M20 12a8 8 0 1 1-3.2-6.4M20 4v4.5h-4.5', function () { regenerate(m.id); });
  mk(t('del'), 'M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12', function () { deleteMsg(m.id); }, true);
  return wrap;
}

function bubbleFor(m) {
  var b = document.createElement('div');
  if (m.img) {
    b.className = 'bubble bubble-img';
    var img = document.createElement('img');
    img.src = m.img;
    img.alt = t('imgSent');
    img.loading = 'lazy';
    b.appendChild(img);
    if (m.text) {
      var cap = document.createElement('span');
      cap.className = 'cap';
      cap.dir = dirOf(m.text);
      cap.textContent = m.text;
      b.appendChild(cap);
    }
    return b;
  }
  b.className = 'bubble';
  b.dir = dirOf(m.text || '');
  b.innerHTML = mdLite(m.text || '');
  if (m.file) {
    var fc = document.createElement('div');
    fc.className = 'file-chip';
    fc.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v5h5M6.5 3.5h8L19 8v12.5H6.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
    var sp = document.createElement('span');
    sp.textContent = m.file.name + (m.file.size ? ' · ' + fmtSize(m.file.size) : '');
    fc.appendChild(sp);
    b.appendChild(fc);
  }
  if (m.err) b.style.color = '#ffb4b4';
  return b;
}

function renderMsg(m, animate) {
  var row = document.createElement('div');
  row.className = 'msg ' + (m.role === 'user' ? 'me' : 'ai') + (animate ? ' new' : '');
  row.dataset.id = m.id;
  row.appendChild(bubbleFor(m));
  if (!m.streaming) row.appendChild(toolsRow(m));
  return row;
}

function renderConv(keepScroll) {
  if (!msgsEl) return;
  msgsEl.innerHTML = '';
  var list = cur ? cur.messages : [];
  if (!list.length) {
    emptyEl.classList.remove('hide');
    msgsEl.hidden = true;
  } else {
    emptyEl.classList.add('hide');
    msgsEl.hidden = false;
    list.forEach(function (m) { msgsEl.appendChild(renderMsg(m, false)); });
  }
  if (!keepScroll) scrollDown();
  updateSend();
}

function scrollDown() {
  if (!msgsEl) return;
  requestAnimationFrame(function () { msgsEl.scrollTop = msgsEl.scrollHeight; });
}

function updateSend() {
  var has = (inputEl.value.trim().length > 0) || !!pendingImg || !!pendingFile;
  sendBtn.classList.toggle('dim', !has && !busy);
  sendBtn.classList.toggle('stop', busy);
  sendBtn.setAttribute('aria-label', busy ? t('stop') : t('send'));
  $('send-lbl').textContent = busy ? t('stop') : t('send');
}

/* ---------- conversation helpers ---------- */
function ensureConv() {
  if (cur) return cur;
  cur = { id: uid(), title: t('newConvTitle'), ts: Date.now(), messages: [] };
  convs.unshift(cur);
  save();
  return cur;
}
function titleFrom(text) {
  var s = String(text || '').replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  return s.length > 34 ? s.slice(0, 34) + '…' : (s || t('newConvTitle'));
}
function newChat() {
  if (busy) return;
  if (cur && !cur.messages.length) { closeSheet(); inputEl.focus(); return; }
  cur = { id: uid(), title: t('newConvTitle'), ts: Date.now(), messages: [] };
  convs.unshift(cur);
  save();
  closeSheet();
  renderConv();
  inputEl.focus();
}

/* ---------- sending ---------- */
function pushMsg(obj) {
  var c = ensureConv();
  var m = { id: uid(), ts: Date.now() };
  for (var k in obj) m[k] = obj[k];
  c.messages.push(m);
  c.ts = Date.now();
  if (m.role === 'user' && c.messages.filter(function (x) { return x.role === 'user'; }).length === 1) {
    c.title = titleFrom(m.text || (m.file && m.file.name) || t('newConvTitle'));
  }
  save();
  return m;
}

function send() {
  if (busy) { stopStream(); return; }
  var text = inputEl.value.trim();
  if (!text && !pendingImg && !pendingFile) { toast(t('emptyMsg')); return; }

  var img = pendingImg, file = pendingFile;
  clearPending();
  inputEl.value = '';
  autoGrow();
  emptyEl.classList.add('hide');
  msgsEl.hidden = false;

  var um = pushMsg({ role: 'user', text: text, img: img || null, file: file ? { name: file.name, size: file.size, text: file.text } : null });
  msgsEl.appendChild(renderMsg(um, true));
  scrollDown();
  answer(um);
}

function answer(userMsg) {
  busy = true;
  updateSend();

  var ai = pushMsg({ role: 'ai', text: '', streaming: true });
  var row = document.createElement('div');
  row.className = 'msg ai new';
  row.dataset.id = ai.id;
  var bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var typing = document.createElement('div');
  typing.className = 'typing';
  typing.innerHTML = '<i></i><i></i><i></i>';
  bubble.appendChild(typing);
  row.appendChild(bubble);
  msgsEl.appendChild(row);
  scrollDown();

  if (hasKey()) {
    activeStop = function () {
      if (abortCtl) { try { abortCtl.abort(); } catch (e) {} }
      if (streamAbort) { try { streamAbort(); } catch (e) {} }
    };
    callApi(ai, row, bubble, userMsg);
  } else {
    var meta = { img: userMsg.img, file: userMsg.file };
    var reply = demoReply(userMsg.text || '', meta);
    var delay = Math.min(900, 260 + reply.length * 4);
    var close = function (text) {
      typing.remove();
      bubble.innerHTML = mdLite(text);
      ai.text = text;
      ai.streaming = false;
      save();
      row.appendChild(toolsRow(ai));
      busy = false;
      activeStop = null;
      updateSend();
      scrollDown();
    };
    var timer = setTimeout(function () { close(reply); }, delay);
    activeStop = function () { clearTimeout(timer); close(t('stopNote')); };
  }
}

var streamAbort = null;
var abortCtl = null;
var activeStop = null;

function stopStream() {
  var st = activeStop;
  activeStop = null;
  if (st) { try { st(); } catch (e) {} return; }
  if (abortCtl) { try { abortCtl.abort(); } catch (e) {} }
  if (streamAbort) { try { streamAbort(); } catch (e) {} }
  busy = false;
  updateSend();
}

function callApi(ai, row, bubble, userMsg) {
  var conv = cur;
  var body = { model: S.model, messages: historyForApi(conv), stream: true, temperature: 0.7 };
  abortCtl = ('AbortController' in window) ? new AbortController() : null;
  var started = false;
  var text = '';

  var paint = function () {
    if (!started) { started = true; bubble.innerHTML = ''; }
    bubble.innerHTML = mdLite(text);
    scrollDown();
  };

  fetch(apiUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + S.key },
    body: JSON.stringify(body),
    signal: abortCtl ? abortCtl.signal : undefined
  }).then(function (res) {
    if (res.ok) { if (apiState !== 'ok') { apiState = 'ok'; updateDemoBar(); } }
    else { apiState = 'fail'; updateDemoBar(); }
    if (!res.ok) {
      return res.text().then(function (tx) {
        var msg = t('apiErr') + ' (' + res.status + ')';
        try { var j = JSON.parse(tx); if (j.error && j.error.message) msg += ': ' + j.error.message; } catch (e) { if (tx) msg += ': ' + tx.slice(0, 160); }
        throw new Error(msg);
      });
    }
    if (!res.body || !res.body.getReader) {
      return res.json().then(function (j) {
        text = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
        paint(); finish();
      });
    }
    var reader = res.body.getReader();
    var dec = new TextDecoder();
    var buf = '';
    streamAbort = function () { try { var cp = reader.cancel(); if (cp && cp.catch) cp.catch(function () {}); } catch (e) {} };

    function pump() {
      return reader.read().then(function (r) {
        if (r.done) { finish(); return; }
        buf += dec.decode(r.value, { stream: true });
        var parts = buf.split('\n');
        buf = parts.pop();
        parts.forEach(function (line) {
          line = line.trim();
          if (!line || line.indexOf('data:') !== 0) return;
          var payload = line.slice(5).trim();
          if (payload === '[DONE]') return;
          try {
            var j = JSON.parse(payload);
            var d = j.choices && j.choices[0] && (j.choices[0].delta || j.choices[0].message);
            var piece = d && (d.content || '');
            if (piece) { text += piece; paint(); }
          } catch (e) {}
        });
        return pump();
      });
    }
    return pump();
  }).catch(function (err) {
    var m = String(err && err.message || err);
    if (/abort/i.test(m)) { finish(true); return; }
    if (/Failed to fetch|NetworkError|Load failed|Network request failed/i.test(m)) { apiState = 'fail'; updateDemoBar(); }
    var friendly = /Failed to fetch|NetworkError|Load failed|Network request failed/i.test(m) ? t('corsErr') : m;
    text = (text ? text + '\n\n' : '') + '⚠️ ' + friendly;
    ai.err = true;
    paint();
    finish();
  });

  function finish(aborted) {
    if (!ai.streaming && ai.text !== '') return;
    ai.text = text || (aborted ? t('stopNote') : t('apiErr'));
    ai.streaming = false;
    bubble.innerHTML = mdLite(ai.text);
    if (!started) { bubble.innerHTML = mdLite(ai.text); }
    ai.err = ai.err || false;
    save();
    row.appendChild(toolsRow(ai));
    busy = false;
    abortCtl = null;
    streamAbort = null;
    activeStop = null;
    updateSend();
    scrollDown();
  }
}

function regenerate(id) {
  if (busy || !cur) return;
  var idx = -1;
  for (var i = 0; i < cur.messages.length; i++) if (cur.messages[i].id === id) idx = i;
  if (idx < 0) return;
  var userMsg = null;
  for (var j = idx - 1; j >= 0; j--) if (cur.messages[j].role === 'user') { userMsg = cur.messages[j]; break; }
  if (!userMsg) { toast(t('regenNone')); return; }
  cur.messages.splice(idx, 1);
  save();
  renderConv();
  answer(userMsg);
}

function deleteMsg(id) {
  if (!cur || busy) return;
  cur.messages = cur.messages.filter(function (m) { return m.id !== id; });
  save();
  renderConv(true);
  toast(t('deleted'));
}

function copyText(text) {
  var done = function () { toast(t('copied')); };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
  } else legacyCopy(text, done);
}
function legacyCopy(text, done) {
  try {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (ok) { done(); return; }
  } catch (e) {}
  manualCopy(text);
}

/* last resort: show the text, selected, so copying always has a path */
function manualCopy(text) {
  var mask = $('copy-mask');
  if (!mask) { toast(t('copyFail')); return; }
  $('copy-t').textContent = t('copyManual');
  $('copy-ok').textContent = t('copyOk');
  var ta = $('copy-ta');
  ta.value = text;
  mask.hidden = false;
  setTimeout(function () { try { ta.focus(); ta.select(); } catch (e) {} }, 30);
}

/* ---------- composer ---------- */
function autoGrow() {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(120, Math.max(26, inputEl.scrollHeight)) + 'px';
}

function clearPending() {
  pendingImg = null;
  pendingFile = null;
  $('preview').hidden = true;
  $('preview-img').removeAttribute('src');
  $('preview-info').textContent = '';
  updateSend();
}

function showPending(kind, name, dataUrl) {
  var p = $('preview');
  p.hidden = false;
  if (kind === 'img') {
    $('preview-img').src = dataUrl;
    $('preview-img').style.display = '';
    $('preview-info').textContent = t('imgSent') + (name ? ' · ' + name : '');
  } else {
    $('preview-img').style.display = 'none';
    $('preview-info').textContent = name;
  }
  updateSend();
}

/* shrink an image so it fits in localStorage and stays sharp on a phone */
function shrinkImage(file, cb) {
  var fr = new FileReader();
  fr.onload = function () {
    var im = new Image();
    im.onload = function () {
      var max = 720;
      var w = im.width, h = im.height;
      var sc = Math.min(1, max / Math.max(w, h));
      var cv = document.createElement('canvas');
      cv.width = Math.round(w * sc); cv.height = Math.round(h * sc);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      try { cb(cv.toDataURL('image/jpeg', 0.72)); } catch (e) { cb(fr.result); }
    };
    im.onerror = function () { cb(fr.result); };
    im.src = fr.result;
  };
  fr.onerror = function () { toast(t('fileRead')); };
  fr.readAsDataURL(file);
}

function pickImage(file) {
  if (!file) return;
  if (!/^image\//.test(file.type)) { toast(t('imgOnly')); return; }
  shrinkImage(file, function (url) {
    pendingImg = url;
    pendingFile = null;
    showPending('img', file.name, url);
  });
}

function pickFile(file) {
  if (!file) return;
  if (/^image\//.test(file.type)) { pickImage(file); return; }
  if (file.size > 200 * 1024) { toast(t('fileBig')); return; }
  var fr = new FileReader();
  fr.onload = function () {
    var tx = String(fr.result || '');
    if (!tx.trim()) { toast(t('fileRead')); return; }
    pendingFile = { name: file.name, size: file.size, text: tx };
    pendingImg = null;
    showPending('file', file.name + ' · ' + fmtSize(file.size));
  };
  fr.onerror = function () { toast(t('fileRead')); };
  fr.readAsText(file);
}

/* ---------- mic ---------- */
var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function hasSR() { return !!SR; }
var recog = null, recOn = false;

function setupMic() {
  if (!hasSR()) {
    $('btn-mic').hidden = true;   // no recogniser: the button is not shown at all
    return;
  }
  $('btn-mic').onclick = function () {
    if (recOn) { try { recog.stop(); } catch (e) {} return; }
    try {
      recog = new SR();
      recog.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      recog.interimResults = true;
      recog.continuous = false;
      var base = inputEl.value;
      recog.onstart = function () {
        recOn = true;
        $('btn-mic').classList.add('rec');
        inputEl.placeholder = t('listening');
      };
      recog.onresult = function (e) {
        var txt = '';
        for (var i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
        inputEl.value = (base ? base + ' ' : '') + txt;
        autoGrow(); updateSend();
      };
      recog.onerror = function (e) {
        toast(e.error === 'not-allowed' ? t('micNo') : t('micNo') + ' (' + e.error + ')');
      };
      recog.onend = function () {
        recOn = false;
        $('btn-mic').classList.remove('rec');
        inputEl.placeholder = t('placeholder');
        updateSend();
      };
      recog.start();
    } catch (e) { toast(t('micNo')); }
  };
}

/* ---------- sheets ---------- */
function openSheet(view) {
  sheetEl.classList.add('on');
  showView(view || 'menu');
}
function showView(name) {
  ['menu', 'chats', 'settings', 'about'].forEach(function (v) {
    $('view-' + v).classList.toggle('on', v === name);
  });
  if (name === 'chats') renderChats();
  if (name === 'settings') fillSettings();
}
function closeSheet() { sheetEl.classList.remove('on'); }

function renderChats() {
  var box = $('chats-list');
  box.innerHTML = '';
  if (!convs.length) { box.innerHTML = '<div class="empty">' + t('cEmpty') + '</div>'; return; }
  convs.forEach(function (c) {
    var row = document.createElement('div');
    row.className = 'item' + (cur && cur.id === c.id ? ' cur' : '');
    var last = c.messages[c.messages.length - 1];
    var ii = document.createElement('div');
    ii.className = 'ii';
    ii.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 1 8 8H5l-1 1V12z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
    var it = document.createElement('div');
    it.className = 'it';
    var n = document.createElement('div'); n.className = 'n'; n.textContent = c.title || t('newConvTitle');
    var d = document.createElement('div'); d.className = 'd';
    d.textContent = last ? (last.role === 'user' ? t('you') + ': ' : '') + String(last.text || (last.img ? t('imgSent') : '')).slice(0, 40) : '';
    it.appendChild(n); it.appendChild(d);
    it.onclick = function () {
      if (busy) return;
      cur = c;
      save();
      closeSheet();
      renderConv();
    };
    var del = document.createElement('button');
    del.className = 'x danger';
    del.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + t('delConv') + '</span>';
    del.onclick = function (ev) {
      ev.stopPropagation();
      convs = convs.filter(function (x) { return x.id !== c.id; });
      if (cur && cur.id === c.id) cur = convs[0] || null;
      save();
      renderChats();
      renderConv();
      toast(t('deleted'));
    };
    row.appendChild(ii); row.appendChild(it); row.appendChild(del);
    box.appendChild(row);
  });
}

function fillSettings() {
  $('in-base').value = S.baseUrl || '';
  $('in-key').value = S.key || '';
  $('in-model').value = S.model || '';
}

function readSettings() {
  S.baseUrl = $('in-base').value.trim();
  S.key = $('in-key').value.trim();
  S.model = $('in-model').value.trim();
}

function testConn() {
  readSettings();
  if (!hasKey()) { toast(t('needKey')); return; }
  var btn = $('btn-test');
  btn.disabled = true;
  var old = $('s-test').textContent;
  $('s-test').textContent = t('testing');
  fetch(apiUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + S.key },
    body: JSON.stringify({ model: S.model, messages: [{ role: 'user', content: 'ping' }], max_tokens: 8, stream: false })
  }).then(function (r) {
    if (r.ok) { toast(t('testOk')); }
    else return r.text().then(function (x) {
      var m = t('testBad') + ' (' + r.status + ')';
      try { var j = JSON.parse(x); if (j.error && j.error.message) m += ': ' + j.error.message; } catch (e) {}
      toast(m.slice(0, 120));
    });
  }).catch(function (e) {
    toast(t('corsErr'));
  }).then(function () {
    btn.disabled = false;
    $('s-test').textContent = old;
  });
}

/* ---------- init ---------- */
function init() {
  msgsEl = $('msgs'); emptyEl = $('chat-empty'); inputEl = $('input');
  sendBtn = $('btn-send'); toastEl = $('toast'); sheetEl = $('sheet');

  load();
  applyLang();
  setupMic();

  $('btn-send').onclick = send;
  inputEl.addEventListener('input', function () { autoGrow(); updateSend(); });
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
  });

  $('btn-new').onclick = newChat;
  $('btn-new2').onclick = newChat;
  $('btn-menu').onclick = function () { openSheet('menu'); };
  sheetEl.addEventListener('click', function (e) { if (e.target === sheetEl) closeSheet(); });
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.onclick = function () { showView('menu'); };
  });
  $('mi-chats').onclick = function () { showView('chats'); };
  $('mi-settings').onclick = function () { showView('settings'); };
  $('mi-about').onclick = function () { showView('about'); };
  $('demo-cta').onclick = function () { openSheet(hasKey() ? 'settings' : 'settings'); };

  $('lang-sw').onclick = function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem(LS.lang, lang); } catch (e) {}
    applyLang();
    toast(t('langSwitched'));
  };

  $('btn-save').onclick = function () {
    readSettings();
    saveSettings();
    apiState = hasKey() ? 'ready' : 'idle';
    updateDemoBar();
    renderConv(true);
    toast(hasKey() ? t('savedKey') : t('saved'));
  };
  $('btn-test').onclick = testConn;
  $('btn-clear').onclick = function () {
    try {
      localStorage.removeItem(LS.convs);
      localStorage.removeItem(LS.cur);
      localStorage.removeItem(LS.set);
    } catch (e) {}
    convs = []; cur = null; S = { baseUrl: '', key: '', model: '' }; apiState = 'idle';
    fillSettings();
    updateDemoBar();
    renderChats();
    renderConv();
    toast(t('cleared'));
  };

  $('btn-attach').onclick = function () { $('file-any').click(); };
  $('btn-img').onclick = function () { $('file-img').click(); };
  $('file-img').onchange = function (e) { pickImage(e.target.files[0]); e.target.value = ''; };
  $('file-any').onchange = function (e) { pickFile(e.target.files[0]); e.target.value = ''; };
  $('preview-x').onclick = clearPending;
  $('copy-close').onclick = function () { $('copy-mask').hidden = true; };
  $('copy-mask').addEventListener('click', function (e) { if (e.target === $('copy-mask')) $('copy-mask').hidden = true; });

  document.querySelectorAll('.ce-chip').forEach(function (c) {
    c.onclick = function () {
      var k = c.getAttribute('data-demo');
      var pre = {
        ar: { greet: 'السلام عليكم', math: 'احسب \u206612 × 8\u2069', tr: 'ترجم كلمة \u2066book\u2069', code: 'كود بسيط' },
        en: { greet: 'Hello', math: '12 × 8 = ?', tr: 'translate the word book', code: 'simple code' }
      }[lang][k];
      inputEl.value = pre;
      autoGrow(); updateSend();
      send();
    };
  });

  renderConv();
  updateSend();
  setTimeout(function () { if (msgsEl) scrollDown(); }, 60);
}

document.addEventListener('DOMContentLoaded', init);
