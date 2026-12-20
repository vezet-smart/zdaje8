import { describe, expect, it } from 'vitest';
import { etykietaKonta, imieDziecka, trasaRodzica } from '../src/lib/konto';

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
