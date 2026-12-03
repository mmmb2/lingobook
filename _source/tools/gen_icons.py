#!/usr/bin/env python3
"""Generate PWA icons (run once). Needs Pillow."""
from PIL import Image, ImageDraw
import pathlib
out = pathlib.Path(__file__).resolve().parent.parent / 'icons'
out.mkdir(exist_ok=True)
S = 1024
ACCENT = (42, 61, 240); PAGE = (247, 248, 253); RULE = (213, 220, 238)
MARGIN = (240, 169, 172); MARK = (255, 224, 74); INK = (20, 26, 51)

def draw(k=1.0, rounded=True):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if rounded: d.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.22), fill=ACCENT)
    else: d.rectangle((0, 0, S, S), fill=ACCENT)
    c = S / 2
    def P(x, y): return (c + (x - c) * k, c + (y - c) * k)
    def R(x0, y0, x1, y1): a = P(x0, y0); b = P(x1, y1); return (a[0], a[1], b[0], b[1])
    d.rounded_rectangle(R(220, 190, 804, 834), radius=int(56 * k), fill=PAGE)
    for y in (360, 470, 580, 690):
        d.rectangle(R(262, y, 764, y + 6), fill=RULE)
    d.rounded_rectangle(R(392, 318, 748, 380), radius=int(12 * k), fill=MARK)
    d.rectangle(R(326, 190, 334, 834), fill=MARGIN)
    d.rounded_rectangle(R(414, 336, 700, 362), radius=int(13 * k), fill=INK)
    d.rounded_rectangle(R(414, 448, 640, 470), radius=int(11 * k), fill=(20, 26, 51, 150))
    d.rounded_rectangle(R(414, 558, 680, 580), radius=int(11 * k), fill=(20, 26, 51, 150))
    return im

def save(im, name, size):
    im.resize((size, size), Image.LANCZOS).save(out / name)

any_icon = draw(1.0, True)
save(any_icon, 'icon-512.png', 512)
save(any_icon, 'icon-192.png', 192)
save(any_icon, 'favicon-32.png', 32)
save(draw(0.82, False), 'icon-maskable-512.png', 512)
save(draw(0.94, False), 'apple-touch-icon.png', 180)
print(sorted(p.name for p in out.iterdir()))
