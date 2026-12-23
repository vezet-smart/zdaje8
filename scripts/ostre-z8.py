"""Duże grafiki Z8 (B-38): 512 px z oryginałów z paczki „Z8 Evolution 2.0”, w tym samym kadrze co małe.
Uruchomienie: python3 scripts/ostre-z8.py <katalog assets z paczki>  (wymaga pillow, numpy, opencv-python)
Małe grafiki wyznaczają kadr, brzeg sylwetki i pusty ekran twarzy (minę rysuje MinaZ8.tsx). Szczegóły są z oryginału."""
import os, sys
import cv2
import numpy as np

KAT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets', 'z8')
ZR = sys.argv[1]
N = 512
wczytaj = lambda p: cv2.imread(p, cv2.IMREAD_UNCHANGED)

def na_tle(im, tlo=128):
    a = im[..., 3:].astype(np.float32) / 255
    return (im[..., :3] * a + tlo * (1 - a)).astype(np.uint8)

def dopasuj(maly, zrodlo):
    """Skala i przesunięcie: kadr 512 px -> oryginał. Bez obrotu, liczone na częściach w pełni kryjących."""
    h = maly.shape[0]
    wz = cv2.resize(na_tle(maly), (h, h))
    maska = (cv2.erode(maly[..., 3], np.ones((5, 5))) > 235).astype(np.uint8) * 255
    obr = na_tle(zrodlo)
    naj = (9e9,)
    def proba(s, naj):
        m = cv2.resize(obr, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        m = cv2.copyMakeBorder(m, h // 2, h // 2, h // 2, h // 2, cv2.BORDER_CONSTANT, value=(128,) * 3)
        # Najpierw położenie, potem błąd liczony wprost: sam wynik matchTemplate z maską bywa niedokładny.
        w = cv2.matchTemplate(m, wz, cv2.TM_CCORR_NORMED, mask=cv2.merge([maska] * 3))
        _, _, _, (x, y) = cv2.minMaxLoc(np.nan_to_num(w, nan=-1, posinf=-1, neginf=-1))
        v = float(np.abs(m[y:y + h, x:x + h].astype(int) - wz)[maska > 0].mean())
        return min(naj, (v, s, x - h // 2, y - h // 2))
    # Forma ma w oryginale 350–700 px, robot startowy 450 albo 1250.
    for s in np.geomspace(0.15, 0.8, 80): naj = proba(s, naj)
    for krok in (0.008, 0.002): 
        for s in naj[1] * np.linspace(1 - 2 * krok, 1 + 2 * krok, 9): naj = proba(s, naj)
    blad, s, x, y = naj
    k = h / N  # piksel dużego kadru w pikselach małego
    M = np.array([[k / s, 0, (x + 0.5 * k) / s - 0.5], [0, k / s, (y + 0.5 * k) / s - 0.5]], np.float32)
    # Doprecyzowanie poniżej piksela.
    duzy = cv2.resize(na_tle(maly), (N, N), interpolation=cv2.INTER_CUBIC)
    md = cv2.warpAffine(cv2.resize(maska, (N, N), interpolation=cv2.INTER_NEAREST), M, obr.shape[1::-1], flags=cv2.INTER_NEAREST)
    try:
        cc, M = cv2.findTransformECC(cv2.cvtColor(duzy, cv2.COLOR_BGR2GRAY), cv2.cvtColor(obr, cv2.COLOR_BGR2GRAY), M, cv2.MOTION_AFFINE,
                                     (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), md, 5)
    except cv2.error:
        cc = float('nan')
    return M, blad, cc

def zrob(nazwa, zrodlo, forma, mgla=False):
    maly = wczytaj(f'{KAT}/{nazwa}.webp')
    M, blad, cc = dopasuj(maly, zrodlo)
    skala = abs(np.linalg.det(M[:, :2])) ** 0.5
    flagi = (cv2.INTER_AREA if skala > 1 else cv2.INTER_LANCZOS4) | cv2.WARP_INVERSE_MAP
    if skala > 1.5:  # duże zmniejszenie: najpierw rozmycie, żeby nie było ząbków
        zrodlo = cv2.GaussianBlur(zrodlo, (0, 0), skala * 0.45)
        flagi = cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP
    # Kolor bez domieszki tła na brzegu: rozciągamy barwy z pełnego krycia na zewnątrz.
    rgb = cv2.warpAffine(zrodlo[..., :3], M, (N, N), flags=flagi, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    up = cv2.resize(maly, (N, N), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    if mgla:  # ORBIT ma w oryginale białą poświatę o pełnym kryciu, więc brzeg bierzemy z małej grafiki, wygładzony
        syl = up[..., 3].clip(0, 255)
        # Resztki poświaty: prawie białe piksele połączone z tłem (cyfra na piersi nie jest, więc zostaje).
        biale = (rgb.min(2) > 205) & (rgb.max(2) - rgb.min(2) < 34)
        biale[:int(N * 0.55)] = False  # wyżej jasny jest sam pancerz, a poświaty już nie ma
        _, nr = cv2.connectedComponents(((syl < 60) | biale).astype(np.uint8), connectivity=4)
        poswiata = (nr == nr[0, 0]).astype(np.uint8)
        syl = syl * (1 - cv2.dilate(poswiata, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) * (cv2.dilate((biale & (nr == nr[0, 0])).astype(np.uint8), np.ones((5, 5)))))
        t = np.clip((cv2.GaussianBlur(syl, (0, 0), 2.4) / 255 - 0.36) / 0.32, 0, 1)
    else:
        a = cv2.warpAffine(zrodlo[..., 3], M, (N, N), flags=flagi).astype(np.float32) / 255
        blisko = cv2.GaussianBlur(cv2.dilate((up[..., 3] > 100).astype(np.float32), np.ones((5, 5))), (0, 0), 1)
        a = cv2.GaussianBlur(a, (0, 0), 0.8)
        t = np.clip((a - 0.2) / 0.7, 0, 1) * np.clip(blisko * 2, 0, 1)
    alfa = t * t * (3 - 2 * t)
    pewne = cv2.erode((alfa > 0.98).astype(np.uint8), np.ones((3, 3))).astype(np.float32)
    licz = cv2.GaussianBlur(pewne, (0, 0), 2.2)
    tlo = cv2.GaussianBlur(rgb * pewne[..., None], (0, 0), 2.2) / np.maximum(licz, 1e-3)[..., None]
    rgb = np.where(((pewne < 0.5) & (licz > 0.02))[..., None], tlo, rgb)
    if forma:  # stara twarz z oryginału znika, zostaje pusty ekran z małej grafiki
        rozn = np.abs(cv2.GaussianBlur(rgb, (0, 0), 1.2) - cv2.GaussianBlur(up[..., :3], (0, 0), 1.2)).max(2)
        ekran = np.zeros((N, N), np.uint8)
        l, g, sz, w = [v / 100 * N for v in forma]
        x, y, c = l + sz / 2, g + w / 2, 0.84
        cv2.rectangle(ekran, (int(x - sz / 2 * c), int(y - w / 2 * c)), (int(x + sz / 2 * c), int(y + w / 2 * c)), 1, -1)
        ciemne = (up[..., :3].max(2) < 75).astype(np.uint8)
        ciemne = cv2.erode(ciemne, np.ones((7, 7)))
        m = ((rozn > 9) & (ekran * ciemne > 0)).astype(np.uint8)
        m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) * ekran
        m = np.minimum(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.5), 1)[..., None]
        rgb = rgb * (1 - m) + up[..., :3] * m
    wyn = np.dstack([np.clip(rgb, 0, 255), alfa * 255]).round().astype(np.uint8)
    os.makedirs(f'{KAT}/duze', exist_ok=True)
    cv2.imwrite(f'{KAT}/duze/{nazwa}.webp', wyn, [cv2.IMWRITE_WEBP_QUALITY, 86])
    print(f'{nazwa:12} blad {blad:.1f} skala {skala:.2f} (oryginal ok. {skala * N:.0f} px) zgodnosc {cc:.4f}', os.path.getsize(f'{KAT}/duze/{nazwa}.webp') // 1024, 'KB')

if __name__ == '__main__':
    import re
    kod = open(f'{KAT}/../../components/MinaZ8.tsx').read()
    EKRAN = {a: [float(v) for v in b.split(',')] for a, b in re.findall(r"'(\w+-\d)': \[([^\]]+)\]", kod)}
    zrob('spokojny', wczytaj(f'{ZR}/origin.png'), None)
    em = wczytaj(f'{ZR}/emotions-reference.png')
    for nazwa, w, k in (('radosc', 0, 0), ('komplet', 1, 1), ('odpoczynek', 1, 2)):
        zrob(nazwa, em[w * 512:(w + 1) * 512, [slice(0, 512), slice(512, 1024), slice(1024, 1536)][k]], None)
    for s in ('orbit', 'lumi', 'neo'):
        ark = wczytaj(f'{ZR}/{s}-reference.png')
        for n in range(5):
            a, b = round(n * 2172 / 5) - 60, round((n + 1) * 2172 / 5) + 60
            zrob(f'{s}-{n + 1}', ark[:, max(0, a):b], EKRAN[f'{s}-{n + 1}'], mgla=s == 'orbit')
