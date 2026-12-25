// MathLive skonfigurowane dla brudnopisu: bez własnej klawiatury, menu, dźwięków i silnika obliczeń.
import { MathfieldElement } from 'mathlive';

MathfieldElement.fontsDirectory = null; // kroje KaTeX są już w index.css
MathfieldElement.soundsDirectory = null;
MathfieldElement.computeEngine = null;
MathfieldElement.decimalSeparator = ',';
MathfieldElement.restoreFocusWhenDocumentFocused = false;

export type Pole = MathfieldElement;

/** `focus()` w MathLive działa z opóźnieniem 60 ms i gubi szybko wpisane znaki, więc ustawiamy fokus od razu na jego ukrytym polu. */
export function aktywuj(mf: Pole) {
  const cel = mf.shadowRoot?.querySelector<HTMLElement>('[part=keyboard-sink]');
  if (cel) cel.focus({ preventScroll: true });
  else mf.focus();
}

/** Treść, którą pole już pokazuje. Dzięki temu tylko prawdziwa zmiana z zewnątrz (cofnięcie) przestawia pole i kursor. */
export const pokazane = new WeakMap<Pole, string>();

export function nowePole(gdzie: HTMLElement, tex: string, opis: string): Pole {
  const mf = new MathfieldElement();
  mf.mathVirtualKeyboardPolicy = 'manual';
  mf.setAttribute('aria-label', opis);
  gdzie.append(mf);
  // MathLive ustawia w środku `touch-action: none`, więc na telefonie palec na wierszu nie przewijałby kartki. Z zewnątrz tego nie widać,
  // a przeglądarka bierze najostrzejszą wartość po drodze, dlatego trzeba to zmienić w samym polu.
  const styl = document.createElement('style');
  styl.textContent = '.ML__container, .ML__content { touch-action: pan-x pan-y !important; }';
  mf.shadowRoot?.append(styl);
  mf.menuItems = [];
  mf.smartFence = false;
  mf.smartMode = false;
  mf.smartSuperscript = false;
  mf.inlineShortcuts = { '*': '\\cdot', ':': ':', pi: '\\pi', sqrt: '\\sqrt{#?}', '<=': '\\le', '>=': '\\ge' };
  pokaz(mf, tex);
  return mf;
}

export function pokaz(mf: Pole, tex: string) {
  if (pokazane.get(mf) === tex) return;
  pokazane.set(mf, tex);
  mf.setValue(tex, { silenceNotifications: true });
  mf.position = mf.lastOffset;
}

interface Prostokat { left: number; right: number; top: number; bottom: number }
const odleglosc = (x: number, y: number, r: Prostokat) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
const zawiera = (a: Prostokat, b: Prostokat) => a.left <= b.left + 0.5 && a.right >= b.right - 0.5 && a.top <= b.top + 0.5 && a.bottom >= b.bottom - 0.5;

/**
 * Ustawia kursor tam, gdzie uczeń dotknął. MathLive liczy odległość do środka znaku i między znakami potrafi skoczyć na początek
 * wiersza, więc sami szukamy najbliższego znaku: lewa połowa to kursor przed nim, prawa za nim.
 */
export function kursorWMiejscu(mf: Pole, x: number, y: number) {
  const znaki: { o: number; r: Prostokat; puste: boolean }[] = [];
  for (let o = 1; o <= mf.lastOffset; o++) {
    const i = mf.getElementInfo(o);
    if (i?.bounds && i.bounds.width > 0) znaki.push({ o, r: i.bounds, puste: i.latex?.includes('\\placeholder') ?? false });
  }
  if (znaki.length === 0) { mf.position = mf.lastOffset; return; }
  if (x > Math.max(...znaki.map((z) => z.r.right)) + 2) { mf.position = mf.lastOffset; return; }
  if (x < Math.min(...znaki.map((z) => z.r.left)) - 2) { mf.position = 0; return; }
  // Ułamek i pierwiastek mają w środku inne znaki. Celujemy w te najmniejsze.
  const male = znaki.filter((a) => !znaki.some((b) => b.o < a.o && zawiera(a.r, b.r)));
  const cel = male.reduce((m, z) => (odleglosc(x, y, z.r) < odleglosc(x, y, m.r) ? z : m));
  if (cel.puste) mf.selection = { ranges: [[cel.o - 1, cel.o]] };
  else mf.position = x < (cel.r.left + cel.r.right) / 2 ? cel.o - 1 : cel.o;
}
