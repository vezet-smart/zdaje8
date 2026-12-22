import { describe, expect, it } from 'vitest';
import { userPrompt } from '../api/_lib/prompt';
import { SHEETS } from '../src/data/sheets';
import type { OpenTask } from '../src/data/types';

const otwarte = SHEETS.flatMap((s) => s.tasks.filter((t): t is OpenTask => t.kind === 'open').map((t) => ({ id: `${s.id}#${t.number}`, t })));

describe('polecenie dla AI zawiera całą treść zadania', () => {
  it('opis rysunku przy każdym zadaniu z rysunkiem, i tylko tam', () => {
    for (const { id, t } of otwarte) {
      const p = userPrompt(t);
      if (t.figure) {
        expect(t.figure.alt.trim().length, id).toBeGreaterThan(20);
        expect(p, id).toContain(t.figure.alt.replace(/\$\$?/g, ''));
      } else expect(p, id).not.toContain('RYSUNEK DO ZADANIA');
    }
  });
  it('nagłówki tabeli', () => {
    for (const { id, t } of otwarte)
      for (const h of t.table?.head ?? []) expect(userPrompt(t), id).toContain(h.replace(/\$\$?/g, ''));
  });
});
