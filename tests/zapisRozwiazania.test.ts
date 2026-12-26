// Zapis dla AI musi znaczyć to samo, co uczeń widzi (B-62).
import { describe, expect, it } from 'vitest';
import { lineToTex } from '../src/lib/mathInput';
import { maSlowa, rozwiazanieNaTekst, wzorNaTekst } from '../src/lib/zapisRozwiazania';

describe('wzór jako tekst', () => {
  it.each([
    ['\\frac{2+3}{5}', '(2+3)/5'],
    ['\\frac{2}{3+4}', '2/(3+4)'],
    ['\\frac{x+2}{x-3}', '(x+2)/(x-3)'],
    ['\\sqrt{16+9}', '√(16+9)'],
    ['\\sqrt{16}+9', '√(16)+9'],
    ['\\sqrt16+9', '√(1)6+9'], // tak samo rozumie to MathLive: pod pierwiastkiem jest tylko 1
    ['2^{3+1}', '2^(3+1)'],
    ['2^3+1', '2³+1'],
    ['\\left(-3\\right)^2', '(-3)²'],
    ['(-3)^{2}', '(-3)²'],
    ['-3^2', '-3²'],
    ['\\frac{\\frac12}{3}', '(1/2)/3'],
    ['\\frac{1}{\\frac{2}{3}}', '1/(2/3)'],
    ['\\frac{1}{1+\\frac{1}{x}}', '1/(1+1/x)'],
    ['2\\frac34', '2 i 3/4'],
    ['6\\div2\\frac34', '6÷(2 i 3/4)'],
    ['6\\div\\frac34', '6÷(3/4)'],
    ['\\frac34\\cdot8', '(3/4)·8'],
    ['\\frac34x', '(3/4)x'],
    ['2\\frac{x}{3}', '2(x/3)'],
    ['\\left(\\frac{2}{3}\\right)^2', '(2/3)²'],
    ['\\frac{2}{3}^2', '(2/3)²'],
    ['\\frac{2^2}{3}', '(2²)/3'],
    ['\\sqrt{16}^2', '(√(16))²'],
    ['\\sqrt{4^2}', '√(4²)'],
    ['2\\sqrt{3}', '2√(3)'],
    ['\\sqrt[3]{27}', '∛(27)'],
    ['2^{3^2}', '2^(3²)'],
    ['x^{\\frac12}', 'x^(1/2)'],
    ['3{,}5+0{,}25', '3,5+0,25'],
    ['\\frac{1{,}5}{3}', '1,5/3'],
    ['P=24cm^2', 'P = 24cm²'],
    ['V=8\\mathrm{cm}^{3}', 'V = 8cm³'],
    ['\\angle ABC=60^{\\circ}', '∠ABC = 60°'],
    ['\\triangle ABC', '△ABC'],
    ['\\alpha+\\beta=180^\\circ', 'α+β = 180°'],
    ['P_1+P_{ABCD}', 'P_1+P_ABCD'],
    ['P_1h', 'P_1 h'],
    ['2\\pi r^2', '2πr²'],
    ['18:3=6', '18:3 = 6'],
    ['x\\le5', 'x ≤ 5'],
    ['a\\ne b', 'a ≠ b'],
    ['20\\%', '20%'],
    ['\\frac{1}{\\placeholder{}}', '1/□'],
    ['\\frac{\\left(7+5\\right)\\cdot3}{2}=18', '((7+5)·3)/2 = 18'],
    ['\\frac{BE\\cdot3}{2}=6', '(BE·3)/2 = 6'],
    ['\\nieznane{a}', '\\nieznane(a)'],
    ['', ''],
    ['\\ ', ''],
  ])('%s → %s', (tex, tekst) => expect(wzorNaTekst(tex)).toBe(tekst));

  it('nie liczy i nie upraszcza', () => expect(wzorNaTekst('2+2=5')).toBe('2+2 = 5'));
});

/** Losowe wyrażenie: wartość z budowy wzoru musi wyjść taka sama po odczytaniu tekstu ze zwykłą kolejnością działań. */
describe('ta sama wartość po zamianie', () => {
  let z = 7;
  const los = (n: number) => { z = (z * 48271) % 2147483647; return z % n; };
  // `m` to siła wiązania: 1 suma, 2 iloczyn, 3 znak minus, 4 atom z potęgą, 5 atom.
  type W = { tex: string; v: number; m: number };
  const naw = (w: W, min: number): W => (w.m >= min ? w : { tex: `\\left(${w.tex}\\right)`, v: w.v, m: 5 });
  const buduj = (g: number): W => {
    if (g === 0) return [() => { const n = 1 + los(19); return { tex: `${n}`, v: n, m: 5 }; }, () => ({ tex: '2{,}5', v: 2.5, m: 5 }), () => { const n = 1 + los(9), d = 2 + los(8), c = 1 + los(5); return { tex: `${c}\\frac{${n}}{${d}}`, v: c + n / d, m: 2.5 }; }][los(3)]();
    const a = buduj(g - 1);
    const b = buduj(los(g));
    switch (los(7)) {
      case 0: return { tex: `${a.tex}+${naw(b, 2).tex}`, v: a.v + b.v, m: 1 };
      case 1: return { tex: `${a.tex}-${naw(b, 2).tex}`, v: a.v - b.v, m: 1 };
      case 2: return { tex: `${naw(a, 2).tex}\\cdot${naw(b, 2.5).tex}`, v: a.v * b.v, m: 2 };
      case 3: return { tex: `${naw(a, 2).tex}\\div${naw(b, 2.5).tex}`, v: a.v / b.v, m: 2 };
      case 4: return { tex: `\\frac{${a.tex}}{${b.tex}}`, v: a.v / b.v, m: 4 };
      case 5: return { tex: `\\sqrt{${naw(a, 5).tex}^2+${naw(b, 5).tex}^{2}}`, v: Math.sqrt(a.v ** 2 + b.v ** 2), m: 4 };
      default: { const n = 1 + los(3); return { tex: `${naw(a, 5).tex}^{${n}}`, v: a.v ** n, m: 4 }; }
    }
  };
  /** Zwykła kolejność działań: potęga, potem · ÷ / od lewej, potem + i −. */
  const policz = (s: string): number => {
    let i = 0;
    const sp = () => { while (s[i] === ' ') i++; };
    const suma = (): number => { sp(); let v = s[i] === '-' ? (i++, -iloczyn()) : iloczyn(); for (sp(); s[i] === '+' || s[i] === '-'; sp()) v = s[i++] === '+' ? v + iloczyn() : v - iloczyn(); return v; };
    const iloczyn = (): number => { let v = potega(); for (sp(); s[i] && '·÷/'.includes(s[i]); sp()) v = s[i++] === '·' ? v * potega() : v / potega(); return v; };
    const potega = (): number => {
      let v = atom();
      for (;;) {
        if (s[i] === '²') { i++; v **= 2; } else if (s[i] === '³') { i++; v **= 3; } else if (s.startsWith('^(', i)) { i += 2; const w = suma(); i++; v **= w; } else return v;
      }
    };
    const atom = (): number => {
      sp();
      if (s[i] === '√') { i += 2; const v = suma(); i++; return Math.sqrt(v); }
      if (s[i] === '(') { i++; const v = suma(); i++; return v; }
      const m = /^\d+(,\d+)?/.exec(s.slice(i));
      if (!m) throw new Error(`Nie da się odczytać: ${s} od ${i}`);
      i += m[0].length;
      const mieszana = /^ i (\d+)\/(\d+)/.exec(s.slice(i));
      if (mieszana) { i += mieszana[0].length; return Number(m[0]) + Number(mieszana[1]) / Number(mieszana[2]); }
      return Number(m[0].replace(',', '.'));
    };
    const v = suma();
    sp();
    if (i !== s.length) throw new Error(`Nie przeczytano do końca: ${s} od ${i}`);
    return v;
  };
  it('3000 losowych wyrażeń', () => {
    let ile = 0;
    while (ile < 3000) {
      const w = buduj(1 + los(4));
      if (!Number.isFinite(w.v) || Math.abs(w.v) > 1e12) continue; // dzielenie przez zero, pierwiastek z liczby ujemnej
      const t = wzorNaTekst(w.tex);
      expect(Math.abs(policz(t) - w.v) / Math.max(1, Math.abs(w.v)), `${w.tex} → ${t}`).toBeLessThan(1e-9);
      ile++;
    }
  });
});

describe('całe rozwiązanie', () => {
  it('kolejność wierszy, tekst z obliczeniem, bez pustych', () => {
    expect(rozwiazanieNaTekst([
      { tex: 'P=\\frac{(7+5)\\cdot3}{2}=18' }, { tex: '' }, { tex: '18:3=6' }, { tex: '\\frac{BE\\cdot3}{2}=6', podpis: 'pole trójkąta' },
      { tex: '180^{\\circ}-120^{\\circ}=60^{\\circ}', podpis: 'Trzeci kąt ma' }, { tex: 'x=2', podpis: 'Ponieważ a = b, to' }, { tex: ' ', podpis: 'Odpowiedź: Odcinek BE ma długość 4.' }, { tex: ' ', podpis: '  ' },
    ])).toBe('P = ((7+5)·3)/2 = 18\n18:3 = 6\npole trójkąta: (BE·3)/2 = 6\nTrzeci kąt ma: 180°-120° = 60°\nPonieważ a = b, to: x = 2\nOdpowiedź: Odcinek BE ma długość 4.');
  });
  it('puste i same spacje to brak rozwiązania', () => {
    expect(rozwiazanieNaTekst([])).toBe('');
    expect(rozwiazanieNaTekst([{ tex: ' ' }, { tex: '\\ \\ ', podpis: '   ' }])).toBe('');
  });
  it('wklejony tekst: słowa osobno od działań', () => {
    expect(['Ponieważ suma kątów', 'bo a = b', 'Pole = 6', 'Odcinek BE'].map(maSlowa)).toEqual([true, true, true, true]);
    expect(['BE·3 = 12', '3/4 + 2', 'sqrt(16) = 4', 'x = 5 cm', 'P = 60^2', '2ab'].map(maSlowa)).toEqual([false, false, false, false, false, false]);
    expect(wzorNaTekst(lineToTex('sqrt(16) + 3/4 = 4').replace(/\\ /g, ''))).toBe('√(16)+3/4 = 4');
  });
});
