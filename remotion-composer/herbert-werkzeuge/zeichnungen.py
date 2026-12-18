"""Zeichnet die Szenen-Bilder im Cartoon-Stil des ersten Testvideos (make_v2.py),
aber scharf in voller Groesse 1080x1920.

- szene-fahrer.png     : Blick durch die Frontscheibe, Haende am Lenkrad
- szene-lkw.png        : wie oben, mit LKW auf der Strasse
- szene-bus-hinten.png : Blick nach hinten in den Bus, Kinder und Lehrerin
Herbert wird NICHT eingezeichnet, den setzt die Vorlage selbst ins Bild.
Aufruf:  python3 herbert-werkzeuge/zeichnungen.py
"""
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw

# Die Zeichnungen sind fuer 720x1280 entworfen; SKALA rechnet sie scharf auf 1080x1920 hoch,
# indem jede Koordinate und Linienbreite beim Zeichnen vergroessert wird (keine Pixel-Vergroesserung).
SKALA = 1.5
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'herbert', 'bilder')
os.makedirs(OUT, exist_ok=True)

W, H = 720, 1280
PAD = 30
BW, BH = W + 2 * PAD, H + 2 * PAD
OL = (25, 25, 30, 255)  # Umrissfarbe


def _s(v):
    return v * SKALA


def _pts(xy):
    if isinstance(xy, (list, tuple)) and xy and isinstance(xy[0], (list, tuple)):
        return [(_s(x), _s(y)) for x, y in xy]
    return [_s(v) for v in xy]


class _Zeichner:
    """Wie ImageDraw.Draw, aber alle Masse in 720er-Koordinaten."""

    def __init__(self, im):
        self.d = ImageDraw.Draw(im)

    def _kw(self, kw):
        for k in ('width', 'radius'):
            if k in kw:
                kw[k] = max(1, int(round(kw[k] * SKALA)))
        return kw

    def __getattr__(self, name):
        f = getattr(self.d, name)

        def wrap(xy, *a, **kw):
            return f(_pts(xy), *a, **self._kw(kw))
        return wrap


class Bild:
    """Image.new in 720er-Koordinaten."""

    @staticmethod
    def new(mode, size, color=0):
        return Image.new(mode, (int(round(size[0] * SKALA)), int(round(size[1] * SKALA))), color)


def zeichne(im):
    return _Zeichner(im)




# ---------------- static background (through windshield) ----------------
HORIZON = 560
bg = Bild.new('RGBA', (BW, BH), (150, 205, 240, 255))
d = zeichne(bg)
# clouds
for cx, cy, r in [(200, 300, 40), (250, 290, 50), (300, 305, 38), (560, 250, 34), (600, 240, 44), (640, 255, 32)]:
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 255))
# mountains
mts = [(-40, 220, 170), (150, 300, 230), (330, 240, 260), (520, 330, 190), (700, 260, 220)]
for x, w, h in mts:
    pts = [(x, HORIZON), (x + w / 2, HORIZON - h), (x + w, HORIZON)]
    d.polygon(pts, fill=(160, 170, 185, 255), outline=OL, width=4)
    sx, sy = x + w / 2, HORIZON - h
    cap = [(sx, sy), (sx - w * 0.12, sy + h * 0.25), (sx - w * 0.03, sy + h * 0.2), (sx + w * 0.04, sy + h * 0.27), (sx + w * 0.12, sy + h * 0.25)]
    d.polygon(cap, fill=(245, 248, 252, 255), outline=OL, width=3)
# hills
d.ellipse([-200, HORIZON - 60, 400, HORIZON + 120], fill=(140, 195, 120, 255), outline=OL, width=4)
d.ellipse([350, HORIZON - 50, 1000, HORIZON + 130], fill=(125, 185, 110, 255), outline=OL, width=4)
# ground
d.rectangle([0, HORIZON, BW, BH], fill=(110, 170, 95, 255))
# road (perspective trapezoid)
VX = BW / 2
road = [(VX - 30, HORIZON), (VX + 30, HORIZON), (BW + 250, BH), (-250, BH)]
d.polygon(road, fill=(85, 88, 95, 255), outline=OL, width=4)
# guard rail right
d.line([(VX + 40, HORIZON), (BW + 150, BH - 200)], fill=(230, 230, 230, 255), width=10)
d.line([(VX + 40, HORIZON), (BW + 150, BH - 200)], fill=OL, width=3)
# center double yellow line
d.line([(VX - 4, HORIZON), (VX - 120, BH)], fill=(245, 200, 40, 255), width=8)
d.line([(VX + 4, HORIZON), (VX - 90, BH)], fill=(245, 200, 40, 255), width=8)


def road_dashes(draw, t, speed):
    # white dashes on right lane edge moving toward viewer
    for i in range(8):
        z = ((i / 8.0) + t * speed) % 1.0  # 0 far ... 1 near
        z2 = min(1.0, z + 0.05)
        def pt(zz):
            p = zz ** 2.2
            y = HORIZON + p * (BH - HORIZON)
            x = VX + 30 + p * (BW + 50 - VX)
            return x, y
        (x1, y1), (x2, y2) = pt(z), pt(z2)
        draw.line([(x1, y1), (x2, y2)], fill=(250, 250, 250, 255), width=int(3 + 14 * z ** 2))


# ---------------- interior overlay (windshield cut out) ----------------
inter = Bild.new('RGBA', (BW, BH), (70, 74, 82, 255))
mask = Bild.new('L', (BW, BH), 255)
md = zeichne(mask)
WS = [70, 190, BW - 70, 900]
md.rounded_rectangle(WS, radius=70, fill=0)
inter.putalpha(mask)
idr = zeichne(inter)
idr.rounded_rectangle(WS, radius=70, outline=OL, width=8)
# ceiling light strip and pillars
idr.rectangle([0, 0, BW, 150], fill=(200, 200, 205, 255), outline=OL, width=5)
idr.rounded_rectangle([BW / 2 - 160, 40, BW / 2 + 160, 80], radius=12, fill=(250, 245, 215, 255), outline=OL, width=4)
idr.polygon([(0, 150), (70, 190), (70, 900), (0, 1000)], fill=(55, 58, 64, 255), outline=OL, width=5)
idr.polygon([(BW, 150), (BW - 70, 190), (BW - 70, 900), (BW, 1000)], fill=(55, 58, 64, 255), outline=OL, width=5)
# dashboard
idr.rounded_rectangle([-20, 860, BW + 20, BH + 40], radius=60, fill=(105, 108, 116, 255), outline=OL, width=6)
idr.rounded_rectangle([BW / 2 - 150, 900, BW / 2 + 150, 980], radius=20, fill=(30, 32, 36, 255), outline=OL, width=4)
# wipers
idr.line([(BW / 2 - 200, 880), (BW / 2 - 330, 720)], fill=OL, width=7)
idr.line([(BW / 2 + 120, 880), (BW / 2 - 10, 720)], fill=OL, width=7)
# rear mirror mount
idr.rectangle([BW / 2 - 6, 150, BW / 2 + 6, 200], fill=OL)
idr.rounded_rectangle([BW / 2 - 110, 195, BW / 2 + 110, 250], radius=18, fill=(60, 62, 68, 255), outline=OL, width=5)
idr.rounded_rectangle([BW / 2 - 98, 205, BW / 2 + 98, 240], radius=12, fill=(160, 200, 230, 255))

# ---------------- steering wheel + arms ----------------
wheel = Bild.new('RGBA', (BW, BH), (0, 0, 0, 0))
wd = zeichne(wheel)
cx, cy = BW / 2, 1150
wd.ellipse([cx - 260, cy - 170, cx + 260, cy + 170], outline=OL, width=46)
wd.ellipse([cx - 260, cy - 170, cx + 260, cy + 170], outline=(32, 32, 36, 255), width=34)
wd.arc([cx - 250, cy - 160, cx + 250, cy + 160], 200, 340, fill=(90, 90, 98, 255), width=5)
wd.rounded_rectangle([cx - 80, cy - 50, cx + 80, cy + 40], radius=25, fill=(40, 40, 44, 255), outline=OL, width=5)
for side in (-1, 1):
    hx, hy = cx + side * 215, cy - 95
    # sleeve
    wd.line([(hx + side * 30, hy + 20), (hx + side * 260, BH + 50)], fill=OL, width=120)
    wd.line([(hx + side * 30, hy + 20), (hx + side * 260, BH + 50)], fill=(70, 110, 190, 255), width=108)
    # hand
    wd.ellipse([hx - 48, hy - 40, hx + 48, hy + 45], fill=(240, 195, 160, 255), outline=OL, width=5)
    for k in range(3):
        fx = hx - side * 20 + side * k * 5
        wd.arc([fx - 40, hy - 30 + k * 18, fx + 30, hy + 0 + k * 18], 200, 340, fill=OL, width=3)

# ---------------- rear view (looking back into the bus) ----------------
RVX, RVY = BW / 2, 470
rear_static = Bild.new('RGBA', (BW, BH), (0, 0, 0, 0))
rd = zeichne(rear_static)
BWL, BWR, BWT, BWB = RVX - 120, RVX + 120, 380, 600  # back wall
# ceiling
rd.polygon([(0, 0), (BW, 0), (BWR, BWT), (BWL, BWT)], fill=(205, 205, 212, 255), outline=OL, width=5)
for f0 in (0.0, 0.35):
    rd.line([(RVX - 140 * (1 - f0) - 10, 60 + 300 * f0), (RVX - 15, BWT - 20)], fill=(250, 245, 215, 255), width=int(26 * (1 - f0)) + 4)
    rd.line([(RVX + 140 * (1 - f0) + 10, 60 + 300 * f0), (RVX + 15, BWT - 20)], fill=(250, 245, 215, 255), width=int(26 * (1 - f0)) + 4)
# floor
rd.polygon([(0, BH), (BW, BH), (BWR, BWB), (BWL, BWB)], fill=(120, 112, 105, 255), outline=OL, width=5)
rd.polygon([(RVX - 170, BH), (RVX + 170, BH), (RVX + 35, BWB), (RVX - 35, BWB)], fill=(150, 140, 128, 255), outline=OL, width=4)
# side walls, with window holes
for side in (-1, 1):
    x0 = 0 if side < 0 else BW
    xb = BWL if side < 0 else BWR
    rd.polygon([(x0, 0), (xb, BWT), (xb, BWB), (x0, BH)], fill=(215, 215, 222, 255), outline=OL, width=5)
    # window band: from (x0, 260)->(xb, 420) top, (x0, 760)->(xb, 520) bottom, split in panes
    for j in range(4):
        fa, fb = j / 4 + 0.02, (j + 1) / 4 - 0.02
        def P(f, yt, yb_):
            g = f ** 0.8
            return (x0 + (xb - x0) * g, yt + (yb_ - yt) * g)
        q = [P(fa, 230, 425), P(fb, 230, 425), P(fb, 780, 520), P(fa, 780, 520)]
        rd.polygon(q, fill=(0, 0, 0, 0), outline=OL, width=5)
# back wall with rear window
rd.rectangle([BWL, BWT, BWR, BWB], fill=(200, 200, 208, 255), outline=OL, width=5)
rd.rounded_rectangle([BWL + 20, BWT + 25, BWR - 20, BWT + 120], radius=10, fill=(0, 0, 0, 0), outline=OL, width=4)
# punch transparent holes properly
holes = Bild.new('L', (BW, BH), 255)
hdr = zeichne(holes)
for side in (-1, 1):
    x0 = 0 if side < 0 else BW
    xb = BWL if side < 0 else BWR
    for j in range(4):
        fa, fb = j / 4 + 0.02, (j + 1) / 4 - 0.02
        def P(f, yt, yb_):
            g = f ** 0.8
            return (x0 + (xb - x0) * g, yt + (yb_ - yt) * g)
        hdr.polygon([P(fa, 236, 428), P(fb, 236, 428), P(fb, 774, 518), P(fa, 774, 518)], fill=0)
hdr.rounded_rectangle([BWL + 24, BWT + 29, BWR - 24, BWT + 116], radius=8, fill=0)
al = rear_static.getchannel('A')
rear_static.putalpha(Image.fromarray(np.minimum(np.array(al), np.array(holes))))
rd = zeichne(rear_static)

# seats + kids (far to near)
HAIR = [(60, 40, 30), (230, 190, 90), (20, 20, 25), (150, 70, 30), (90, 50, 40)]
SKIN = [(240, 200, 165), (200, 150, 110), (120, 80, 55), (250, 215, 180)]
SHIRT = [(160, 110, 220), (90, 200, 170), (240, 130, 60), (90, 150, 240), (230, 90, 130)]
rnd = random.Random(7)
kids_heads = []
for j in range(7, -1, -1):
    f = j / 8
    sc = 1 - 0.82 * f
    yb = BH - 40 + (BWB - (BH - 40)) * f
    for side in (-1, 1):
        xc = RVX + side * (300 - 210 * f)
        w, h = 250 * sc, 300 * sc
        has_kid = rnd.random() < 0.7
        if has_kid:
            hr = 52 * sc
            hx, hy = xc + side * 10 * sc, yb - h - hr * 0.6
            kids_heads.append((hx, hy, hr))
            rd.rounded_rectangle([hx - hr * 1.2, hy + hr * 0.6, hx + hr * 1.2, hy + hr * 2.4], radius=int(hr * 0.5), fill=rnd.choice(SHIRT) + (255,), outline=OL, width=max(2, int(4 * sc)))
            rd.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=rnd.choice(SKIN) + (255,), outline=OL, width=max(2, int(4 * sc)))
            hc = rnd.choice(HAIR) + (255,)
            rd.chord([hx - hr * 1.05, hy - hr * 1.1, hx + hr * 1.05, hy + hr * 0.6], 180, 360, fill=hc, outline=OL, width=max(2, int(3 * sc)))
            for ex_ in (-0.35, 0.35):
                rd.ellipse([hx + ex_ * hr - hr * 0.12, hy + hr * 0.05, hx + ex_ * hr + hr * 0.12, hy + hr * 0.35], fill=OL)
            rd.ellipse([hx - hr * 0.15, hy + hr * 0.45, hx + hr * 0.15, hy + hr * 0.75], fill=(120, 30, 30, 255))
        rd.rounded_rectangle([xc - w / 2, yb - h, xc + w / 2, yb], radius=int(30 * sc), fill=(60, 90, 170, 255), outline=OL, width=max(2, int(5 * sc)))
        rd.rounded_rectangle([xc - w / 2 + 10 * sc, yb - h + 10 * sc, xc + w / 2 - 10 * sc, yb - h + 45 * sc], radius=int(14 * sc), fill=(80, 115, 200, 255))
        # yellow pole on aisle side
        px = xc - side * (w / 2 + 6 * sc)
        if j not in (1, 4):
            continue
        rd.line([(px, yb), (px, 0 + 300 * f)], fill=OL, width=max(3, int(16 * sc)))
        rd.line([(px, yb), (px, 0 + 300 * f)], fill=(245, 200, 40, 255), width=max(2, int(10 * sc)))


def make_girl(mouth_open):
    im = Bild.new('RGBA', (360, 700), (0, 0, 0, 0))
    d2 = zeichne(im)
    # legs + shoes
    for lx in (150, 210):
        d2.rounded_rectangle([lx - 24, 450, lx + 24, 650], radius=14, fill=(45, 55, 95, 255), outline=OL, width=5)
        d2.ellipse([lx - 34, 630, lx + 34, 680], fill=(245, 245, 245, 255), outline=OL, width=5)
    # body
    d2.rounded_rectangle([100, 230, 260, 470], radius=40, fill=(232, 105, 120, 255), outline=OL, width=6)
    d2.rectangle([165, 300, 195, 468], fill=(250, 205, 50, 255), outline=OL, width=4)
    # arms: right raised (fear), left down
    d2.line([(250, 260), (320, 170), (330, 90)], fill=OL, width=44)
    d2.line([(250, 260), (320, 170), (330, 90)], fill=(232, 105, 120, 255), width=32)
    d2.ellipse([305, 50, 360, 110], fill=(245, 205, 170, 255), outline=OL, width=5)
    d2.line([(110, 260), (80, 420)], fill=OL, width=44)
    d2.line([(110, 260), (80, 420)], fill=(232, 105, 120, 255), width=32)
    d2.ellipse([55, 405, 105, 455], fill=(245, 205, 170, 255), outline=OL, width=5)
    # head
    d2.rounded_rectangle([160, 200, 200, 240], radius=8, fill=(245, 205, 170, 255), outline=OL, width=4)
    d2.chord([95, 40, 265, 250], 160, 380, fill=(120, 70, 40, 255), outline=OL, width=5)
    d2.ellipse([115, 70, 245, 225], fill=(245, 205, 170, 255), outline=OL, width=5)
    d2.chord([108, 45, 252, 170], 180, 360, fill=(120, 70, 40, 255), outline=OL, width=5)
    for ex_ in (155, 205):
        d2.ellipse([ex_ - 17, 125, ex_ + 17, 160], fill=(255, 255, 255, 255), outline=OL, width=4)
        d2.ellipse([ex_ - 6, 136, ex_ + 6, 150], fill=OL)
        d2.line([(ex_ - 18, 112), (ex_ + 14, 118 if ex_ < 180 else 106)], fill=OL, width=5)
    if mouth_open:
        d2.ellipse([165, 175, 195, 212], fill=(120, 25, 35, 255), outline=OL, width=4)
    else:
        d2.arc([163, 185, 197, 205], 200, 340, fill=OL, width=4)
    return im


girl_open, girl_closed = make_girl(True), make_girl(False)

truck_img = Bild.new('RGBA', (200, 200), (0, 0, 0, 0))
td = zeichne(truck_img)
td.rounded_rectangle([10, 30, 190, 180], radius=14, fill=(230, 120, 40, 255), outline=OL, width=6)
td.rectangle([30, 50, 170, 110], fill=(170, 210, 235, 255), outline=OL, width=5)
td.ellipse([25, 150, 75, 200], fill=OL); td.ellipse([125, 150, 175, 200], fill=OL)
td.ellipse([20, 120, 50, 145], fill=(255, 240, 150, 255), outline=OL, width=3)


# ---------------- Szenen zusammensetzen und speichern ----------------
def _zuschnitt(im):
    """Rand (PAD) abschneiden: ergibt genau 1080x1920."""
    p = int(round(PAD * SKALA))
    return im.crop((p, p, p + int(W * SKALA), p + int(H * SKALA))).convert('RGB')


def vorne(t=1.0, lkw=None):
    base = bg.copy()
    road_dashes(zeichne(base), t, 1.0)
    if lkw is not None:
        k = lkw
        s_ = 0.15 + 1.6 * k ** 2
        tw = truck_img.resize((int(truck_img.width * s_), int(truck_img.height * s_)), Image.BICUBIC)
        x = _s(VX - 60 * k ** 2 - 20 * k) - tw.width / 2
        y = _s(HORIZON + 260 * k ** 2) - tw.height * 0.75
        base.alpha_composite(tw, (int(x), int(y)))
    base.alpha_composite(inter)
    base.alpha_composite(wheel)
    return _zuschnitt(base)


def hinten(t=1.0):
    base = Bild.new('RGBA', (BW, BH), (150, 205, 240, 255))
    d3 = zeichne(base)
    d3.rectangle([0, 470, BW, BH], fill=(115, 175, 100, 255))
    for j in range(10):
        u = ((j / 10) + t * 0.9) % 1.0
        for side in (-1, 1):
            x = RVX + side * (RVX + 80) * (1 - u) ** 1.4
            y = 470 - 140 * (1 - u)
            r = 18 + 110 * (1 - u) ** 2
            d3.ellipse([x - r, y - r, x + r, y + r], fill=(70, 140, 70, 255), outline=OL, width=4)
    base.alpha_composite(rear_static)
    base.alpha_composite(girl_closed, (int(_s(RVX - 180)), int(_s(BH - 700 - 230))))
    return _zuschnitt(base)


if __name__ == '__main__':
    vorne().save(os.path.join(OUT, 'szene-fahrer.png'))
    vorne(lkw=0.7).save(os.path.join(OUT, 'szene-lkw.png'))
    hinten().save(os.path.join(OUT, 'szene-bus-hinten.png'))
    print('Bilder gespeichert in', os.path.abspath(OUT))
