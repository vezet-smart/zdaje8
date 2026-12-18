// Zamiana tego, co uczeń wpisuje z klawiatury, na LaTeX do podglądu.
// Uczeń pisze np. "3*20 = 60 cm, P = 60^2 = 3600 cm^2, sqrt(16) = 4, 3/4 * 8 = 6".

const WORD = /^[A-Za-zĄąĆćĘęŁłŃńÓóŚśŹźŻż]{2,}[.,:;!?]?$/;
const KEEP_AS_MATH = new Set(['pi', 'sqrt', 'cbrt']);

function escapeText(s: string): string {
  return s.replace(/[\\{}$&#%_^~]/g, '');
}

function convertMath(tok: string): string {
  let t = tok;
  t = t.replace(/cbrt\(([^()]*)\)/g, '\\sqrt[3]{$1}');
  t = t.replace(/sqrt\(([^()]*)\)/g, '\\sqrt{$1}');
  t = t.replace(/√\(([^()]*)\)/g, '\\sqrt{$1}');
  t = t.replace(/∛\(([^()]*)\)/g, '\\sqrt[3]{$1}');
  t = t.replace(/√(\d+(?:[.,]\d+)?)/g, '\\sqrt{$1}');
  t = t.replace(/\^\(([^()]*)\)/g, '^{$1}');
  t = t.replace(/\^(-?\d+)/g, '^{$1}');
  t = t.replace(/²/g, '^{2}').replace(/³/g, '^{3}');
  // proste ułamki: liczba/liczba lub (…)/(…)
  t = t.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, '\\frac{$1}{$2}');
  t = t.replace(/(\d+(?:[.,]\d+)?)\/(\d+(?:[.,]\d+)?)/g, '\\frac{$1}{$2}');
  t = t.replace(/<=|≤/g, '\\le ').replace(/>=|≥/g, '\\ge ').replace(/!=|≠/g, '\\ne ');
  t = t.replace(/\*|·/g, '\\cdot ').replace(/÷/g, ':');
  t = t.replace(/\bpi\b|π/g, '\\pi ');
  t = t.replace(/°/g, '^{\\circ}');
  t = t.replace(/∠/g, '\\angle ');
  t = t.replace(/,/g, '{,}');
  return t;
}

/** Jedna linia tekstu ucznia jako LaTeX (słowa w \text{}). */
export function lineToTex(line: string): string {
  const tokens = line.split(/(\s+)/);
  return tokens
    .map((tok) => {
      if (/^\s+$/.test(tok)) return '\\ ';
      const bare = tok.replace(/[.,:;!?]$/, '');
      if (WORD.test(tok) && !KEEP_AS_MATH.has(bare.toLowerCase())) {
        return `\\text{${escapeText(tok)}}`;
      }
      return convertMath(tok);
    })
    .join('');
}

/** Normalizacja przed wysłaniem do AI: czytelna forma tekstowa. */
export function normalizeForAI(text: string): string {
  return text
    .replace(/\*/g, '·')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/!=/g, '≠')
    .trim();
}

export const KEYBOARD: { label: string; insert: string; title: string }[] = [
  { label: 'a/b', insert: '/', title: 'Ułamek (np. 3/4)' },
  { label: 'x²', insert: '^2', title: 'Do kwadratu' },
  { label: 'x³', insert: '^3', title: 'Do sześcianu' },
  { label: '√', insert: 'sqrt()', title: 'Pierwiastek kwadratowy' },
  { label: '∛', insert: 'cbrt()', title: 'Pierwiastek sześcienny' },
  { label: '·', insert: '·', title: 'Mnożenie' },
  { label: ':', insert: ':', title: 'Dzielenie' },
  { label: '≤', insert: '≤', title: 'Mniejsze lub równe' },
  { label: '≥', insert: '≥', title: 'Większe lub równe' },
  { label: '≠', insert: '≠', title: 'Różne' },
  { label: 'π', insert: 'π', title: 'Pi' },
  { label: '°', insert: '°', title: 'Stopnie' },
  { label: '∠', insert: '∠', title: 'Kąt' },
];
