'use strict';
/* ============================================================
   Lingo Book — core: utils, i18n, storage, state, spaced repetition
   ============================================================ */

const APP_NAME = { ar: 'دفتر لغتي', en: 'Lingo Book' };
const DAY = 86400000;
const SCHEMA = 1;

const $ = (s, r = document) => r.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();

function dayStart(ts = Date.now()) { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
/* Normalise text for searching / duplicate detection (Arabic + Latin). */
function norm(s) {
  return String(s == null ? '' : s).toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ').trim();
}
const isHttp = (u) => /^https?:\/\//i.test(String(u || '').trim());

/* ---------------- i18n ---------------- */
let LANG = 'ar';
const I18N = { ar: {}, en: {} };
function t(k, v) {
  let s = I18N[LANG][k];
  if (s == null) s = I18N.en[k];
  if (s == null) s = k;
  if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
  return s;
}
/* A label may be a plain string or {ar, en}. */
function L(x) { return x && typeof x === 'object' ? (x[LANG] || x.en || x.ar || '') : (x || ''); }
function fmtDate(ts, opts) {
  try {
    return new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', opts || { day: 'numeric', month: 'short' }).format(new Date(ts));
  } catch (e) { return new Date(ts).toLocaleDateString(); }
}
function relDay(ts) {
  const d = Math.round((dayStart() - dayStart(ts)) / DAY);
  if (d <= 0) return t('today');
  if (d === 1) return t('yesterday');
  return t('days_ago', { n: d });
}

/* ---------------- Storage (IndexedDB, with in-memory fallback) ---------------- */
const DB = {
  db: null,
  mem: false,
  memStore: { entries: new Map(), templates: new Map(), courses: new Map(), meta: new Map(), log: new Map() },
  keyOf: { entries: 'id', templates: 'id', courses: 'id', meta: 'key', log: 'date' },
  open() {
    return new Promise((resolve) => {
      if (!('indexedDB' in window)) { this.mem = true; return resolve(); }
      let req;
      try { req = indexedDB.open('lingobook', 1); } catch (e) { this.mem = true; return resolve(); }
      req.onupgradeneeded = () => {
        const d = req.result;
        ['entries', 'templates', 'courses'].forEach((n) => d.createObjectStore(n, { keyPath: 'id' }));
        d.createObjectStore('meta', { keyPath: 'key' });
        d.createObjectStore('log', { keyPath: 'date' });
      };
      req.onsuccess = () => { this.db = req.result; this.db.onversionchange = () => this.db.close(); resolve(); };
      req.onerror = () => { this.mem = true; resolve(); };
      req.onblocked = () => { this.mem = true; resolve(); };
    });
  },
  tx(store, mode, fn) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, mode);
      const st = tx.objectStore(store);
      let out;
      try { out = fn(st); } catch (e) { reject(e); return; }
      tx.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  },
  async all(store) {
    if (this.mem) return [...this.memStore[store].values()];
    return this.tx(store, 'readonly', (s) => s.getAll());
  },
  async put(store, obj) {
    if (this.mem) { this.memStore[store].set(obj[this.keyOf[store]], obj); return; }
    return this.tx(store, 'readwrite', (s) => { s.put(obj); });
  },
  async putMany(store, list) {
    if (this.mem) { list.forEach((o) => this.memStore[store].set(o[this.keyOf[store]], o)); return; }
    return this.tx(store, 'readwrite', (s) => { list.forEach((o) => s.put(o)); });
  },
  async del(store, id) {
    if (this.mem) { this.memStore[store].delete(id); return; }
    return this.tx(store, 'readwrite', (s) => { s.delete(id); });
  },
  async clear(store) {
    if (this.mem) { this.memStore[store].clear(); return; }
    return this.tx(store, 'readwrite', (s) => { s.clear(); });
  },
};

/* ---------------- State ---------------- */
const S = { entries: [], templates: [], courses: [], meta: {}, log: {} };
const idx = { tpl: {}, course: {}, entry: {} };

function reindex() {
  idx.tpl = Object.fromEntries(S.templates.map((x) => [x.id, x]));
  idx.course = Object.fromEntries(S.courses.map((x) => [x.id, x]));
  idx.entry = Object.fromEntries(S.entries.map((x) => [x.id, x]));
}
async function loadAll() {
  S.entries = await DB.all('entries');
  S.templates = await DB.all('templates');
  S.courses = await DB.all('courses');
  const metaRows = await DB.all('meta');
  S.meta = Object.fromEntries(metaRows.map((r) => [r.key, r.value]));
  const logRows = await DB.all('log');
  S.log = Object.fromEntries(logRows.map((r) => [r.date, r.count]));
  S.templates.sort((a, b) => (a.order || 0) - (b.order || 0));
  reindex();
}
function setMeta(k, v) { S.meta[k] = v; return DB.put('meta', { key: k, value: v }); }

async function saveEntry(e) {
  e.updated = now();
  const i = S.entries.findIndex((x) => x.id === e.id);
  if (i >= 0) S.entries[i] = e; else S.entries.push(e);
  idx.entry[e.id] = e;
  searchCache.delete(e.id);
  await DB.put('entries', e);
}
async function removeEntry(id) {
  S.entries = S.entries.filter((x) => x.id !== id);
  delete idx.entry[id];
  searchCache.delete(id);
  await DB.del('entries', id);
}
async function saveTemplate(tp) {
  const i = S.templates.findIndex((x) => x.id === tp.id);
  if (i >= 0) S.templates[i] = tp; else S.templates.push(tp);
  S.templates.sort((a, b) => (a.order || 0) - (b.order || 0));
  reindex();
  await DB.put('templates', tp);
}
async function removeTemplate(id) {
  const gone = S.entries.filter((e) => e.tpl === id).map((e) => e.id);
  for (const gid of gone) await DB.del('entries', gid);
  S.entries = S.entries.filter((e) => e.tpl !== id);
  S.templates = S.templates.filter((x) => x.id !== id);
  reindex();
  await DB.del('templates', id);
}
async function saveCourse(c) {
  const i = S.courses.findIndex((x) => x.id === c.id);
  if (i >= 0) S.courses[i] = c; else S.courses.push(c);
  reindex();
  await DB.put('courses', c);
}
async function removeCourse(id) {
  S.courses = S.courses.filter((x) => x.id !== id);
  reindex();
  await DB.del('courses', id);
}

/* ---------------- Built-in templates ---------------- */
function defaultTemplates() {
  return [
    {
      id: 'tpl-word', order: 1, builtin: true,
      name: { ar: 'كلمة', en: 'Word' },
      fields: [
        { key: 'word', label: { ar: 'الكلمة', en: 'Word' }, type: 'text', speak: true },
        { key: 'meaning', label: { ar: 'المعنى', en: 'Meaning' }, type: 'text' },
        { key: 'example', label: { ar: 'مثال', en: 'Example' }, type: 'long', speak: true },
        { key: 'note', label: { ar: 'ملاحظة', en: 'Note' }, type: 'long' },
      ],
      faces: [
        { id: 'en-ar', name: { ar: 'إنجليزي ← عربي', en: 'English to Arabic' }, kind: 'basic', front: ['word'], back: ['meaning', 'example'] },
        { id: 'ar-en', name: { ar: 'عربي ← إنجليزي', en: 'Arabic to English' }, kind: 'basic', front: ['meaning'], back: ['word', 'example'] },
      ],
    },
    {
      id: 'tpl-phrase', order: 2, builtin: true,
      name: { ar: 'عبارة أو تعبير', en: 'Phrase or idiom' },
      fields: [
        { key: 'phrase', label: { ar: 'العبارة', en: 'Phrase' }, type: 'text', speak: true },
        { key: 'meaning', label: { ar: 'المعنى', en: 'Meaning' }, type: 'text' },
        { key: 'example', label: { ar: 'مثال', en: 'Example' }, type: 'long', speak: true },
      ],
      faces: [
        { id: 'p-m', name: { ar: 'العبارة ← المعنى', en: 'Phrase to meaning' }, kind: 'basic', front: ['phrase'], back: ['meaning', 'example'] },
      ],
    },
    {
      id: 'tpl-phrasal', order: 3, builtin: true,
      name: { ar: 'Phrasal verb', en: 'Phrasal verb' },
      fields: [
        { key: 'verb', label: { ar: 'الفعل', en: 'Verb' }, type: 'text', speak: true },
        { key: 'meaning', label: { ar: 'المعنى', en: 'Meaning' }, type: 'text' },
        { key: 'example', label: { ar: 'مثال', en: 'Example' }, type: 'long', speak: true },
      ],
      faces: [
        { id: 'v-m', name: { ar: 'الفعل ← المعنى', en: 'Verb to meaning' }, kind: 'basic', front: ['verb'], back: ['meaning', 'example'] },
      ],
    },
    {
      id: 'tpl-grammar', order: 4, builtin: true,
      name: { ar: 'قاعدة', en: 'Grammar rule' },
      fields: [
        { key: 'title', label: { ar: 'اسم القاعدة', en: 'Rule name' }, type: 'text' },
        { key: 'rule', label: { ar: 'الشرح', en: 'Explanation' }, type: 'long' },
        { key: 'examples', label: { ar: 'أمثلة', en: 'Examples' }, type: 'list', speak: true },
        { key: 'practice', label: { ar: 'جملة للتدريب', en: 'Practice sentence' }, type: 'long', hint: { ar: 'اكتب الجملة وحط الجزء المخفي بين {{ }}', en: 'Write the sentence and put the hidden part inside {{ }}' } },
      ],
      faces: [
        { id: 'g-rule', name: { ar: 'اسم القاعدة ← الشرح', en: 'Rule name to explanation' }, kind: 'basic', front: ['title'], back: ['rule', 'examples'] },
        { id: 'g-cloze', name: { ar: 'أكمل الفراغ', en: 'Fill the gap' }, kind: 'cloze', cloze: 'practice', back: ['title', 'rule'] },
      ],
    },
    {
      id: 'tpl-note', order: 5, builtin: true,
      name: { ar: 'ملاحظة حرة', en: 'Free note' },
      fields: [
        { key: 'title', label: { ar: 'العنوان', en: 'Title' }, type: 'text' },
        { key: 'body', label: { ar: 'النص', en: 'Text' }, type: 'long' },
      ],
      faces: [],
    },
  ];
}
async function seedIfNeeded() {
  if (S.meta.seeded) return;
  if (S.templates.length === 0) {
    const list = defaultTemplates();
    await DB.putMany('templates', list);
    S.templates = list;
    reindex();
  }
  await setMeta('seeded', 1);
}

/* ---------------- Search ---------------- */
const searchCache = new Map();
function searchText(e) {
  const c = searchCache.get(e.id);
  if (c && c.u === e.updated) return c.s;
  const parts = Object.values(e.f || {}).filter((v) => typeof v === 'string' && !v.startsWith('data:'));
  (e.tags || []).forEach((x) => parts.push(x));
  (e.sources || []).forEach((s) => { const co = idx.course[s.course]; if (co) parts.push(co.name); if (s.lesson) parts.push('lesson ' + s.lesson); });
  const s = norm(parts.join(' \n '));
  searchCache.set(e.id, { u: e.updated, s });
  return s;
}

/* ---------------- Spaced repetition (Leitner boxes) ---------------- */
const BOX_DAYS = [0, 1, 3, 7, 14, 30, 60, 120];
const GRADES = ['again', 'hard', 'good', 'easy'];

function facesOf(tpl) { return (tpl.faces || []).filter((f) => f.on !== false); }
function hasVal(e, k) { return String((e.f || {})[k] == null ? '' : e.f[k]).trim().length > 0; }
function cardAvailable(e, face) {
  if (face.kind === 'cloze') return hasVal(e, face.cloze) && /\{\{[^}]+\}\}/.test(e.f[face.cloze]);
  return (face.front || []).some((k) => hasVal(e, k)) && (face.back || []).some((k) => hasVal(e, k));
}
function cardsOfEntry(e) {
  const tpl = idx.tpl[e.tpl];
  if (!tpl) return [];
  return facesOf(tpl).filter((f) => cardAvailable(e, f)).map((face) => ({ e, tpl, face, st: (e.srs || {})[face.id] || null }));
}
function allCards() { const out = []; for (const e of S.entries) out.push(...cardsOfEntry(e)); return out; }
function isDue(st) { return !!st && st.due < dayStart() + DAY; }
function cardState(c) { return !c.st ? 'new' : (isDue(c.st) ? 'due' : 'later'); }
function nextBox(st, grade) {
  const box = st ? st.box : 0;
  if (grade === 'again') return 1;
  if (grade === 'hard') return Math.max(1, box);
  if (grade === 'good') return Math.min(7, box + 1);
  return Math.min(7, box + (box === 0 ? 3 : 2));
}
function nextDays(st, grade) { return BOX_DAYS[nextBox(st, grade)]; }
async function applyGrade(card, grade) {
  const e = card.e;
  const box = nextBox(card.st, grade);
  const prev = card.st || { reps: 0, lapses: 0 };
  const st = {
    box,
    due: dayStart() + BOX_DAYS[box] * DAY,
    last: now(),
    reps: (prev.reps || 0) + 1,
    lapses: (prev.lapses || 0) + (grade === 'again' ? 1 : 0),
  };
  e.srs = e.srs || {};
  e.srs[card.face.id] = st;
  card.st = st;
  await saveEntry(e);
  const k = dayKey();
  S.log[k] = (S.log[k] || 0) + 1;
  await DB.put('log', { date: k, count: S.log[k] });
}
function streak() {
  let n = 0;
  let d = dayStart();
  if (!S.log[dayKey(d)]) d -= DAY;
  while (S.log[dayKey(d)]) { n++; d -= DAY; }
  return n;
}

/* ---------------- Sources (courses etc.) ---------------- */
function parseTime(s) {
  if (s == null || String(s).trim() === '') return null;
  const p = String(s).trim().split(':').map((x) => Number(x));
  if (p.some((x) => !isFinite(x) || x < 0)) return null;
  if (p.length === 1) return p[0] * 60;
  if (p.length === 2) return p[0] * 60 + p[1];
  if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
  return null;
}
function withTime(url, time) {
  if (!isHttp(url)) return '';
  const secs = parseTime(time);
  if (secs == null) return url;
  try {
    const u = new URL(url);
    if (/(^|\.)youtu\.be$/.test(u.hostname)) { u.searchParams.set('t', String(secs)); return u.toString(); }
    if (/(^|\.)youtube\.com$/.test(u.hostname)) { u.searchParams.set('t', secs + 's'); return u.toString(); }
  } catch (e) { /* keep url */ }
  return url;
}
function sourceLink(src) {
  const co = idx.course[src.course];
  const base = isHttp(src.link) ? src.link : (co && isHttp(co.link) ? co.link : '');
  return base ? withTime(base, src.time) : '';
}
function sourceLabel(src) {
  const co = idx.course[src.course];
  const name = co ? co.name : (src.course ? t('deleted_source') : '');
  const parts = [];
  if (name) parts.push(name);
  if (src.lesson !== '' && src.lesson != null) parts.push(t('lesson') + ' ' + src.lesson);
  if (src.time) parts.push(src.time);
  return parts.join(' - ');
}
function lessonSort(a, b) {
  const na = parseFloat(a), nb = parseFloat(b);
  if (isFinite(na) && isFinite(nb) && na !== nb) return na - nb;
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}
function allTags() {
  const m = new Map();
  S.entries.forEach((e) => (e.tags || []).forEach((x) => m.set(x, (m.get(x) || 0) + 1)));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
function primaryText(e) {
  const tpl = idx.tpl[e.tpl];
  if (!tpl || !tpl.fields.length) return '';
  const v = String(e.f[tpl.fields[0].key] || '').trim();
  return v.split('\n')[0];
}
function entriesOfCourse(id) { return S.entries.filter((e) => (e.sources || []).some((s) => s.course === id)); }

/* ---------------- Backup (export / import) ---------------- */
function buildExport() {
  return {
    app: 'lingobook', schema: SCHEMA, exportedAt: new Date().toISOString(),
    entries: S.entries, templates: S.templates, courses: S.courses,
    log: Object.entries(S.log).map(([date, count]) => ({ date, count })),
    prefs: { lang: S.meta.lang, theme: S.meta.theme, voice: S.meta.voice, newPerSession: S.meta.newPerSession },
  };
}
function validateImport(d) {
  if (!d || typeof d !== 'object' || d.app !== 'lingobook') return false;
  return Array.isArray(d.entries) && Array.isArray(d.templates) && Array.isArray(d.courses);
}
async function applyImport(d, mode) {
  if (mode === 'replace') {
    for (const s of ['entries', 'templates', 'courses', 'log']) await DB.clear(s);
    S.entries = []; S.templates = []; S.courses = []; S.log = {};
  }
  const mergeList = async (store, cur, inc) => {
    const map = new Map(cur.map((x) => [x.id, x]));
    const put = [];
    for (const o of inc) {
      if (!o || !o.id) continue;
      const ex = map.get(o.id);
      if (!ex || (o.updated || 0) >= (ex.updated || 0)) { map.set(o.id, o); put.push(o); }
    }
    await DB.putMany(store, put);
    return [...map.values()];
  };
  S.templates = await mergeList('templates', S.templates, d.templates);
  S.courses = await mergeList('courses', S.courses, d.courses);
  S.entries = await mergeList('entries', S.entries, d.entries);
  const logPut = [];
  (d.log || []).forEach((r) => {
    if (!r || !r.date) return;
    const c = Math.max(S.log[r.date] || 0, r.count || 0);
    S.log[r.date] = c; logPut.push({ date: r.date, count: c });
  });
  await DB.putMany('log', logPut);
  if (mode === 'replace' && d.prefs) {
    for (const k of Object.keys(d.prefs)) if (d.prefs[k] != null) await setMeta(k, d.prefs[k]);
  }
  await setMeta('seeded', 1);
  S.templates.sort((a, b) => (a.order || 0) - (b.order || 0));
  reindex();
  searchCache.clear();
}
