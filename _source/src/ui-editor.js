'use strict';
/* ============================================================
   Editors: entry (add / edit / view), source, template
   ============================================================ */

let afterChange = () => {}; // set by app.js — re-renders the current page

/* ---------------- Tag input ---------------- */
function tagInput(tags, onchange) {
  const listId = 'tags-' + uid();
  const wrap = h('div', { class: 'tags-in' });
  const input = h('input', { type: 'text', list: listId, dir: 'auto', placeholder: t('tags_ph'), enterkeyhint: 'done', 'aria-label': t('tags') });
  const dl = h('datalist', { id: listId }, allTags().map((x) => h('option', { value: x })));
  function commit() {
    const raw = input.value.split(/[,،]/).map((x) => x.trim()).filter(Boolean);
    let changed = false;
    raw.forEach((x) => { if (!tags.some((y) => norm(y) === norm(x))) { tags.push(x); changed = true; } });
    input.value = '';
    if (raw.length) draw();
    if (changed) onchange();
  }
  function draw() {
    wrap.replaceChildren(
      ...tags.map((x, i) => h('span', { class: 'chip tag' }, x,
        h('button', { type: 'button', 'aria-label': t('remove'), onclick: () => { tags.splice(i, 1); draw(); onchange(); } }, icon('close', 14)))),
      input, dl);
  }
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === '،') { if (input.value.trim()) { e.preventDefault(); e.stopPropagation(); commit(); } }
    else if (e.key === 'Backspace' && !input.value && tags.length) { tags.pop(); draw(); onchange(); }
  });
  input.addEventListener('change', commit);
  input.addEventListener('blur', commit);
  draw();
  return wrap;
}

/* ---------------- Source editor (create / edit a course, book, series...) ---------------- */
const KINDS = ['course', 'book', 'video', 'show', 'chat', 'other'];
function openSourceEditor(id, onsave) {
  const orig = id ? idx.course[id] : null;
  const w = orig ? JSON.parse(JSON.stringify(orig)) : { id: uid(), name: '', kind: 'course', link: '', note: '', created: now() };
  let saved = false;
  openModal((sheet, api) => {
    const name = h('input', { type: 'text', dir: 'auto', value: w.name, placeholder: t('source_name_ph'), 'data-autofocus': '', oninput: (e) => { w.name = e.target.value; } });
    const link = h('input', { type: 'url', dir: 'ltr', value: w.link || '', placeholder: 'https://youtube.com/playlist?list=...', oninput: (e) => { w.link = e.target.value; } });
    const note = h('textarea', { rows: 3, dir: 'auto', value: w.note || '', oninput: (e) => { w.note = e.target.value; } });
    async function save() {
      w.name = w.name.trim();
      if (!w.name) { toast(t('err_name')); name.focus(); return; }
      w.link = (w.link || '').trim();
      if (w.link && !isHttp(w.link)) { toast(t('err_link')); link.focus(); return; }
      await saveCourse(w);
      saved = true;
      api.close();
      toast(t('saved'));
    }
    sheet.append(
      sheetHead(orig ? t('edit_source') : t('new_source'), api),
      h('div', { class: 'sheet-body form' },
        h('label', { class: 'fld' }, h('span', { class: 'fld-l' }, t('name')), name),
        h('label', { class: 'fld' }, h('span', { class: 'fld-l' }, t('kind')),
          selectEl(KINDS.map((k) => ({ v: k, l: t('kind_' + k) })), w.kind || 'course', (v) => { w.kind = v; })),
        h('label', { class: 'fld' }, h('span', { class: 'fld-l' }, t('main_link')), link, h('span', { class: 'fld-h' }, t('main_link_h'))),
        h('label', { class: 'fld' }, h('span', { class: 'fld-l' }, t('note')), note)),
      h('div', { class: 'sheet-foot' }, h('button', { class: 'btn primary', onclick: save }, t('save'))));
    sheet.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); save(); } });
  }, { onclose: () => { if (onsave) onsave(saved ? w : null); } });
}
function quickNewSource() { return new Promise((res) => openSourceEditor(null, (c) => res(c ? c.id : null))); }

/* ---------------- Entry view ---------------- */
function openEntryView(id) {
  const e = idx.entry[id];
  if (!e) return;
  const tpl = idx.tpl[e.tpl];
  if (!tpl) return;
  openModal((sheet, api) => {
    const body = h('div', { class: 'sheet-body view' });
    tpl.fields.forEach((fd, i) => {
      const v = fieldView(fd, e.f[fd.key], { big: i === 0, mark: i === 0 && fd.type === 'text' });
      if (v) body.append(v);
    });
    const srcs = (e.sources || []).filter((s) => s.course || s.lesson !== '' || s.time || s.link);
    if (srcs.length) {
      body.append(h('div', { class: 'f' },
        h('div', { class: 'f-label' }, t('sources')),
        h('ul', { class: 'src-list' }, srcs.map((s) => {
          const link = sourceLink(s);
          return h('li', null,
            idx.course[s.course] ? h('a', { href: '#/source/' + s.course, onclick: () => api.close() }, sourceLabel(s)) : h('span', null, sourceLabel(s)),
            link ? h('a', { class: 'icon-btn', href: link, target: '_blank', rel: 'noopener noreferrer', 'aria-label': t('open_link') }, icon(s.time ? 'play' : 'link', 18)) : null);
        }))));
    }
    if ((e.tags || []).length) body.append(h('div', { class: 'f' }, h('div', { class: 'f-label' }, t('tags')), h('div', { class: 'chips' }, e.tags.map((x) => h('span', { class: 'chip tag' }, x)))));
    const cards = cardsOfEntry(e);
    if (cards.length) {
      body.append(h('div', { class: 'f' }, h('div', { class: 'f-label' }, t('review_state')),
        h('ul', { class: 'state-list' }, cards.map((c) => {
          const s = cardState(c);
          const txt = s === 'new' ? t('st_new') : (s === 'due' ? t('st_due') : t('st_next', { d: fmtDate(c.st.due) }));
          return h('li', null, h('span', null, L(c.face.name)), h('span', { class: 'st st-' + s }, txt));
        }))));
    }
    sheet.append(
      sheetHead(L(tpl.name), api),
      body,
      h('div', { class: 'sheet-foot spread' },
        h('button', { class: 'btn ghost danger-t', onclick: async () => {
          const ok = await ask({ title: t('delete_entry_q'), body: primaryText(e), ok: t('delete'), danger: true });
          if (ok) { await removeEntry(id); api.close(); toast(t('deleted')); afterChange(); }
        } }, icon('trash', 18), t('delete')),
        h('button', { class: 'btn primary', onclick: () => { api.close(); openEntryEditor({ id }); } }, icon('edit', 18), t('edit'))));
  });
}

/* ---------------- Entry editor (add / edit) ---------------- */
function openEntryEditor(opts = {}) {
  const editing = opts.id ? idx.entry[opts.id] : null;
  if (!S.templates.length) { toast(t('no_templates')); location.hash = '#/templates'; return; }
  const data = editing ? JSON.parse(JSON.stringify(editing)) : { f: {}, tags: [], sources: [] };
  data.f = data.f || {}; data.tags = data.tags || [];
  let tplId = editing ? editing.tpl : (idx.tpl[opts.tpl] ? opts.tpl : (idx.tpl[S.meta.lastTpl] ? S.meta.lastTpl : S.templates[0].id));
  let srcs;
  if (editing) srcs = (data.sources || []).map((s) => ({ course: s.course || '', lesson: s.lesson == null ? '' : s.lesson, time: s.time || '', link: s.link || '' }));
  else {
    const c = opts.course !== undefined ? opts.course : S.meta.lastCourse;
    srcs = c && idx.course[c] ? [{ course: c, lesson: opts.lesson !== undefined ? opts.lesson : (S.meta.lastLesson == null ? '' : S.meta.lastLesson), time: '', link: '' }] : [];
  }
  let dirty = false;
  const markDirty = () => { dirty = true; };

  openModal((sheet, api) => {
    const tplBar = h('div', { class: 'tpl-bar', role: 'tablist' });
    const fieldsBox = h('div', { class: 'ed-fields' });
    const srcBox = h('div', { class: 'ed-src' });
    const tagBox = h('div', null);

    function drawTplBar() {
      if (editing) { tplBar.replaceChildren(h('span', { class: 'chip on' }, L(idx.tpl[tplId].name))); return; }
      tplBar.replaceChildren(...S.templates.map((tp) => h('button', {
        type: 'button', role: 'tab', 'aria-selected': tp.id === tplId ? 'true' : 'false', class: 'chip' + (tp.id === tplId ? ' on' : ''),
        onclick: () => { tplId = tp.id; drawTplBar(); drawFields(); focusFirst(); },
      }, L(tp.name))));
    }

    function focusFirst() { const f = fieldsBox.querySelector('input,textarea'); if (f) f.focus(); }
    function drawFields() {
      const tpl = idx.tpl[tplId];
      fieldsBox.replaceChildren();
      const controls = [];
      tpl.fields.forEach((fd, i) => {
        const k = fd.key;
        let ctl;
        if (fd.type === 'long' || fd.type === 'list') {
          ctl = h('textarea', {
            rows: fd.type === 'list' ? 3 : 3, dir: 'auto', value: data.f[k] || '',
            placeholder: fd.type === 'list' ? t('list_hint') : '',
            oninput: (ev) => { data.f[k] = ev.target.value; markDirty(); grow(ev.target); },
          });
          setTimeout(() => grow(ctl), 0);
        } else if (fd.type === 'image') {
          const prev = h('div', { class: 'img-prev' });
          const drawPrev = () => {
            prev.replaceChildren();
            if (data.f[k]) prev.append(h('img', { src: data.f[k], alt: '' }), h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { data.f[k] = ''; markDirty(); drawPrev(); } }, icon('trash', 16), t('remove')));
          };
          ctl = h('div', null,
            h('input', { type: 'file', accept: 'image/*', 'aria-label': L(fd.label), onchange: async (ev) => {
              const file = ev.target.files && ev.target.files[0];
              if (!file) return;
              try { data.f[k] = await readImage(file); markDirty(); drawPrev(); } catch (er) { toast(t('err_image')); }
            } }), prev);
          drawPrev();
        } else {
          ctl = h('input', {
            type: fd.type === 'link' ? 'url' : 'text', dir: fd.type === 'link' ? 'ltr' : 'auto', value: data.f[k] || '',
            enterkeyhint: i === tpl.fields.length - 1 ? 'done' : 'next', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false',
            oninput: (ev) => { data.f[k] = ev.target.value; markDirty(); },
            onkeydown: (ev) => {
              if (ev.key !== 'Enter' || ev.isComposing) return;
              ev.preventDefault();
              const next = controls[i + 1];
              if (next) next.focus(); else save(!editing);
            },
          });
        }
        controls.push(ctl.matches && ctl.matches('input,textarea') ? ctl : ctl.querySelector('input,textarea') || ctl);
        if (i === 0 && !editing) ctl.setAttribute('data-autofocus', '');
        const hint = fd.hint ? h('span', { class: 'fld-h' }, L(fd.hint)) : null;
        fieldsBox.append(h('label', { class: 'fld' + (i === 0 ? ' req' : '') },
          h('span', { class: 'fld-l' }, h('span', { class: 'lbl' }, L(fd.label)), fd.speak && (fd.type === 'text' || fd.type === 'long' || fd.type === 'list')
            ? h('button', { type: 'button', class: 'icon-btn speak', 'aria-label': t('listen'), onclick: (ev) => { ev.preventDefault(); speak(data.f[k]); } }, icon('speaker', 16)) : null),
          ctl, hint));
      });
    }
    function grow(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, 320) + 'px'; }

    function drawSrcs() {
      srcBox.replaceChildren();
      srcs.forEach((s, i) => {
        const opts2 = [{ v: '', l: t('no_source') }, ...S.courses.slice().sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ v: c.id, l: c.name }))];
        if (s.course && !idx.course[s.course]) opts2.push({ v: s.course, l: t('deleted_source') });
        opts2.push({ v: '__new', l: t('new_source_opt') });
        const sel = selectEl(opts2, s.course, async (v) => {
          if (v === '__new') { const id = await quickNewSource(); s.course = id || ''; drawSrcs(); return; }
          s.course = v; markDirty();
        }, { 'aria-label': t('source') });
        srcBox.append(h('div', { class: 'src-row' },
          h('div', { class: 'src-main' },
            sel,
            h('input', { type: 'text', dir: 'auto', class: 'in-s', value: String(s.lesson), placeholder: t('lesson'), 'aria-label': t('lesson'), oninput: (ev) => { s.lesson = ev.target.value; markDirty(); } }),
            h('input', { type: 'text', dir: 'ltr', class: 'in-s', value: s.time, placeholder: '12:30', inputmode: 'numeric', 'aria-label': t('time'), oninput: (ev) => { s.time = ev.target.value; markDirty(); } }),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('remove'), onclick: () => { srcs.splice(i, 1); markDirty(); drawSrcs(); } }, icon('close', 18))),
          h('input', { type: 'url', dir: 'ltr', class: 'in-link', value: s.link, placeholder: t('lesson_link_ph'), 'aria-label': t('lesson_link'), oninput: (ev) => { s.link = ev.target.value; markDirty(); } })));
      });
      srcBox.append(h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { srcs.push({ course: srcs.length ? srcs[srcs.length - 1].course : '', lesson: '', time: '', link: '' }); drawSrcs(); } }, icon('plus', 16), t('add_source')));
    }

    async function save(another) {
      const tpl = idx.tpl[tplId];
      const first = tpl.fields[0];
      const f = {};
      tpl.fields.forEach((fd) => { const v = String(data.f[fd.key] == null ? '' : data.f[fd.key]); f[fd.key] = fd.type === 'image' ? v : v.trim(); });
      if (!f[first.key]) {
        toast(t('err_required', { f: L(first.label) }));
        const el = fieldsBox.querySelector('input,textarea'); if (el) el.focus();
        return;
      }
      for (const s of srcs) {
        if (s.link && !isHttp(s.link)) { toast(t('err_link')); return; }
        if (s.time && parseTime(s.time) == null) { toast(t('err_time')); return; }
      }
      const cleanSrcs = srcs.map((s) => ({ course: s.course, lesson: String(s.lesson).trim(), time: String(s.time).trim(), link: String(s.link).trim() }))
        .filter((s) => s.course || s.lesson || s.time || s.link);
      let entry = editing;
      // Duplicate check (new entries only)
      if (!editing) {
        const key = norm(f[first.key]);
        const dup = S.entries.find((x) => x.tpl === tplId && norm(x.f[first.key]) === key);
        if (dup) {
          const choice = await ask({
            title: t('dup_title'), body: t('dup_body', { x: f[first.key] }),
            choices: [{ label: t('dup_merge'), value: 'merge', cls: 'primary' }, { label: t('dup_new'), value: 'new', cls: 'ghost' }],
          });
          if (!choice) return;
          if (choice === 'merge') {
            dup.sources = dup.sources || [];
            cleanSrcs.forEach((s) => { if (!dup.sources.some((x) => x.course === s.course && String(x.lesson) === s.lesson && (x.time || '') === s.time)) dup.sources.push(s); });
            dup.tags = dup.tags || [];
            data.tags.forEach((x) => { if (!dup.tags.some((y) => norm(y) === norm(x))) dup.tags.push(x); });
            tpl.fields.forEach((fd) => { if (!hasVal(dup, fd.key) && f[fd.key]) dup.f[fd.key] = f[fd.key]; });
            await saveEntry(dup);
            await afterSave(another, true);
            return;
          }
        }
      }
      if (!entry) entry = { id: uid(), created: now(), srs: {} };
      entry.tpl = tplId; entry.f = f; entry.tags = data.tags.slice(); entry.sources = cleanSrcs;
      await saveEntry(entry);
      await afterSave(another, false);
    }

    async function afterSave(another, merged) {
      const first = srcs.find((s) => s.course) || srcs[0];
      await setMeta('lastTpl', tplId);
      if (first && first.course) { await setMeta('lastCourse', first.course); await setMeta('lastLesson', first.lesson); }
      maybePersist();
      afterChange();
      if (another && !editing) {
        data.f = {}; dirty = false;
        srcs.forEach((s) => { s.time = ''; s.link = ''; });
        drawFields(); drawSrcs();
        toast(merged ? t('merged') : t('saved'));
        focusFirst();
      } else {
        dirty = false;
        api.close();
        toast(merged ? t('merged') : t('saved'));
      }
    }

    drawTplBar(); drawFields(); drawSrcs();
    tagBox.append(tagInput(data.tags, markDirty));

    sheet.append(
      sheetHead(editing ? t('edit_entry') : t('add_entry'), api),
      h('div', { class: 'sheet-body form' },
        tplBar,
        fieldsBox,
        h('div', { class: 'sec-t' }, t('source')), srcBox,
        h('div', { class: 'sec-t' }, t('tags')), tagBox),
      h('div', { class: 'sheet-foot spread' },
        editing
          ? h('button', { class: 'btn ghost danger-t', type: 'button', onclick: async () => {
            const ok = await ask({ title: t('delete_entry_q'), body: primaryText(editing), ok: t('delete'), danger: true });
            if (ok) { dirty = false; await removeEntry(editing.id); api.close(); toast(t('deleted')); afterChange(); }
          } }, icon('trash', 18), t('delete'))
          : h('button', { class: 'btn ghost', type: 'button', onclick: () => save(true) }, t('save_add_another')),
        h('button', { class: 'btn primary', type: 'button', onclick: () => save(false) }, icon('check', 18), t('save'))));

    sheet.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); save(false); } });
  }, {
    cls: 'tall',
    guard: async () => (!dirty ? true : !!(await ask({ title: t('discard_q'), body: t('discard_b'), ok: t('discard'), danger: true }))),
  });
}

/* ---------------- Template editor ---------------- */
const FIELD_TYPES = ['text', 'long', 'list', 'link', 'image'];
function openTemplateEditor(id) {
  const orig = id ? idx.tpl[id] : null;
  const w = {
    id: orig ? orig.id : 'tpl-' + uid(),
    name: orig ? L(orig.name) : '',
    fields: orig
      ? orig.fields.map((f) => ({ key: f.key, type: f.type, speak: !!f.speak, hint: f.hint, label: L(f.label), _orig: f.label }))
      : [{ key: 'f' + uid(), type: 'text', speak: false, label: '' }, { key: 'f' + uid(), type: 'text', speak: false, label: '' }],
    faces: orig
      ? (orig.faces || []).map((c) => ({ id: c.id, kind: c.kind || 'basic', front: (c.front || []).slice(), back: (c.back || []).slice(), cloze: c.cloze || '', name: L(c.name), _orig: c.name }))
      : [],
  };
  if (!orig) { w.fields[0].label = t('tpl_first_default'); }
  openModal((sheet, api) => {
    const body = h('div', { class: 'sheet-body form' });

    function draw() {
      body.replaceChildren();
      body.append(h('label', { class: 'fld' }, h('span', { class: 'fld-l' }, t('tpl_name')),
        h('input', { type: 'text', dir: 'auto', value: w.name, placeholder: t('tpl_name_ph'), 'data-autofocus': '', oninput: (e) => { w.name = e.target.value; } })));

      body.append(h('div', { class: 'sec-t' }, t('tpl_fields')), h('p', { class: 'fld-h' }, t('tpl_fields_h')));
      w.fields.forEach((f, i) => {
        body.append(h('div', { class: 'tf-row' },
          h('div', { class: 'tf-main' },
            h('input', { type: 'text', dir: 'auto', value: f.label, placeholder: t('field_name'), 'aria-label': t('field_name'), oninput: (e) => { f.label = e.target.value; } }),
            selectEl(FIELD_TYPES.map((x) => ({ v: x, l: t('ft_' + x) })), f.type, (v) => { f.type = v; if (v === 'link' || v === 'image') f.speak = false; draw(); }, { 'aria-label': t('field_type') })),
          h('div', { class: 'tf-tools' },
            (f.type === 'text' || f.type === 'long' || f.type === 'list')
              ? h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!f.speak, onchange: (e) => { f.speak = e.target.checked; } }), t('field_speak')) : h('span'),
            h('span', { class: 'tf-btns' },
              h('button', { type: 'button', class: 'icon-btn', disabled: i === 0, 'aria-label': t('move_up'), onclick: () => { [w.fields[i - 1], w.fields[i]] = [w.fields[i], w.fields[i - 1]]; draw(); } }, icon('up', 18)),
              h('button', { type: 'button', class: 'icon-btn', disabled: i === w.fields.length - 1, 'aria-label': t('move_down'), onclick: () => { [w.fields[i + 1], w.fields[i]] = [w.fields[i], w.fields[i + 1]]; draw(); } }, icon('down', 18)),
              h('button', { type: 'button', class: 'icon-btn', disabled: w.fields.length <= 1, 'aria-label': t('remove'), onclick: () => {
                const k = f.key; w.fields.splice(i, 1);
                w.faces.forEach((c) => { c.front = c.front.filter((x) => x !== k); c.back = c.back.filter((x) => x !== k); if (c.cloze === k) c.cloze = ''; });
                draw();
              } }, icon('trash', 18))))));
      });
      body.append(h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { w.fields.push({ key: 'f' + uid(), type: 'text', speak: false, label: '' }); draw(); } }, icon('plus', 16), t('add_field')));

      body.append(h('div', { class: 'sec-t' }, t('tpl_faces')), h('p', { class: 'fld-h' }, t('tpl_faces_h')));
      w.faces.forEach((c, i) => {
        const named = w.fields.filter((f) => f.label.trim());
        const box = (list, k) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: list.includes(k), onchange: (e) => { if (e.target.checked) { if (!list.includes(k)) list.push(k); } else { const j = list.indexOf(k); if (j >= 0) list.splice(j, 1); } } }), (w.fields.find((f) => f.key === k) || {}).label);
        body.append(h('div', { class: 'face-card' },
          h('div', { class: 'face-top' },
            h('input', { type: 'text', dir: 'auto', value: c.name, placeholder: t('face_name'), 'aria-label': t('face_name'), oninput: (e) => { c.name = e.target.value; } }),
            selectEl([{ v: 'basic', l: t('face_basic') }, { v: 'cloze', l: t('face_cloze') }], c.kind, (v) => { c.kind = v; draw(); }, { 'aria-label': t('face_kind') }),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': t('remove'), onclick: () => { w.faces.splice(i, 1); draw(); } }, icon('trash', 18))),
          c.kind === 'cloze'
            ? h('div', { class: 'face-sec' }, h('div', { class: 'fld-l' }, t('face_cloze_field')),
              selectEl([{ v: '', l: '-' }, ...w.fields.filter((f) => f.type === 'text' || f.type === 'long').map((f) => ({ v: f.key, l: f.label || '?' }))], c.cloze, (v) => { c.cloze = v; }))
            : h('div', { class: 'face-sec' }, h('div', { class: 'fld-l' }, t('face_front')), h('div', { class: 'chks' }, named.map((f) => box(c.front, f.key)))),
          h('div', { class: 'face-sec' }, h('div', { class: 'fld-l' }, c.kind === 'cloze' ? t('face_extra') : t('face_back')), h('div', { class: 'chks' }, named.map((f) => box(c.back, f.key))))));
      });
      body.append(h('button', { type: 'button', class: 'btn ghost sm', onclick: () => {
        const f0 = w.fields[0], f1 = w.fields[1];
        w.faces.push({ id: 'fc' + uid(), kind: 'basic', front: f0 ? [f0.key] : [], back: f1 ? [f1.key] : [], cloze: '', name: '' });
        draw();
      } }, icon('plus', 16), t('add_face')));
    }

    async function save() {
      const name = w.name.trim();
      if (!name) { toast(t('err_name')); return; }
      const fields = w.fields.filter((f) => f.label.trim());
      if (!fields.length) { toast(t('err_fields')); return; }
      const keys = new Set(fields.map((f) => f.key));
      let dropped = 0;
      const faces = [];
      for (const c of w.faces) {
        const front = c.front.filter((k) => keys.has(k));
        const back = c.back.filter((k) => keys.has(k));
        const ok = c.kind === 'cloze' ? keys.has(c.cloze) : (front.length && back.length);
        if (!ok) { dropped++; continue; }
        const label = (k) => (fields.find((f) => f.key === k) || {}).label;
        const autoName = c.kind === 'cloze' ? t('face_cloze') : front.map(label).join(' + ') + ' > ' + back.map(label).join(' + ');
        const nm = c.name.trim();
        faces.push({
          id: c.id, kind: c.kind, front: c.kind === 'cloze' ? [] : front, back, cloze: c.kind === 'cloze' ? c.cloze : undefined,
          name: nm ? (c._orig && L(c._orig) === nm ? c._orig : nm) : autoName,
        });
      }
      const tpl = {
        id: w.id, order: orig ? orig.order : (Math.max(0, ...S.templates.map((x) => x.order || 0)) + 1), builtin: orig ? orig.builtin : undefined,
        name: orig && L(orig.name) === name ? orig.name : name,
        fields: fields.map((f) => ({
          key: f.key, type: f.type, speak: !!f.speak, hint: f.hint,
          label: f._orig && L(f._orig) === f.label.trim() ? f._orig : f.label.trim(),
        })),
        faces,
      };
      await saveTemplate(tpl);
      api.close();
      toast(dropped ? t('faces_dropped', { n: dropped }) : t('saved'));
      afterChange();
    }
    draw();
    sheet.append(sheetHead(orig ? t('edit_template') : t('new_template'), api), body,
      h('div', { class: 'sheet-foot spread' },
        orig ? h('button', { class: 'btn ghost danger-t', type: 'button', onclick: async () => {
          const n = S.entries.filter((e) => e.tpl === orig.id).length;
          const ok = await ask({ title: t('delete_tpl_q'), body: n ? t('delete_tpl_b', { n }) : null, ok: t('delete'), danger: true });
          if (ok) { await removeTemplate(orig.id); api.close(); toast(t('deleted')); afterChange(); }
        } }, icon('trash', 18), t('delete')) : h('span'),
        h('button', { class: 'btn primary', type: 'button', onclick: save }, icon('check', 18), t('save'))));
  }, { cls: 'tall' });
}
