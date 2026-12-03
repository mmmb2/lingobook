#!/usr/bin/env python3
"""Assemble index.html from src/ (css + js inlined). Run: python3 build.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent
out = root.parent if root.name == '_source' else root  # in the delivered zip, source lives in _source/
src = root / 'src'
DARK_VARS = """--paper:#0c1020; --sheet:#151b31; --field:#10152a;
  --ink:#e8ebf8; --ink-2:#aab3d6; --ink-3:#8c96bd;
  --accent:#4f62ff; --accent-ink:#a3b0ff; --on-accent:#ffffff; --accent-soft:#1d2652;
  --mark:#ffd83c; --mark-hl:rgba(255,214,60,.34); --mark-text:#141a33;
  --red:#ff7a7f; --red-btn:#d93a40; --red-soft:#3a1a22; --green:#4fd1a0; --green-soft:#12342a;
  --rule:#2a3358; --rule-2:#1c233f; --margin-line:#7d3b4a;
  --shadow:0 1px 0 rgba(0,0,0,.4),0 10px 28px -14px rgba(0,0,0,.7);
  --scrim:rgba(3,5,12,.7);"""
dark_css = ':root[data-theme="dark"]{\n  ' + DARK_VARS + '\n}\n@media (prefers-color-scheme:dark){\n:root[data-theme="auto"]{\n  ' + DARK_VARS + '\n}}\n'
css = (src / 'style.css').read_text(encoding='utf-8').replace('@@DARK@@', dark_css)
order = ['core.js', 'i18n.js', 'ui-base.js', 'ui-editor.js', 'ui-pages.js', 'app.js']
js = '\n'.join((src / f).read_text(encoding='utf-8') for f in order)
js = js.replace('</script', '<\\/script')
tpl = (src / 'index.template.html').read_text(encoding='utf-8')
html = tpl.replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js)
(out / 'index.html').write_text(html, encoding='utf-8')
print('index.html', len(html) // 1024, 'KB')
