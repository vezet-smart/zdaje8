// Rozwiązanie z edytora jako zwykły tekst dla AI (B-62). Zapis w wierszu musi znaczyć dokładnie to, co uczeń widzi:
// ułamek, pierwiastek i potęga dostają nawiasy wszędzie tam, gdzie bez nich zmieniłaby się kolejność działań.
// Niczego nie upraszczamy ani nie liczymy. Nieznane polecenie zostaje w tekście, żeby nic nie zginęło po cichu.
import type { WierszObliczen } from './brudnopis';

const ZNAKI: Record<string, string> = {
  cdot: '·', times: '·', ast: '·', div: '÷', colon: ':', pi: 'π', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', varphi: 'φ', phi: 'φ',
  approx: ' ≈ ', le: ' ≤ ', leq: ' ≤ ', leqslant: ' ≤ ', ge: ' ≥ ', geq: ' ≥ ', geqslant: ' ≥ ', ne: ' ≠ ', neq: ' ≠ ', lt: ' < ', gt: ' > ',
  angle: '∠', triangle: '△', parallel: ' ∥ ', perp: ' ⊥ ', pm: '±', circ: '°', degree: '°', prime: '′', infty: '∞', sim: ' ~ ',
  Rightarrow: ' ⇒ ', rightarrow: ' → ', to: ' → ', implies: ' ⇒ ', ldots: '…', dots: '…', cdots: '…',
  lbrace: '{', rbrace: '}', lbrack: '[', rbrack: ']', lparen: '(', rparen: ')', vert: '|', lvert: '|', rvert: '|', mid: '|',
  exponentialE: 'e', differentialD: 'd', imaginaryI: 'i', quad: ' ', qquad: ' ',
};
const PRZEZROCZYSTE = new Set(['left', 'right', 'bigl', 'bigr', 'displaystyle', 'textstyle', 'limits']);
const W_KLAMRACH = new Set(['text', 'textrm', 'mathrm', 'mathit', 'mathbf', 'operatorname', 'mathop', 'mathord']);

type Rodzaj = 'cyfra' | 'litera' | 'ulamek' | 'pierwiastek' | 'gora' | 'dol' | 'znak' | 'grupa';
interface Kawalek { r: Rodzaj; t: string; /** Ułamek z samych liczb całkowitych: po liczbie tworzy liczbę mieszaną. */ prosty?: boolean }

const tokeny = (tex: string) => tex.replace(/\{,\}/g, ',').match(/\\[a-zA-Z]+|\\[\s\S]|\s+|[\s\S]/g) ?? [];

class Czytnik {
  private i = 0;
  private t: string[];
  constructor(t: string[]) { this.t = t; }
  private spacje() { while (this.t[this.i] !== undefined && !this.t[this.i].trim()) this.i++; }
  /** Zawartość `{…}` albo jeden znak, np. w `\frac34`. */
  private argument(): string {
    this.spacje();
    if (this.t[this.i] === '{') { this.i++; return this.ciag('}'); }
    const k = this.jeden();
    return k ? k.t.trim() : '';
  }
  private jeden(): Kawalek | null {
    const z = this.t[this.i++];
    if (z === undefined) return null;
    if (/^\s+$/.test(z)) return this.jeden();
    if (z === '{') return { r: 'grupa', t: this.ciag('}') };
    if (z === '^') {
      const w = this.argument();
      if (w === '°' || /^′+$/.test(w)) return { r: 'znak', t: w };
      return { r: 'gora', t: w === '2' ? '²' : w === '3' ? '³' : `^(${w || '□'})` };
    }
    if (z === '_') {
      const w = this.argument() || '□';
      return { r: 'dol', t: /^\w+$/.test(w) ? `_${w}` : `_(${w})` };
    }
    if (z === "'") return { r: 'znak', t: '′' };
    if (z === '~') return { r: 'znak', t: ' ' };
    if (/^\d$/.test(z) || z === ',' || z === '.') return { r: 'cyfra', t: z };
    if (/^\p{L}$/u.test(z)) return { r: 'litera', t: z };
    if (z[0] !== '\\') return { r: 'znak', t: /[=<>≈≤≥≠]/.test(z) ? ` ${z} ` : z === '−' ? '-' : z === '*' ? '·' : z };
    const n = z.slice(1);
    if (n === 'frac' || n === 'dfrac' || n === 'tfrac') {
      const a = this.argument() || '□';
      const b = this.argument() || '□';
      return { r: 'ulamek', t: `${wNawiasie(a)}/${wNawiasie(b)}`, prosty: /^\d+$/.test(a) && /^\d+$/.test(b) };
    }
    if (n === 'sqrt') {
      this.spacje();
      let st = '';
      if (this.t[this.i] === '[') { this.i++; st = this.ciag(']'); }
      const w = this.argument() || '□';
      return { r: 'pierwiastek', t: st === '' || st === '2' ? `√(${w})` : st === '3' ? `∛(${w})` : `√[${st}](${w})` };
    }
    if (n === 'placeholder') { this.argument(); return { r: 'znak', t: '□' }; }
    if (PRZEZROCZYSTE.has(n)) {
      if (this.t[this.i] === '.') this.i++; // „\left.” to brak nawiasu
      return this.jeden();
    }
    if (W_KLAMRACH.has(n)) return { r: 'litera', t: this.surowy() };
    if (n in ZNAKI) return { r: /^[παβγδφ]$/.test(ZNAKI[n]) ? 'litera' : 'znak', t: ZNAKI[n] };
    if (/^[%$&#_{}]$/.test(n)) return { r: 'znak', t: n };
    if (/^[,:;!\s]$/.test(n)) return { r: 'znak', t: ' ' };
    return { r: 'znak', t: this.t[this.i] === '{' ? `${z}(${this.argument()})` : `${z} ` };
  }
  /** Tekst w `\text{…}`: spacje mają zostać. */
  private surowy(): string {
    this.spacje();
    if (this.t[this.i] !== '{') return this.argument();
    this.i++;
    let s = '';
    for (let g = 0; this.i < this.t.length; ) {
      const z = this.t[this.i++];
      if (z === '{') g++;
      else if (z === '}' && g-- === 0) break;
      else s += z.replace(/^\\(?=[^a-zA-Z])/, '');
    }
    return s;
  }
  ciag(koniec?: string): string {
    const k: Kawalek[] = [];
    while (this.i < this.t.length) {
      if (this.t[this.i] === koniec) { this.i++; break; }
      const x = this.jeden();
      if (x) k.push(x);
    }
    return zloz(k);
  }
}

/** Licznik i mianownik bez nawiasu tylko wtedy, gdy to jedna liczba albo jedna litera. */
const wNawiasie = (s: string) => (/^(\d+(,\d+)?|\p{L}|□)$/u.test(s) ? s : `(${s})`);
/** Obok tych znaków ułamek nie wymaga nawiasu, bo nic silniejszego go nie rozdzieli. */
const LUZNE = /[+\-±=<>≈≤≥≠⇒→([|{]\s*$/;
const LUZNE_PO = /^\s*[+\-±=<>≈≤≥≠⇒→)\]|}]/;

function zloz(k: Kawalek[]): string {
  // Cyfry obok siebie to jedna liczba, a liczba całkowita tuż przed prostym ułamkiem to liczba mieszana.
  const s: Kawalek[] = [];
  for (const x of k) {
    const p = s.at(-1);
    if (x.r === 'cyfra' && p?.r === 'cyfra') p.t += x.t;
    else if (x.r === 'ulamek' && x.prosty && p?.r === 'cyfra' && /^\d+$/.test(p.t) && s.at(-2)?.r !== 'gora') s[s.length - 1] = { r: 'ulamek', t: `${p.t} i ${x.t}` };
    else s.push({ ...x });
  }
  let w = '';
  s.forEach((x, i) => {
    const po = s[i + 1];
    let t = x.t;
    if (x.r === 'ulamek' && !((w.trim() === '' || LUZNE.test(w)) && (!po || LUZNE_PO.test(po.t)))) t = `(${t})`;
    if (x.r === 'pierwiastek' && po?.r === 'gora') t = `(${t})`;
    if (x.r === 'grupa' && po?.r === 'gora' && t.length > 1) t = `(${t})`;
    // Indeks i litera albo cyfra po nim nie mogą się skleić: P_1 h, a nie P_1h.
    if (s[i - 1]?.r === 'dol' && /^[\p{L}\d]/u.test(t)) t = ` ${t}`;
    w += t;
  });
  return w.replace(/ {2,}/g, ' ').trim();
}

/** Jeden wzór w zapisie liniowym, np. `\frac{x+2}{x-3}` → „(x+2)/(x-3)”. */
export const wzorNaTekst = (tex: string) => new Czytnik(tokeny(tex)).ciag();

/** Dwukropek między tekstem a obliczeniem: taki sam na kartce, w podglądzie i w tym, co dostaje AI. */
export const lacznik = (w: WierszObliczen) => (w.tex.trim() && w.podpis && !/[.,:;=!?(]$/.test(w.podpis.trim()) ? ':' : '');

/** Całe rozwiązanie: wiersze w tej samej kolejności co na kartce, puste pomijamy. */
export const rozwiazanieNaTekst = (wiersze: WierszObliczen[]) =>
  wiersze.map((w) => [w.podpis?.trim() && `${w.podpis.trim()}${lacznik(w)}`, wzorNaTekst(w.tex)].filter(Boolean).join(' ')).filter(Boolean).join('\n');

/** Wklejony tekst: wiersz ze słowami zostaje tekstem, a samo działanie trafia do pola matematycznego. */
export const maSlowa = (linia: string) => /(?<!\p{L})(?!(?:sqrt|cbrt)(?!\p{L}))(?:\p{L}{3,}|bo|to|że|ma|są)(?!\p{L})/iu.test(linia);
