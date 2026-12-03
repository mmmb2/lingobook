'use strict';
/* ============================================================
   App shell, routing, preferences, boot
   ============================================================ */

const NAV = [
  { id: 'home', ico: 'home', key: 'nav_home' },
  { id: 'library', ico: 'library', key: 'nav_library' },
  { id: 'sources', ico: 'folder', key: 'nav_sources' },
  { id: 'review', ico: 'cards', key: 'nav_review' },
  { id: 'templates', ico: 'grid', key: 'nav_templates' },
  { id: 'settings', ico: 'gear', key: 'nav_settings' },
];

function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

function applyPrefs() {
  const root = document.documentElement;
  root.lang = LANG;
  root.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  const theme = S.meta.theme || lsGet('lb_theme') || 'auto';
  root.dataset.theme = theme;
  document.title = APP_NAME[LANG];
  const dark = theme === 'dark' || (theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const tc = document.querySelector('meta[name="theme-color"]');
  if (tc) tc.setAttribute('content', dark ? '#0c1020' : '#f4f6fb');
}
async function setLang(l) {
  LANG = l;
  lsSet('lb_lang', l);
  await setMeta('lang', l);
  applyPrefs();
  buildShell();
  renderView();
}
async function setTheme(v) {
  lsSet('lb_theme', v);
  await setMeta('theme', v);
  applyPrefs();
  renderView();
}

/* ---------------- Shell ---------------- */
function navLink(n, cls) {
  return h('a', { href: '#/' + n.id, class: cls, 'data-nav': n.id },
    icon(n.ico, 22), h('span', { class: 'nav-t' }, t(n.key)), n.id === 'review' ? h('span', { class: 'badge', id: 'due-badge-' + cls.split(' ')[0], hidden: '' }) : null);
}
function buildShell() {
  const app = $('#app');
  app.replaceChildren();
  const rail = h('nav', { class: 'rail', 'aria-label': t('menu') },
    h('a', { class: 'brand', href: '#/home' }, h('span', { class: 'brand-mark', 'aria-hidden': 'true' }), h('span', { class: 'brand-t' }, APP_NAME[LANG])),
    h('button', { class: 'btn primary wide add-main', type: 'button', onclick: () => openEntryEditor() }, icon('plus', 20), t('add_entry'), h('kbd', null, 'N')),
    h('div', { class: 'rail-nav' }, NAV.map((n) => navLink(n, 'rail-link'))));
  const top = h('header', { class: 'topbar' },
    h('a', { class: 'brand', href: '#/home' }, h('span', { class: 'brand-mark', 'aria-hidden': 'true' }), h('span', { class: 'brand-t' }, APP_NAME[LANG])),
    h('a', { href: '#/templates', class: 'icon-btn', 'aria-label': t('nav_templates'), 'data-nav': 'templates' }, icon('grid')),
    h('a', { href: '#/settings', class: 'icon-btn', 'aria-label': t('nav_settings'), 'data-nav': 'settings' }, icon('gear')));
  const tabs = h('nav', { class: 'tabbar', 'aria-label': t('menu') },
    ['home', 'library'].map((id) => navLink(NAV.find((x) => x.id === id), 'tab')),
    h('button', { class: 'tab-add', type: 'button', 'aria-label': t('add_entry'), onclick: () => openEntryEditor() }, icon('plus', 28)),
    ['sources', 'review'].map((id) => navLink(NAV.find((x) => x.id === id), 'tab')));
  app.append(rail, h('div', { class: 'content' }, top, h('main', { id: 'view', tabindex: '-1' })), tabs, h('div', { id: 'toasts', 'aria-live': 'polite' }));
}
function updateNav(route) {
  const key = route === 'source' ? 'sources' : route;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.getAttribute('data-nav') === key;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const due = allCards().filter((c) => cardState(c) === 'due').length;
  document.querySelectorAll('.badge').forEach((b) => { b.textContent = due > 99 ? '99+' : String(due); b.hidden = due === 0; });
}

/* ---------------- Routing ---------------- */
function currentRoute() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  return { name: parts[0] || 'home', arg: parts[1] ? decodeURIComponent(parts[1]) : '' };
}
let lastRoute = '';
function renderView() {
  const view = $('#view');
  if (!view) return;
  const { name, arg } = currentRoute();
  let page;
  switch (name) {
    case 'library': page = pageLibrary(); break;
    case 'sources': page = pageSources(); break;
    case 'source': page = pageSource(arg); break;
    case 'review': page = pageReview(); break;
    case 'templates': page = pageTemplates(); break;
    case 'settings': page = pageSettings(); break;
    default: page = pageHome();
  }
  const scrollY = window.scrollY;
  const searchFocused = document.activeElement && document.activeElement.id === 'lib-search';
  const caret = searchFocused ? document.activeElement.selectionStart : 0;
  view.replaceChildren(page);
  if (name !== lastRoute) { window.scrollTo(0, 0); view.focus({ preventScroll: true }); } else { window.scrollTo(0, scrollY); }
  if (searchFocused) { const s = $('#lib-search'); if (s) { s.focus(); try { s.setSelectionRange(caret, caret); } catch (e) { /* ignore */ } } }
  const focusEl = page.querySelector('[data-autofocus]');
  if (focusEl && name === 'review') focusEl.focus({ preventScroll: true });
  lastRoute = name;
  updateNav(name);
}
rerender = renderView;
afterChange = renderView;
window.addEventListener('hashchange', renderView);

document.addEventListener('keydown', (e) => {
  reviewKey(e);
  if (modals.length || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
  if (e.key === 'n' || e.key === 'N' || e.key === 'ى') { e.preventDefault(); openEntryEditor(); }
  else if (e.key === '/' ) { const s = $('#lib-search'); if (s) { e.preventDefault(); s.focus(); } }
});

/* ---------------- Service worker ---------------- */
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  if (!(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) toast(t('update_ready'), { label: t('reload'), fn: () => location.reload() });
  });
}

/* ---------------- Boot ---------------- */
async function boot() {
  LANG = lsGet('lb_lang') === 'en' ? 'en' : 'ar';
  await DB.open();
  await loadAll();
  await seedIfNeeded();
  if (S.meta.lang) LANG = S.meta.lang;
  else { await setMeta('lang', LANG); }
  if (S.meta.theme) lsSet('lb_theme', S.meta.theme);
  lsSet('lb_lang', LANG);
  applyPrefs();
  buildShell();
  renderView();
  registerSW();
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { /* ignore */ } }
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', applyPrefs);
  }
  document.documentElement.classList.add('ready');
}
boot().catch((err) => {
  console.error(err);
  const app = document.getElementById('app');
  if (app) app.textContent = 'Error: ' + (err && err.message ? err.message : err);
});
