'use strict';
/* ============================================================
   Pages: home, library, sources, review, templates, settings
   ============================================================ */

let rerender = () => {}; // set by app.js

function pageHead(title, sub, actions) {
  return h('header', { class: 'page-head' },
    h('div', null, h('h1', null, title), sub ? h('p', { class: 'sub' }, sub) : null),
    actions ? h('div', { class: 'head-actions' }, actions) : null);
}
function btn(label, cls, onclick, ico) {
  return h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick }, ico ? icon(ico, 18) : null, label);
}
function ledger(label, value) {
  return h('div', { class: 'ledger' }, h('span', { class: 'led-l' }, label), h('span', { class: 'led-d', 'aria-hidden': 'true' }), h('span', { class: 'led-v' }, String(value)));
}

/* ---------------- Backup helpers ---------------- */
function backupState() {
  if (!S.entries.length) return null;
  const last = S.meta.lastExport;
  if (!last) {
    const oldest = Math.min(...S.entries.map((e) => e.created || now()));
    return now() - oldest > 2 * DAY ? 'never' : null;
  }
  return now() - last > 7 * DAY ? 'old' : null;
}
async function doExport() {
  downloadFile('lingobook-' + dayKey() + '.json', JSON.stringify(buildExport()));
  await setMeta('lastExport', now());
  toast(t('exported'));
  rerender();
}
function canShareFile() {
  try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'a.json', { type: 'application/json' })] })); } catch (e) { return false; }
}
async function doShare() {
  const name = 'lingobook-' + dayKey() + '.json';
  const file = new File([JSON.stringify(buildExport())], name, { type: 'application/json' });
  try { await navigator.share({ files: [file], title: name }); await setMeta('lastExport', now()); toast(t('exported')); rerender(); } catch (e) { /* cancelled */ }
}
async function doImport(file) {
  let d;
  try { d = JSON.parse(await file.text()); } catch (e) { toast(t('err_import')); return; }
  if (!validateImport(d)) { toast(t('err_import')); return; }
  const choice = await ask({
    title: t('import_title'),
    body: t('import_body', { e: d.entries.length, s: d.courses.length, t: d.templates.length }),
    choices: [{ label: t('import_merge'), value: 'merge', cls: 'primary' }, { label: t('import_replace'), value: 'replace', cls: 'danger' }],
  });
  if (!choice) return;
  if (choice === 'replace') {
    const ok = await ask({ title: t('import_replace_q'), body: t('import_replace_b'), ok: t('import_replace'), danger: true });
    if (!ok) return;
  }
  await applyImport(d, choice);
  if (choice === 'replace') { LANG = S.meta.lang || LANG; applyPrefs(); buildShell(); }
  toast(t('imported'));
  rerender();
}

/* ---------------- Entry rows ---------------- */
function entryStatus(e) {
  const cards = cardsOfEntry(e);
  if (!cards.length) return 'none';
  if (cards.some((c) => cardState(c) === 'due')) return 'due';
  if (cards.every((c) => cardState(c) === 'new')) return 'new';
  return 'later';
}
function secondaryText(e) {
  const tpl = idx.tpl[e.tpl];
  for (let i = 1; i < tpl.fields.length; i++) {
    const fd = tpl.fields[i];
    if (fd.type === 'image' || fd.type === 'link') continue;
    const v = String(e.f[fd.key] || '').trim();
    if (v) return v.split('\n')[0].replace(/\{\{|\}\}/g, '');
  }
  return '';
}
function entryRow(e, opts = {}) {
  const tpl = idx.tpl[e.tpl];
  if (!tpl) return null;
  const s0 = (e.sources || []).find((s) => !opts.course || s.course === opts.course) || (e.sources || [])[0];
  const co = s0 ? idx.course[s0.course] : null;
  const st = entryStatus(e);
  const margin = h('div', { class: 'margin' },
    s0 && s0.lesson !== '' && s0.lesson != null ? h('span', { class: 'm-no' }, String(s0.lesson)) : null,
    co && !opts.hideSource ? h('span', { class: 'm-src', style: '--sc:' + spineColor(co) }, co.name) : null);
  return h('div', { class: 'row', role: 'button', tabindex: '0', onclick: () => openEntryView(e.id), onkeydown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openEntryView(e.id); } } },
    margin,
    h('div', { class: 'row-main' },
      h('div', { class: 'row-title', dir: 'auto' }, primaryText(e).replace(/\{\{|\}\}/g, '')),
      secondaryText(e) ? h('div', { class: 'row-sub', dir: 'auto' }, secondaryText(e)) : null,
      h('div', { class: 'row-meta' },
        h('span', { class: 'kind' }, L(tpl.name)),
        (e.tags || []).slice(0, 3).map((x) => h('span', { class: 'chip tag sm' }, x)))),
    st === 'due' || st === 'new' ? h('span', { class: 'st st-' + st }, st === 'due' ? t('st_due') : t('st_new')) : null);
}

/* ---------------- Home ---------------- */
function pageHome() {
  const root = h('div', { class: 'page' });
  const cards = allCards();
  const due = cards.filter((c) => cardState(c) === 'due').length;
  const nw = cards.filter((c) => cardState(c) === 'new').length;
  root.append(pageHead(t('nav_home'), fmtDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })));

  if (!S.entries.length) {
    root.append(emptyState(t('empty_home_t'), t('empty_home_b'), [
      btn(t('add_first'), 'primary', () => openEntryEditor(), 'plus'),
      btn(t('add_source_first'), 'ghost', () => openSourceEditor(null, (c) => { if (c) rerender(); }), 'folder'),
    ]));
    return root;
  }

  const bs = backupState();
  if (bs) {
    root.append(h('div', { class: 'banner', role: 'note' },
      h('span', null, icon('shield', 20)),
      h('p', null, bs === 'never' ? t('backup_never') : t('backup_old')),
      btn(t('backup_now'), 'sm primary', doExport)));
  }
  if (DB.mem) root.append(h('div', { class: 'banner warn', role: 'alert' }, h('p', null, t('mem_warn'))));

  root.append(h('section', { class: 'today ruled', 'aria-label': t('today_page') },
    h('h2', null, t('today_page')),
    ledger(t('due_today'), due),
    ledger(t('new_cards'), nw),
    ledger(t('streak'), streak()),
    h('div', { class: 'today-cta' },
      due + nw > 0
        ? btn(t('start_review'), 'primary lg', () => { RV.scope = 'all'; RV.val = ''; RV.ignoreDue = false; if (startSession()) location.hash = '#/review'; }, 'cards')
        : h('p', { class: 'muted' }, t('all_caught_up')))));

  const recent = S.entries.slice().sort((a, b) => (b.created || 0) - (a.created || 0)).slice(0, 6);
  root.append(h('section', { class: 'block' },
    h('div', { class: 'block-head' }, h('h2', null, t('recent')), h('a', { href: '#/library', class: 'more' }, t('see_all'), icon('chevron', 16))),
    h('div', { class: 'list ruled' }, recent.map((e) => entryRow(e)))));

  if (S.courses.length) {
    const top = S.courses.map((c) => ({ c, n: entriesOfCourse(c.id).length })).sort((a, b) => b.n - a.n).slice(0, 5);
    root.append(h('section', { class: 'block' },
      h('div', { class: 'block-head' }, h('h2', null, t('nav_sources')), h('a', { href: '#/sources', class: 'more' }, t('see_all'), icon('chevron', 16))),
      h('div', { class: 'src-chips' }, top.map(({ c, n }) => h('a', { class: 'src-chip', href: '#/source/' + c.id, style: '--sc:' + spineColor(c) }, h('span', { class: 'sc-n' }, c.name), h('span', { class: 'sc-c' }, String(n)))))));
  }
  return root;
}

/* ---------------- Library ---------------- */
const LIB = { q: '', tpl: '', course: '', tag: '', status: '', sort: 'new', limit: 60 };
function pageLibrary() {
  const root = h('div', { class: 'page' });
  root.append(pageHead(t('nav_library'), null, btn(t('add_entry'), 'primary', () => openEntryEditor(), 'plus')));
  if (!S.entries.length) {
    root.append(emptyState(t('empty_lib_t'), t('empty_lib_b'), [btn(t('add_first'), 'primary', () => openEntryEditor(), 'plus')]));
    return root;
  }
  const listBox = h('div', { class: 'list ruled', id: 'lib-list' });
  const count = h('p', { class: 'muted count', 'aria-live': 'polite' });
  function drawList() {
    const q = norm(LIB.q);
    let list = S.entries.filter((e) => {
      if (!idx.tpl[e.tpl]) return false;
      if (LIB.tpl && e.tpl !== LIB.tpl) return false;
      if (LIB.course && !(e.sources || []).some((s) => s.course === LIB.course)) return false;
      if (LIB.tag && !(e.tags || []).includes(LIB.tag)) return false;
      if (LIB.status && entryStatus(e) !== LIB.status) return false;
      if (q && !searchText(e).includes(q)) return false;
      return true;
    });
    if (LIB.sort === 'new') list.sort((a, b) => (b.created || 0) - (a.created || 0));
    else if (LIB.sort === 'old') list.sort((a, b) => (a.created || 0) - (b.created || 0));
    else list.sort((a, b) => primaryText(a).localeCompare(primaryText(b), undefined, { sensitivity: 'base' }));
    count.textContent = t('results') + ': ' + list.length;
    listBox.replaceChildren();
    if (!list.length) { listBox.append(emptyState(t('no_results'), t('no_results_b'))); return; }
    list.slice(0, LIB.limit).forEach((e) => listBox.append(entryRow(e)));
    if (list.length > LIB.limit) listBox.append(h('div', { class: 'more-wrap' }, btn(t('show_more'), 'ghost', () => { LIB.limit += 60; drawList(); })));
  }
  const search = h('input', { type: 'search', dir: 'auto', value: LIB.q, placeholder: t('search_ph'), 'aria-label': t('search'), id: 'lib-search',
    oninput: (e) => { LIB.q = e.target.value; LIB.limit = 60; drawList(); } });
  const pick = (key, label, opts) => selectEl([{ v: '', l: label }, ...opts], LIB[key], (v) => { LIB[key] = v; LIB.limit = 60; drawList(); }, { 'aria-label': label });
  root.append(
    h('div', { class: 'search-box' }, icon('search', 20), search),
    h('div', { class: 'filters' },
      pick('tpl', t('f_type'), S.templates.map((x) => ({ v: x.id, l: L(x.name) }))),
      pick('course', t('nav_sources'), S.courses.slice().sort((a, b) => a.name.localeCompare(b.name)).map((x) => ({ v: x.id, l: x.name }))),
      pick('tag', t('tags'), allTags().map((x) => ({ v: x, l: x }))),
      pick('status', t('f_status'), [{ v: 'due', l: t('st_due') }, { v: 'new', l: t('st_new') }])),
    h('div', { class: 'list-bar' }, count,
      selectEl([{ v: 'new', l: t('sort_new') }, { v: 'old', l: t('sort_old') }, { v: 'az', l: t('sort_az') }], LIB.sort, (v) => { LIB.sort = v; drawList(); }, { 'aria-label': t('sort') })),
    listBox);
  drawList();
  return root;
}

/* ---------------- Sources ---------------- */
function courseStats(c) {
  const es = entriesOfCourse(c.id);
  const due = es.reduce((n, e) => n + cardsOfEntry(e).filter((x) => cardState(x) === 'due').length, 0);
  const last = es.reduce((m, e) => Math.max(m, e.created || 0), c.created || 0);
  return { n: es.length, due, last };
}
function pageSources() {
  const root = h('div', { class: 'page' });
  root.append(pageHead(t('nav_sources'), t('sources_sub'), btn(t('new_source'), 'primary', () => openSourceEditor(null, (c) => { if (c) rerender(); }), 'plus')));
  if (!S.courses.length) {
    root.append(emptyState(t('empty_src_t'), t('empty_src_b'), [btn(t('new_source'), 'primary', () => openSourceEditor(null, (c) => { if (c) rerender(); }), 'plus')]));
    return root;
  }
  const rows = S.courses.map((c) => ({ c, s: courseStats(c) })).sort((a, b) => b.s.last - a.s.last);
  root.append(h('div', { class: 'src-grid' }, rows.map(({ c, s }) => h('a', { class: 'src-card', href: '#/source/' + c.id, style: '--sc:' + spineColor(c) },
    h('span', { class: 'spine', 'aria-hidden': 'true' }),
    h('div', { class: 'sc-body' },
      h('div', { class: 'sc-title', dir: 'auto' }, c.name),
      h('div', { class: 'sc-kind' }, t('kind_' + (c.kind || 'other'))),
      h('div', { class: 'sc-stats' }, h('span', null, t('entries') + ': ' + s.n), s.due ? h('span', { class: 'st st-due' }, t('st_due') + ': ' + s.due) : null))))));
  const orphan = S.entries.filter((e) => !(e.sources || []).some((s) => idx.course[s.course])).length;
  if (orphan) root.append(h('p', { class: 'muted' }, t('no_source_count') + ': ' + orphan));
  return root;
}
function pageSource(id) {
  const c = idx.course[id];
  const root = h('div', { class: 'page' });
  if (!c) { root.append(emptyState(t('not_found'), null, [h('a', { class: 'btn primary', href: '#/sources' }, t('nav_sources'))])); return root; }
  const es = entriesOfCourse(id);
  const stats = courseStats(c);
  root.append(h('a', { class: 'crumb', href: '#/sources' }, icon('back', 18), t('nav_sources')));
  root.append(h('header', { class: 'src-head', style: '--sc:' + spineColor(c) },
    h('span', { class: 'spine big', 'aria-hidden': 'true' }),
    h('div', null,
      h('h1', { dir: 'auto' }, c.name),
      h('p', { class: 'sub' }, t('kind_' + (c.kind || 'other')) + (stats.n ? ' - ' + t('entries') + ': ' + stats.n : '')),
      c.note ? h('p', { class: 'src-note', dir: 'auto' }, c.note) : null,
      isHttp(c.link) ? h('a', { class: 'src-open', href: c.link, target: '_blank', rel: 'noopener noreferrer' }, icon('link', 16), t('open_source')) : null)));
  const lastLesson = (() => { const ls = es.flatMap((e) => (e.sources || []).filter((s) => s.course === id).map((s) => s.lesson)).filter((x) => x !== '' && x != null).sort(lessonSort); return ls.length ? ls[ls.length - 1] : ''; })();
  root.append(h('div', { class: 'actions' },
    btn(t('add_here'), 'primary', () => openEntryEditor({ course: id, lesson: lastLesson }), 'plus'),
    btn(t('review_this'), 'ghost', () => { RV.scope = 'source'; RV.val = id; RV.ignoreDue = true; if (startSession()) location.hash = '#/review'; }, 'cards'),
    btn(t('edit'), 'ghost', () => openSourceEditor(id, (x) => { if (x) rerender(); }), 'edit'),
    btn(t('delete'), 'ghost danger-t', async () => {
      const ok = await ask({ title: t('delete_source_q'), body: t('delete_source_b'), ok: t('delete'), danger: true });
      if (!ok) return;
      await removeCourse(id);
      if (S.meta.lastCourse === id) { await setMeta('lastCourse', ''); }
      toast(t('deleted')); location.hash = '#/sources';
    }, 'trash')));
  if (!es.length) { root.append(emptyState(t('empty_src_entries'), null, [])); return root; }
  const groups = new Map();
  es.forEach((e) => {
    const s = (e.sources || []).find((x) => x.course === id);
    const key = s && s.lesson !== '' && s.lesson != null ? String(s.lesson) : '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  });
  const keys = [...groups.keys()].filter((k) => k !== '').sort(lessonSort);
  if (groups.has('')) keys.push('');
  keys.forEach((k) => {
    root.append(h('section', { class: 'block' },
      h('h2', { class: 'lesson-h' }, k === '' ? t('no_lesson') : t('lesson') + ' ' + k),
      h('div', { class: 'list ruled' }, groups.get(k).sort((a, b) => (a.created || 0) - (b.created || 0)).map((e) => entryRow(e, { course: id, hideSource: true })))));
  });
  return root;
}

/* ---------------- Review ---------------- */
const RV = { scope: 'all', val: '', ignoreDue: false };
let R = null;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function newLimit() { return Math.max(0, parseInt(S.meta.newPerSession, 10) || 20); }
function buildQueue() {
  let cards = allCards();
  if (RV.scope === 'source') cards = cards.filter((c) => (c.e.sources || []).some((s) => s.course === RV.val));
  if (RV.scope === 'tag') cards = cards.filter((c) => (c.e.tags || []).includes(RV.val));
  if (RV.scope === 'tpl') cards = cards.filter((c) => c.e.tpl === RV.val);
  const due = cards.filter((c) => cardState(c) === 'due').sort((a, b) => a.st.due - b.st.due);
  const nw = shuffle(cards.filter((c) => cardState(c) === 'new'));
  const later = shuffle(cards.filter((c) => cardState(c) === 'later'));
  let q = [...due, ...nw.slice(0, newLimit())];
  if (RV.ignoreDue) q = [...q, ...later, ...nw.slice(newLimit())];
  return { q: q.slice(0, 100), due: due.length, nw: nw.length, later: later.length };
}
function startSession() {
  const b = buildQueue();
  if (!b.q.length) { toast(t('nothing_to_review')); return false; }
  R = { queue: b.q, i: 0, shown: false, tally: { again: 0, hard: 0, good: 0, easy: 0 }, finished: false };
  return true;
}
function pageReview() {
  if (R && R.finished) return summaryView();
  if (R) return sessionView();
  return reviewHome();
}
function reviewHome() {
  const root = h('div', { class: 'page' });
  root.append(pageHead(t('nav_review'), t('review_sub')));
  if (!allCards().length) {
    root.append(emptyState(t('empty_rev_t'), t('empty_rev_b'), [btn(t('add_first'), 'primary', () => openEntryEditor(), 'plus')]));
    return root;
  }
  const valOpts = () => {
    if (RV.scope === 'source') return S.courses.map((c) => ({ v: c.id, l: c.name }));
    if (RV.scope === 'tag') return allTags().map((x) => ({ v: x, l: x }));
    if (RV.scope === 'tpl') return S.templates.map((x) => ({ v: x.id, l: L(x.name) }));
    return [];
  };
  const vo = valOpts();
  if (RV.scope !== 'all' && !vo.some((o) => o.v === RV.val)) RV.val = vo[0] ? vo[0].v : '';
  const b = buildQueue();
  root.append(h('section', { class: 'setup ruled' },
    h('h2', null, t('what_to_review')),
    segmented([{ v: 'all', l: t('scope_all') }, { v: 'source', l: t('scope_source') }, { v: 'tag', l: t('scope_tag') }, { v: 'tpl', l: t('scope_tpl') }], RV.scope, (v) => { RV.scope = v; RV.val = ''; rerender(); }, t('what_to_review')),
    RV.scope !== 'all' ? (vo.length ? selectEl(vo, RV.val, (v) => { RV.val = v; rerender(); }, { 'aria-label': t('what_to_review') }) : h('p', { class: 'muted' }, t('scope_none'))) : null,
    h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: RV.ignoreDue, onchange: (e) => { RV.ignoreDue = e.target.checked; rerender(); } }), t('include_later')),
    h('div', { class: 'ledgers' }, ledger(t('due_today'), b.due), ledger(t('new_cards'), b.nw), ledger(t('not_due'), b.later)),
    h('div', { class: 'today-cta' }, btn(t('start_review') + ' (' + b.q.length + ')', 'primary lg', () => { if (startSession()) rerender(); }, 'cards'))));
  return root;
}
function cardContent(card) {
  const { e, tpl, face } = card;
  const F = (k) => tpl.fields.find((x) => x.key === k);
  let front, back;
  if (face.kind === 'cloze') {
    const text = e.f[face.cloze];
    front = [h('div', { class: 'cloze', dir: 'auto' }, clozeNodes(text, false))];
    back = [h('div', { class: 'cloze', dir: 'auto' }, clozeNodes(text, true)), ...(face.back || []).map((k) => fieldView(F(k), e.f[k]))];
  } else {
    front = (face.front || []).map((k, i) => fieldView(F(k), e.f[k], { big: i === 0, labels: false, mark: i === 0 && F(k) && F(k).type === 'text' }));
    back = (face.back || []).map((k) => fieldView(F(k), e.f[k]));
  }
  return { front: front.filter(Boolean), back: back.filter(Boolean) };
}
function sessionView() {
  const root = h('div', { class: 'page review' });
  const card = R.queue[R.i];
  const { front, back } = cardContent(card);
  const pct = Math.round((R.i / R.queue.length) * 100);
  root.append(h('div', { class: 'rv-top' },
    h('button', { class: 'icon-btn', 'aria-label': t('end_session'), onclick: () => { R = null; rerender(); } }, icon('close')),
    h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(R.queue.length), 'aria-valuenow': String(R.i) }, h('span', { style: 'width:' + pct + '%' })),
    h('span', { class: 'rv-count' }, (R.i + 1) + ' / ' + R.queue.length)));
  const sheet = h('div', { class: 'rv-card ruled' + (R.shown ? ' shown' : '') },
    h('div', { class: 'rv-face' }, L(card.face.name)),
    h('div', { class: 'rv-front' }, front),
    R.shown ? h('div', { class: 'rv-back' }, h('hr'), back) : null);
  root.append(sheet);
  if (!R.shown) {
    root.append(h('div', { class: 'rv-actions' }, h('button', { class: 'btn primary lg wide', 'data-autofocus': '', onclick: () => { R.shown = true; rerender(); } }, t('show_answer'), h('kbd', null, 'Space'))));
  } else {
    root.append(h('div', { class: 'grades' }, GRADES.map((g, i) => h('button', { class: 'grade g-' + g, onclick: () => grade(g) },
      h('span', { class: 'g-name' }, t('g_' + g)),
      h('span', { class: 'g-int' }, intervalLabel(nextDays(card.st, g))),
      h('kbd', null, String(i + 1))))));
  }
  return root;
}
async function grade(g) {
  if (!R || R.finished || R.busy) return;
  R.busy = true;
  const card = R.queue[R.i];
  await applyGrade(card, g);
  R.tally[g]++;
  if (g === 'again' && R.queue.length < 150) R.queue.push(card);
  R.i++; R.shown = false; R.busy = false;
  if (R.i >= R.queue.length) R.finished = true;
  rerender();
}
function summaryView() {
  const root = h('div', { class: 'page' });
  const total = R.tally.again + R.tally.hard + R.tally.good + R.tally.easy;
  root.append(pageHead(t('session_done'), null));
  root.append(h('section', { class: 'today ruled' },
    ledger(t('reviewed'), total), ledger(t('g_again'), R.tally.again), ledger(t('g_hard'), R.tally.hard), ledger(t('g_good'), R.tally.good), ledger(t('g_easy'), R.tally.easy), ledger(t('streak'), streak()),
    h('div', { class: 'today-cta row-btns' },
      buildQueue().q.length ? btn(t('review_more'), 'primary', () => { R = null; if (startSession()) rerender(); else rerender(); }, 'cards') : null,
      btn(t('nav_home'), 'ghost', () => { R = null; location.hash = '#/home'; }))));
  return root;
}
function reviewKey(e) {
  if (!R || R.finished || !location.hash.startsWith('#/review') || modals.length) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (!R.shown && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); R.shown = true; rerender(); }
  else if (R.shown && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); grade(GRADES[Number(e.key) - 1]); }
  else if (R.shown && (e.key === ' ' || e.key === 'Enter') && tag !== 'button') { e.preventDefault(); grade('good'); }
}

/* ---------------- Templates ---------------- */
function pageTemplates() {
  const root = h('div', { class: 'page' });
  root.append(pageHead(t('nav_templates'), t('templates_sub'), btn(t('new_template'), 'primary', () => openTemplateEditor(), 'plus')));
  root.append(h('div', { class: 'tpl-list' }, S.templates.map((tp) => {
    const n = S.entries.filter((e) => e.tpl === tp.id).length;
    return h('div', { class: 'tpl-card' },
      h('div', { class: 'tpl-info' },
        h('h3', { dir: 'auto' }, L(tp.name)),
        h('p', { class: 'muted', dir: 'auto' }, tp.fields.map((f) => L(f.label)).join(', ')),
        h('p', { class: 'muted' }, t('entries') + ': ' + n + '   ' + t('cards') + ': ' + facesOf(tp).length)),
      h('div', { class: 'tpl-actions' },
        btn(t('edit'), 'ghost sm', () => openTemplateEditor(tp.id), 'edit'),
        btn(t('duplicate'), 'ghost sm', async () => {
          const c = JSON.parse(JSON.stringify(tp));
          c.id = 'tpl-' + uid(); c.builtin = undefined; c.order = Math.max(0, ...S.templates.map((x) => x.order || 0)) + 1;
          c.name = L(tp.name) + ' ' + t('copy_suffix');
          c.faces = (c.faces || []).map((f) => Object.assign({}, f, { id: 'fc' + uid() }));
          await saveTemplate(c); toast(t('saved')); rerender();
        }, 'copy'),
        btn(t('add_entry'), 'ghost sm', () => openEntryEditor({ tpl: tp.id }), 'plus')));
  })));
  const missing = defaultTemplates().filter((d) => !idx.tpl[d.id]);
  if (missing.length) root.append(h('div', { class: 'actions' }, btn(t('restore_builtin') + ' (' + missing.length + ')', 'ghost', async () => { for (const m of missing) await saveTemplate(m); toast(t('saved')); rerender(); }, 'plus')));
  return root;
}

/* ---------------- Settings ---------------- */
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; if (location.hash.startsWith('#/settings')) rerender(); });
function pageSettings() {
  const root = h('div', { class: 'page narrow' });
  root.append(pageHead(t('nav_settings')));
  const sec = (title, ...kids) => h('section', { class: 'set' }, h('h2', null, title), ...kids);
  const row = (label, ctl, hint) => h('div', { class: 'set-row' }, h('div', { class: 'set-l' }, h('span', null, label), hint ? h('span', { class: 'fld-h' }, hint) : null), h('div', { class: 'set-c' }, ctl));

  root.append(sec(t('set_look'),
    row(t('language'), segmented([{ v: 'ar', l: 'العربية' }, { v: 'en', l: 'English' }], LANG, (v) => setLang(v), t('language'))),
    row(t('theme'), segmented([{ v: 'auto', l: t('theme_auto') }, { v: 'light', l: t('theme_light') }, { v: 'dark', l: t('theme_dark') }], S.meta.theme || 'auto', (v) => setTheme(v), t('theme'))),
    row(t('voice'), segmented([{ v: 'en-US', l: 'US' }, { v: 'en-GB', l: 'UK' }], S.meta.voice || 'en-US', async (v) => { await setMeta('voice', v); rerender(); speak('Hello'); }, t('voice')), t('voice_h'))));

  root.append(sec(t('set_review'),
    row(t('new_per_session'), h('input', { type: 'number', min: '0', max: '200', class: 'in-num', value: String(newLimit()), 'aria-label': t('new_per_session'),
      onchange: async (e) => { const v = Math.max(0, Math.min(200, parseInt(e.target.value, 10) || 0)); e.target.value = String(v); await setMeta('newPerSession', v); } }), t('new_per_session_h'))));

  const storageLine = h('p', { class: 'muted', id: 'storage-line' }, '...');
  root.append(sec(t('set_data'),
    h('p', { class: 'set-p' }, t('data_local')),
    storageLine,
    h('p', { class: 'muted' }, S.meta.lastExport ? t('last_backup', { d: fmtDate(S.meta.lastExport, { day: 'numeric', month: 'long', year: 'numeric' }), r: relDay(S.meta.lastExport) }) : t('never_backed_up')),
    h('div', { class: 'actions' },
      btn(t('export'), 'primary', doExport, 'download'),
      canShareFile() ? btn(t('share_backup'), 'ghost', doShare, 'share') : null,
      h('label', { class: 'btn ghost file-btn' }, icon('upload', 18), t('import'),
        h('input', { type: 'file', accept: '.json,application/json', class: 'sr-only', onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) doImport(f); } })))));
  (async () => {
    try {
      const persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false;
      const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
      const mb = est && est.usage != null ? (est.usage / 1048576).toFixed(1) : null;
      const line = $('#storage-line');
      if (!line) return;
      line.textContent = (DB.mem ? t('storage_mem') : (persisted ? t('storage_protected') : t('storage_normal'))) + (mb ? ' - ' + mb + ' MB' : '');
      if (!persisted && !DB.mem && navigator.storage && navigator.storage.persist) {
        line.after(h('div', { class: 'actions' }, btn(t('protect_storage'), 'ghost sm', async () => { const ok = await navigator.storage.persist(); toast(ok ? t('protected_ok') : t('protected_no')); rerender(); }, 'shield')));
      }
    } catch (e) { /* ignore */ }
  })();

  const isStandalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!isStandalone) {
    root.append(sec(t('set_install'),
      h('p', { class: 'set-p' }, t('install_b')),
      installPrompt ? h('div', { class: 'actions' }, btn(t('install'), 'primary', async () => { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; rerender(); }, 'download')) : h('p', { class: 'muted' }, t('install_manual'))));
  }

  root.append(sec(t('set_danger'),
    h('div', { class: 'actions' }, btn(t('erase_all'), 'ghost danger-t', async () => {
      const a = await ask({ title: t('erase_q'), body: t('erase_b'), ok: t('continue'), danger: true });
      if (!a) return;
      const b = await ask({ title: t('erase_q2'), body: t('erase_b2'), ok: t('erase_all'), danger: true });
      if (!b) return;
      for (const s of ['entries', 'templates', 'courses', 'log', 'meta']) await DB.clear(s);
      try { localStorage.removeItem('lb_lang'); localStorage.removeItem('lb_theme'); } catch (e) { /* ignore */ }
      location.hash = '#/home'; location.reload();
    }, 'trash'))));
  root.append(h('p', { class: 'muted foot' }, APP_NAME[LANG] + ' v' + APP_VERSION));
  return root;
}
const APP_VERSION = '1.0';
