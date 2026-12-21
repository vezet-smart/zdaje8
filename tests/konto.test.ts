import { describe, expect, it } from 'vitest';
import { MAX_DZIECI, etykietaKonta, imieDziecka, ktoreDziecko, moznaDodacDziecko, trasaRodzica } from '../src/lib/konto';

describe('trasaRodzica', () => {
  it('niezalogowany trafia na logowanie', () => {
    expect(trasaRodzica(null, false)).toBe('logowanie');
  });
  it('konto dziecka trafia na stronę ucznia', () => {
    expect(trasaRodzica('uczen', false)).toBe('uczen');
  });
  it('konto rodzica widzi panel', () => {
    expect(trasaRodzica('rodzic', false)).toBe('panel');
  });
  it('wersja demo pokazuje panel bez logowania', () => {
    expect(trasaRodzica(null, true)).toBe('panel');
    expect(trasaRodzica('uczen', true)).toBe('panel');
  });
});

describe('imieDziecka', () => {
  it('imię z konta wygrywa z lokalnym', () => {
    expect(imieDziecka('Wiktor', 'Ola')).toBe('Wiktor');
  });
  it('bez imienia z konta zostaje lokalne', () => {
    expect(imieDziecka(null, 'Ola')).toBe('Ola');
    expect(imieDziecka('  ', 'Ola')).toBe('Ola');
  });
  it('przycina spacje', () => {
    expect(imieDziecka(' Wiktor ', '')).toBe('Wiktor');
  });
});

describe('etykietaKonta', () => {
  it('uczeń: samo imię', () => {
    expect(etykietaKonta({ rola: 'uczen', imie: 'Wiktor' })).toBe('Wiktor');
  });
  it('rodzic: imię z dopiskiem', () => {
    expect(etykietaKonta({ rola: 'rodzic', imie: 'Anna' })).toBe('Anna (rodzic)');
  });
  it('bez imienia: rola', () => {
    expect(etykietaKonta({ rola: 'rodzic', imie: '' })).toBe('Rodzic');
    expect(etykietaKonta({ rola: 'uczen', imie: '' })).toBe('Uczeń');
  });
});

describe('ktoreDziecko', () => {
  it('zapamiętane dziecko, jeśli jest w rodzinie', () => {
    expect(ktoreDziecko(['a', 'b'], 'b')).toBe('b');
  });
  it('pierwsze, gdy nic nie zapamiętano albo dziecka już nie ma', () => {
    expect(ktoreDziecko(['a', 'b'], null)).toBe('a');
    expect(ktoreDziecko(['a', 'b'], 'x')).toBe('a');
  });
  it('brak dzieci', () => {
    expect(ktoreDziecko([], 'a')).toBeNull();
  });
});

describe('moznaDodacDziecko', () => {
  it('limit 2 dzieci', () => {
    expect(moznaDodacDziecko(0)).toBe(true);
    expect(moznaDodacDziecko(1)).toBe(true);
    expect(moznaDodacDziecko(2)).toBe(false);
    expect(MAX_DZIECI).toBe(2);
  });
});
