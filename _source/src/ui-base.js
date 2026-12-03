'use strict';
/* ============================================================
   UI base: DOM helper, icons, modal, toast, shared widgets
   ============================================================ */

function append(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) append(el, k);
    else el.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
}
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // static, trusted strings only (icons)
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  append(el, kids);
  return el;
}

const ICONS = {
  home: '<path d="M3 11.5L12 4l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
  library: '<path d="M6 3h11a2 2 0 012 2v14a2 2 0 01-2 2H6z"/><path d="M6 3v18M10 8h6M10 12h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  cards: '<path d="M8 7h9a2 2 0 012 2v8a2 2 0 01-2 2H8a2 2 0 01-2-2V9a2 2 0 012-2z"/><path d="M9 4h8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  speaker: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  copy: '<path d="M9 9h10v10H9z"/><path d="M5 15V5h10"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M5 17l5-4 3 2.5 3-3 3 3"/>',
};
function icon(name, size = 22) {
  return h('span', {
    class: 'ico',
    html: '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>',
  });
}

/* ---------------- Toast ---------------- */
function toast(msg, action) {
  const box = $('#toasts');
  if (!box) return;
  const el = h('div', { class: 'toast', role: 'status' }, h('span', null, msg),
    action && h('button', { class: 'toast-act', onclick: () => { action.fn(); el.remove(); } }, action.label));
  box.append(el);
  setTimeout(() => el.remove(), action ? 9000 : 2600);
}

/* ---------------- Modal ---------------- */
const modals = [];
function openModal(build, opts = {}) {
  const prevFocus = document.activeElement;
  const scrim = h('div', { class: 'scrim' });
  const sheet = h('div', { class: 'sheet ' + (opts.cls || ''), role: 'dialog', 'aria-modal': 'true' });
  scrim.append(sheet);
  const api = { el: sheet, scrim, closed: false };
  api.close = (v) => {
    if (api.closed) return;
    api.closed = true;
    scrim.remove();
    const i = modals.indexOf(api);
    if (i >= 0) modals.splice(i, 1);
    if (!modals.length) document.body.classList.remove('noscroll');
    if (prevFocus && prevFocus.focus && document.contains(prevFocus)) { try { prevFocus.focus(); } catch (e) { /* ignore */ } }
    if (opts.onclose) opts.onclose(v);
  };
  api.request = async () => {
    if (opts.guard && !(await opts.guard())) return;
    api.close();
  };
  let downOnScrim = false;
  scrim.addEventListener('pointerdown', (e) => { downOnScrim = e.target === scrim; });
  scrim.addEventListener('click', (e) => { if (e.target === scrim && downOnScrim) api.request(); });
  build(sheet, api);
  document.body.append(scrim);
  modals.push(api);
  document.body.classList.add('noscroll');
  const first = sheet.querySelector('[data-autofocus]');
  if (first) first.focus();
  return api;
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modals.length) { e.preventDefault(); modals[modals.length - 1].request(); }
});

function sheetHead(title, api, extra) {
  return h('div', { class: 'sheet-head' },
    h('h2', { class: 'sheet-title' }, title),
    extra,
    h('button', { class: 'icon-btn', 'aria-label': t('close'), onclick: () => api.request() }, icon('close')));
}

/* Confirm / choice dialog. Resolves to the chosen value, or null when cancelled. */
function ask({ title, body, ok, cancel, danger, choices }) {
  return new Promise((resolve) => {
    let result = null;
    openModal((sheet, api) => {
      const list = choices || [{ label: ok || t('ok'), value: true, cls: danger ? 'danger' : 'primary' }];
      sheet.append(h('div', { class: 'dlg' },
        h('h2', { class: 'dlg-title' }, title),
        body ? h('p', { class: 'dlg-body', dir: 'auto' }, body) : null,
        h('div', { class: 'dlg-actions' },
          list.map((c) => h('button', { class: 'btn ' + (c.cls || ''), onclick: () => { result = c.value; api.close(); } }, c.label)),
          h('button', { class: 'btn ghost', 'data-autofocus': '', onclick: () => api.close() }, cancel || t('cancel')))));
    }, { cls: 'small', onclose: () => resolve(result) });
  });
}

/* ---------------- Speech ---------------- */
function speak(text) {
  const s = String(text || '').replace(/\{\{|\}\}/g, '').replace(/\n+/g, '. ').trim();
  if (!s) return;
  if (!('speechSynthesis' in window)) { toast(t('no_voice')); return; }
  try {
    speechSynthesis.cancel();
    const want = S.meta.voice || 'en-US';
    const u = new SpeechSynthesisUtterance(s);
    u.lang = want;
    const voices = speechSynthesis.getVoices();
    const v = voices.find((x) => x.lang.replace('_', '-') === want) || voices.find((x) => x.lang.toLowerCase().startsWith('en'));
    if (v) u.voice = v;
    u.rate = 0.92;
    u.onerror = () => toast(t('no_voice'));
    speechSynthesis.speak(u);
  } catch (e) { toast(t('no_voice')); }
}
function speakBtn(text) {
  return h('button', { class: 'icon-btn speak', type: 'button', 'aria-label': t('listen'), onclick: (ev) => { ev.stopPropagation(); speak(typeof text === 'function' ? text() : text); } }, icon('speaker', 18));
}

/* ---------------- Field display ---------------- */
function fieldView(fd, val, opts = {}) {
  if (!fd) return null;
  const v = String(val == null ? '' : val).trim();
  if (!v) return null;
  let body;
  if (fd.type === 'list') {
    body = h('ul', { class: 'f-list' }, v.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => h('li', { dir: 'auto' }, s)));
  } else if (fd.type === 'link') {
    body = isHttp(v)
      ? h('a', { class: 'f-link', href: v, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr' }, v.replace(/^https?:\/\//i, '').slice(0, 60))
      : h('div', { class: 'f-text', dir: 'auto' }, v);
  } else if (fd.type === 'image') {
    if (!v.startsWith('data:image/')) return null;
    body = h('img', { class: 'f-img', src: v, alt: '' });
  } else {
    const inner = opts.mark ? h('span', { class: 'mark' }, v) : v;
    body = h('div', { class: 'f-text' + (fd.type === 'long' ? ' long' : ''), dir: 'auto' }, inner);
  }
  return h('div', { class: 'f' + (opts.big ? ' big' : '') },
    opts.labels === false ? null : h('div', { class: 'f-label' }, L(fd.label)),
    h('div', { class: 'f-body' }, body, fd.speak && (fd.type === 'text' || fd.type === 'long' || fd.type === 'list') ? speakBtn(v) : null));
}
function clozeNodes(text, reveal) {
  const out = [];
  const re = /\{\{([^}]+?)\}\}/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const parts = m[1].split('::');
    out.push(reveal ? h('span', { class: 'mark' }, parts[0]) : h('span', { class: 'blank', 'aria-label': t('blank') }, parts[1] || ''));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/* ---------------- Small widgets ---------------- */
function selectEl(options, value, onchange, attrs) {
  const el = h('select', Object.assign({ onchange: (e) => onchange(e.target.value) }, attrs || {}),
    options.map((o) => h('option', { value: o.v, selected: String(o.v) === String(value) }, o.l)));
  el.value = String(value);
  return el;
}
function segmented(options, value, onpick, label) {
  return h('div', { class: 'seg', role: 'group', 'aria-label': label || '' },
    options.map((o) => h('button', { type: 'button', class: o.v === value ? 'on' : '', 'aria-pressed': o.v === value ? 'true' : 'false', onclick: () => onpick(o.v) }, o.l)));
}
function emptyState(title, body, actions) {
  return h('div', { class: 'empty' }, h('h3', null, title), body ? h('p', null, body) : null, actions ? h('div', { class: 'empty-actions' }, actions) : null);
}
function spineColor(c) {
  if (c && c.color) return c.color;
  let n = 0;
  const s = (c && c.id) || '';
  for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0;
  return 'hsl(' + (n % 360) + ' 62% 48%)';
}
function intervalLabel(days) { return days === 1 ? t('one_day') : t('n_days', { n: days }); }

function downloadFile(name, text, type) {
  const blob = new Blob([text], { type: type || 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/* Resize an image file to a compact JPEG data URL. */
function readImage(file, maxSide = 900) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(fr.error);
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('bad image'));
      img.onload = () => {
        const k = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

async function maybePersist() {
  try {
    if (navigator.storage && navigator.storage.persist && !S.meta.persistAsked) {
      await setMeta('persistAsked', 1);
      await navigator.storage.persist();
    }
  } catch (e) { /* ignore */ }
}
