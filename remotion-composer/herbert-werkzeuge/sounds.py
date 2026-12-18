"""Erzeugt die eigenen Sounds der Vorlage (komplett selbst berechnet, keine Lizenzfragen).

- herzschlag.wav : ein einzelner Herzschlag (lub-dub), wird pro Schlag abgespielt
- signatur.wav   : Herberts Erkennungs-Melodie fuer die Schlusskarte
- wusch.wav      : Luftzug fuer den Kopfdreh-Uebergang
- plopp.wav      : kurzer Akzent fuer die Titelkarte
- motor.wav      : leises Motorbrummen als Hintergrund (Schleife)
Aufruf:  python3 werkzeuge/sounds.py
"""
import os
import wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'herbert', 'sounds')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def save(name, x):
    x = x / max(1e-9, np.max(np.abs(x))) * 0.9
    data = (x * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def t(sec):
    return np.arange(int(SR * sec)) / SR


def thump(freq, dur, decay):
    x = t(dur)
    f = freq * (1 + 0.6 * np.exp(-x * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * decay)


# Herzschlag: zwei dumpfe Schlaege
hb = np.zeros(int(SR * 0.5))
a = thump(55, 0.25, 22)
b = thump(48, 0.25, 26) * 0.7
hb[:len(a)] += a
o = int(SR * 0.17)
hb[o:o + len(b)] += b
save('herzschlag.wav', hb)

# Signatur: helle Glocken-Melodie (C-E-G-C) + Glitzer
sig = np.zeros(int(SR * 1.8))
for i, fr in enumerate([523.25, 659.25, 783.99, 1046.5]):
    x = t(1.2)
    tone = (np.sin(2 * np.pi * fr * x) + 0.45 * np.sin(2 * np.pi * fr * 2.01 * x)
            + 0.2 * np.sin(2 * np.pi * fr * 3.02 * x)) * np.exp(-x * 4.5)
    s = int(SR * 0.12 * i)
    sig[s:s + len(tone)] += tone * (1.3 if i == 3 else 1)
x = t(1.0)
sp = rng.standard_normal(len(x)) * np.exp(-x * 5)
sp = np.diff(sp, prepend=0) * 0.25 * (np.sin(2 * np.pi * 18 * x) > 0)
s = int(SR * 0.4)
sig[s:s + len(sp)] += sp
save('signatur.wav', sig)

# Wusch: gefiltertes Rauschen mit Lautstaerke-Bogen
x = t(0.45)
n = rng.standard_normal(len(x))
k = 30
n = np.convolve(n, np.ones(k) / k, mode='same')
save('wusch.wav', n * np.sin(np.pi * x / x[-1]) ** 2)

# Plopp
x = t(0.2)
save('plopp.wav', np.sin(2 * np.pi * (300 + 500 * np.exp(-x * 30)) * x) * np.exp(-x * 25))

# Motor (4 s Schleife)
x = t(4.0)
mot = 0.6 * np.sin(2 * np.pi * 42 * x) + 0.3 * np.sin(2 * np.pi * 84 * x) + 0.15 * np.sign(np.sin(2 * np.pi * 126 * x))
mot *= 0.8 + 0.2 * np.sin(2 * np.pi * 1.5 * x)
nz = np.convolve(rng.standard_normal(len(x)), np.ones(60) / 60, mode='same') * 3
save('motor.wav', mot + nz)
print('Sounds gespeichert in public/sounds/')
