"""Kolory energii Z8 (B-34): zamienia żółte światło na grafikach robota na inny kolor.
Uruchomienie po zmianie grafik: python3 scripts/koloruj-z8.py  (wymaga pillow, numpy, opencv-python)
Obudowa jest beżowa, czyli ma podobny odcień, ale małe nasycenie. Dlatego maska patrzy na oba."""
import glob, os
import cv2
import numpy as np
from PIL import Image

KAT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'z8')
# odcień (OpenCV 0-179), mnożnik nasycenia
KOLORY = {'blekit': (100, 0.78), 'zielen': (68, 0.72), 'roz': (163, 0.68)}

def gladko(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

# Małe i duże (B-38), każde do swojego podkatalogu z kolorem.
for p in sorted(glob.glob(os.path.join(KAT, '*.webp')) + glob.glob(os.path.join(KAT, 'duze', '*.webp'))):
    im = np.array(Image.open(p).convert('RGBA'))
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = gladko(s, 82, 118) * gladko(h, 7, 12) * (1 - gladko(h, 36, 44)) * gladko(v, 45, 90)
    for nazwa, (odcien, nas) in KOLORY.items():
        n = np.dstack([np.full_like(h, odcien), np.clip(s * nas, 0, 255), v]).astype(np.uint8)
        nowe = cv2.cvtColor(n, cv2.COLOR_HSV2RGB).astype(np.float32)
        rgb = im[..., :3] * (1 - m[..., None]) + nowe * m[..., None]
        kat = os.path.join(os.path.dirname(p), nazwa)
        os.makedirs(kat, exist_ok=True)
        Image.fromarray(np.dstack([rgb.round().astype(np.uint8), im[..., 3]])).save(os.path.join(kat, os.path.basename(p)), quality=86, method=6)
