"""Bringt ein Standbild in Bewegung, ohne bezahlte KI: Bildteile werden weich verformt
(verschoben, gedreht, vergroessert). So kommt ein LKW naeher, ein Fuss tritt aufs Pedal,
Kinder wippen, die Landschaft zieht vorbei. Ergebnis: ein MP4-Clip (1080x1920, ohne Ton),
den die Herbert-Vorlage als Szene abspielt (Szene.video).

Aufruf:
  python3 herbert-werkzeuge/verformen.py plan.json
Braucht: numpy, pillow, opencv-python-headless, ffmpeg.

Aufbau von plan.json:
{
  "bilder_ordner": "...", "clips_ordner": "...", "fps": 30,
  "clips": [
    {"name": "clip-01.mp4", "bild": "bild-01.png", "dauer": 5,
     "entfernen": [{"ellipse": [x, y, rx, ry]}, {"linie": [x1, y1, x2, y2, dicke]}],
     "bewegungen": [
        {"art": "zoom", "mitte": [x, y], "von": 1.0, "bis": 1.2, "bereich": {...}},
        {"art": "drehen", "mitte": [x, y], "grad": 3, "takt": 0.5, "bereich": {...}},
        {"art": "wippen", "dx": 0, "dy": 10, "takt": 1.2, "phase": 0.3, "bereich": {...}},
        {"art": "schieben", "punkte": [[sek, dx, dy], ...], "bereich": {...}},
        {"art": "wachsen", "mitte": [x, y], "punkte": [[sek, faktor], ...], "bereich": {...}},
        {"art": "leuchten", "mitte": [x, y], "radius": r, "farbe": [r, g, b], "takt": 2, "staerke": 0.6}
     ]}
  ]
}
Ein "bereich" ist {"ellipse": [x, y, rx, ry], "weich": 0.35} oder
{"vieleck": [[x, y], ...], "weich_px": 30}. Alle Pixelangaben im 1080x1920-Bild.
"""
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

B, H = 1080, 1920
YY, XX = np.mgrid[0:H, 0:B].astype(np.float32)


def glatt(a, b, x):
    k = np.clip((x - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


def gewicht(bereich):
    """Wie stark jeder Pixel mitbewegt wird (0..1), mit weichem Rand.
    "ohne": {bereich} nimmt einen Teil aus, "und": {bereich} schraenkt zusaetzlich ein."""
    if bereich is None:
        return np.ones((H, B), np.float32)
    if 'ellipse' in bereich:
        x, y, rx, ry = bereich['ellipse']
        d = np.sqrt(((XX - x) / rx) ** 2 + ((YY - y) / ry) ** 2)
        w = bereich.get('weich', 0.35)
        g = (1 - glatt(1 - w, 1.0, d)).astype(np.float32)
    elif 'vieleck' in bereich:
        m = np.zeros((H, B), np.uint8)
        cv2.fillPoly(m, [np.array(bereich['vieleck'], np.int32)], 255)
        r = int(bereich.get('weich_px', 30))
        if r > 0:
            m = cv2.erode(m, np.ones((r, r), np.uint8))
            m = cv2.GaussianBlur(m, (0, 0), r / 2)
        g = m.astype(np.float32) / 255
    else:
        raise ValueError(bereich)
    if 'ohne' in bereich:  # Teilbereich, der still bleibt (z. B. Spiegel)
        g = g * (1 - gewicht(bereich['ohne']))
    if 'und' in bereich:
        g = g * gewicht(bereich['und'])
    return g


def kurve(punkte, t):
    """Werte zwischen Zeitpunkten weich ueberblenden: punkte = [[sek, wert...], ...]"""
    if t <= punkte[0][0]:
        return punkte[0][1:]
    for a, b in zip(punkte, punkte[1:]):
        if t <= b[0]:
            k = (t - a[0]) / max(1e-6, b[0] - a[0])
            k = k * k * (3 - 2 * k)
            return [va + (vb - va) * k for va, vb in zip(a[1:], b[1:])]
    return punkte[-1][1:]


def entfernen(img, liste):
    """Gemalte Dinge (z. B. die Banane) weg-retuschieren, damit Herbert animiert darueber kann."""
    m = np.zeros((H, B), np.uint8)
    for e in liste:
        if 'ellipse' in e:
            x, y, rx, ry = e['ellipse']
            cv2.ellipse(m, (int(x), int(y)), (int(rx), int(ry)), 0, 0, 360, 255, -1)
        if 'linie' in e:
            x1, y1, x2, y2, d = e['linie']
            cv2.line(m, (int(x1), int(y1)), (int(x2), int(y2)), 255, int(d))
    if not m.any():
        return img
    # etwas groesser, damit auch die dicken schwarzen Umrisse mit verschwinden
    m = cv2.dilate(m, np.ones((15, 15), np.uint8))
    return cv2.inpaint(img, m, 15, cv2.INPAINT_TELEA)


def clip_rendern(plan, c):
    fps = plan.get('fps', 30)
    src = Image.open(os.path.join(plan['bilder_ordner'], c['bild'])).convert('RGB').resize((B, H), Image.LANCZOS)
    img = entfernen(cv2.cvtColor(np.array(src), cv2.COLOR_RGB2BGR), c.get('entfernen', []))
    bew = c.get('bewegungen', [])
    gew = [gewicht(b.get('bereich')) for b in bew]
    n = int(round(c['dauer'] * fps))
    out = os.path.join(plan['clips_ordner'], c['name'])
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
                           '-s', f'{B}x{H}', '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium',
                           '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / fps
        X, Y = XX.copy(), YY.copy()
        licht = []
        for b, w in zip(bew, gew):
            art = b['art']
            if art in ('zoom', 'wachsen'):
                cx, cy = b['mitte']
                if art == 'zoom':
                    k = min(1.0, t / c['dauer'])
                    s = b['von'] + (b['bis'] - b['von']) * k
                else:
                    s = kurve(b['punkte'], t)[0]
                X += w * ((cx + (X - cx) / s) - X)
                Y += w * ((cy + (Y - cy) / s) - Y)
            elif art == 'drehen':
                cx, cy = b['mitte']
                a = math.radians(b['grad'] * math.sin(2 * math.pi * b.get('takt', 0.5) * t + b.get('phase', 0) * 2 * math.pi))
                a = -a * w
                dx, dy = X - cx, Y - cy
                ca, sa = np.cos(a), np.sin(a)
                X, Y = cx + dx * ca - dy * sa, cy + dx * sa + dy * ca
            elif art == 'wippen':
                p = math.sin(2 * math.pi * (b.get('takt', 1) * t + b.get('phase', 0)))
                X -= w * b.get('dx', 0) * p
                Y -= w * b.get('dy', 0) * p
            elif art == 'schieben':
                dx, dy = kurve(b['punkte'], t)
                X -= w * dx
                Y -= w * dy
            elif art == 'leuchten':
                licht.append(b)
        frame = cv2.remap(img, X, Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        for b in licht:
            cx, cy = b['mitte']
            st = b.get('staerke', 0.6) * (0.5 + 0.5 * math.sin(2 * math.pi * b.get('takt', 2) * t))
            r = b['radius']
            x0, x1 = max(0, int(cx - 2 * r)), min(B, int(cx + 2 * r))
            y0, y1 = max(0, int(cy - 2 * r)), min(H, int(cy + 2 * r))
            d = np.sqrt((XX[y0:y1, x0:x1] - cx) ** 2 + (YY[y0:y1, x0:x1] - cy) ** 2) / r
            g = (np.exp(-d * d) * st)[..., None]
            farbe = np.array(b.get('farbe', [255, 240, 180])[::-1], np.float32)
            reg = frame[y0:y1, x0:x1].astype(np.float32)
            frame[y0:y1, x0:x1] = np.clip(reg + (farbe - reg) * g, 0, 255).astype(np.uint8)
        ff.stdin.write(frame.tobytes())
    ff.stdin.close()
    ff.wait()
    print('fertig:', out)


if __name__ == '__main__':
    plan = json.load(open(sys.argv[1]))
    os.makedirs(plan['clips_ordner'], exist_ok=True)
    nur = sys.argv[2:]  # optional: nur bestimmte Clips
    for c in plan['clips']:
        if not nur or c['name'] in nur:
            clip_rendern(plan, c)
