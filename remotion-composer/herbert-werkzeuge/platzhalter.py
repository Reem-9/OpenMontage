"""Erzeugt einfache Platzhalter-Bilder (1080x1920) im Cartoon-Stil.

Spaeter ersetzt du diese Bilder einfach durch KI-Bilder mit demselben
Dateinamen (oder traegst neue Namen in src/geschichte.ts ein).
Aufruf:  python3 werkzeuge/platzhalter.py
"""
import math
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
OL = (25, 25, 30)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'herbert', 'bilder')
os.makedirs(OUT, exist_ok=True)


def font(size):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'C:/Windows/Fonts/arialbd.ttf',
              '/System/Library/Fonts/Supplemental/Arial Bold.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def label(img, text):
    d = ImageDraw.Draw(img)
    f = font(30)
    tw = d.textlength(text, font=f)
    d.rounded_rectangle([W - tw - 60, H - 90, W - 20, H - 40], 14, fill=(0, 0, 0))
    d.text((W - tw - 40, H - 83), text, font=f, fill=(255, 220, 60))


def landscape(d, horizon, truck=False):
    d.rectangle([0, 0, W, horizon], fill=(150, 205, 240))
    for cx, cy, r in [(250, 520, 60), (320, 500, 75), (390, 525, 55), (780, 430, 50), (840, 415, 65), (900, 435, 48)]:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255))
    for x, w, h in [(-60, 330, 260), (220, 440, 340), (520, 380, 300), (800, 420, 280)]:
        d.polygon([(x, horizon), (x + w / 2, horizon - h), (x + w, horizon)], fill=(160, 170, 185), outline=OL, width=5)
        sx, sy = x + w / 2, horizon - h
        d.polygon([(sx, sy), (sx - w * .12, sy + h * .25), (sx, sy + h * .2), (sx + w * .12, sy + h * .25)],
                  fill=(245, 248, 252), outline=OL, width=4)
    d.ellipse([-300, horizon - 90, 600, horizon + 180], fill=(140, 195, 120), outline=OL, width=5)
    d.ellipse([500, horizon - 70, 1450, horizon + 190], fill=(125, 185, 110), outline=OL, width=5)
    d.rectangle([0, horizon, W, H], fill=(110, 170, 95))
    vx = W / 2
    d.polygon([(vx - 40, horizon), (vx + 40, horizon), (W + 400, H), (-400, H)], fill=(85, 88, 95), outline=OL, width=5)
    d.line([(vx - 5, horizon), (vx - 180, H)], fill=(245, 200, 40), width=12)
    d.line([(vx + 5, horizon), (vx - 130, H)], fill=(245, 200, 40), width=12)
    for i in range(7):
        z1, z2 = (i / 7) ** 2.2, (i / 7 + .06) ** 2.2
        y1, y2 = horizon + z1 * (H - horizon), horizon + z2 * (H - horizon)
        x1, x2 = vx + 40 + z1 * (W + 100 - vx), vx + 40 + z2 * (W + 100 - vx)
        d.line([(x1, y1), (x2, y2)], fill=(250, 250, 250), width=int(4 + 18 * z1))
    if truck:
        tx, ty = vx + 30, horizon + 120
        d.rectangle([tx - 150, ty - 260, tx + 150, ty], fill=(220, 60, 50), outline=OL, width=6)
        d.rectangle([tx - 110, ty - 220, tx + 110, ty - 120], fill=(180, 220, 240), outline=OL, width=5)
        d.rectangle([tx - 165, ty - 10, tx + 165, ty + 30], fill=(60, 60, 65), outline=OL, width=5)
        for wx in (-110, 110):
            d.ellipse([tx + wx - 40, ty, tx + wx + 40, ty + 70], fill=(30, 30, 35))
        d.ellipse([tx - 135, ty - 80, tx - 95, ty - 40], fill=(255, 240, 150), outline=OL, width=4)
        d.ellipse([tx + 95, ty - 80, tx + 135, ty - 40], fill=(255, 240, 150), outline=OL, width=4)


def windshield_view(truck=False):
    img = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(img)
    landscape(d, 900, truck)
    # Innenraum mit Ausschnitt fuer die Scheibe
    inter = Image.new('RGBA', (W, H), (70, 74, 82, 255))
    mask = Image.new('L', (W, H), 255)
    ws = [90, 300, W - 90, 1250]
    ImageDraw.Draw(mask).rounded_rectangle(ws, radius=90, fill=0)
    inter.putalpha(mask)
    di = ImageDraw.Draw(inter)
    di.rounded_rectangle(ws, radius=90, outline=OL, width=10)
    di.rectangle([0, 0, W, 230], fill=(200, 200, 205), outline=OL, width=6)
    di.rounded_rectangle([W / 2 - 200, 60, W / 2 + 200, 115], 16, fill=(250, 245, 215), outline=OL, width=5)
    # Rueckspiegel (hier haengt Herbert)
    di.line([(W / 2, 230), (W / 2, 330)], fill=OL, width=10)
    di.rounded_rectangle([W / 2 - 170, 310, W / 2 + 170, 390], 26, fill=(90, 95, 105), outline=OL, width=6)
    di.rounded_rectangle([W / 2 - 150, 325, W / 2 + 150, 375], 18, fill=(175, 205, 225))
    # Armaturenbrett
    di.polygon([(0, 1250), (W, 1250), (W, H), (0, H)], fill=(60, 63, 70))
    di.line([(0, 1250), (W, 1250)], fill=OL, width=10)
    di.rounded_rectangle([W / 2 - 200, 1300, W / 2 + 200, 1400], 20, fill=(35, 37, 42), outline=OL, width=5)
    img.paste(inter, (0, 0), inter)
    # Lenkrad und Haende
    cx, cy = W / 2, 1820
    d.ellipse([cx - 460, cy - 380, cx + 460, cy + 380], outline=OL, width=74)
    d.ellipse([cx - 455, cy - 375, cx + 455, cy + 375], outline=(45, 47, 52), width=56)
    d.rounded_rectangle([cx - 130, cy - 150, cx + 130, cy - 20], 40, fill=(45, 47, 52), outline=OL, width=6)
    for hx in (cx - 390, cx + 390):
        d.polygon([(hx - 70, cy - 230), (hx + 70, cy - 230), (hx + (200 if hx > cx else -200), H), (hx + (60 if hx > cx else -60), H)],
                  fill=(40, 70, 160), outline=OL, width=6)
        d.ellipse([hx - 85, cy - 330, hx + 85, cy - 200], fill=(240, 190, 150), outline=OL, width=6)
    return img


def bus_rear():
    img = Image.new('RGB', (W, H), (205, 205, 212))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 260], fill=(225, 225, 230), outline=OL, width=6)
    for i in range(3):
        y = 120 + i * 40
        d.rounded_rectangle([W / 2 - 230 + i * 40, y, W / 2 + 230 - i * 40, y + 22], 10, fill=(250, 245, 215), outline=OL, width=3)
    # Rueckfenster
    d.rounded_rectangle([W / 2 - 260, 420, W / 2 + 260, 720], 30, fill=(150, 205, 240), outline=OL, width=8)
    d.ellipse([W / 2 - 300, 620, W / 2 + 40, 800], fill=(125, 185, 110))
    d.ellipse([W / 2 - 40, 630, W / 2 + 300, 800], fill=(140, 195, 120))
    d.rounded_rectangle([W / 2 - 260, 420, W / 2 + 260, 720], 30, outline=OL, width=8)
    # Seitenfenster
    for side in (-1, 1):
        for i in range(4):
            s = 1 + i * 0.55
            x0 = W / 2 + side * (300 + i * 95 * s * .6)
            d.polygon([(x0, 360 - i * 40), (x0 + side * 90 * s, 330 - i * 70), (x0 + side * 90 * s, 760 + i * 90), (x0, 740 + i * 40)],
                      fill=(150, 205, 240), outline=OL, width=5)
    # Gang
    d.polygon([(W / 2 - 90, 900), (W / 2 + 90, 900), (W / 2 + 330, H), (W / 2 - 330, H)], fill=(150, 150, 158), outline=OL, width=6)
    # Sitzreihen
    for i in range(6):
        k = i / 5
        y = 860 + k ** 1.5 * 900
        sw, sh = 150 + k * 260, 110 + k * 200
        for side in (-1, 1):
            x = W / 2 + side * (130 + k * 300) - (sw if side < 0 else 0)
            d.rounded_rectangle([x, y, x + sw, y + sh], int(20 + 30 * k), fill=(50, 95, 200), outline=OL, width=5)
            if i in (1, 3, 4):
                hx = x + sw / 2
                r = 28 + k * 45
                d.ellipse([hx - r, y - r * 1.4, hx + r, y + r * .6], fill=(200, 150, 110), outline=OL, width=4)
                d.chord([hx - r, y - r * 1.4, hx + r, y + r * .6], 180, 360, fill=(60, 40, 30), outline=OL, width=4)
    # Haltestangen
    for x in (W / 2 - 200, W / 2 + 200):
        d.line([(x, 260), (x, H)], fill=(245, 200, 40), width=18)
        d.line([(x - 9, 260), (x - 9, H)], fill=OL, width=3)
    return img


windshield_view().save(os.path.join(OUT, 'szene-fahrer.png'))
windshield_view(truck=True).save(os.path.join(OUT, 'szene-lkw.png'))
bus_rear().save(os.path.join(OUT, 'szene-bus-hinten.png'))
for n in ['szene-fahrer', 'szene-lkw', 'szene-bus-hinten']:
    p = os.path.join(OUT, n + '.png')
    im = Image.open(p)
    label(im, 'PLATZHALTER')
    im.save(p)
print('Platzhalter-Bilder gespeichert in public/bilder/')
