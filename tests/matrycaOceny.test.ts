// Matryca oceny zadań otwartych: co serwer robi z odpowiedzią AI. Jakość samego modelu mierzy scripts/matryca-oceny.mjs.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../api/ocena';
import { SHEETS } from '../src/data/sheets';

const FOTO = 'data:image/jpeg;base64,AAAA';
let odpowiedz: () => Promise<unknown>;
const model = (o: unknown) => { odpowiedz = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: typeof o === 'string' ? o : JSON.stringify(o) } }] }) }); };
const k = (...met: boolean[]) => met.map((m, i) => ({ description: `${i + 1} pkt: próg`, met: m, comment: '' }));

async function ocen(body: Record<string, unknown> = {}) {
  const w = { status: 0, json: undefined as any };
  const res: any = { status: (s: number) => { w.status = s; return res; }, json: (j: unknown) => { w.json = j; return res; } };
  await handler({ method: 'POST', query: {}, body: { sheetId: 'cke-2026-maj', taskNumber: 19, text: 'rozwiązanie', ...body } } as any, res);
  return w;
}

beforeEach(() => {
  vi.stubEnv('OPENROUTER_API_KEY', 'k');
  vi.stubEnv('OPENROUTER_MODEL', 'm');
  vi.stubGlobal('fetch', vi.fn(() => odpowiedz()));
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('ocena przechodzi bez zmian', () => {
  it.each([
    ['w pełni poprawne albo inna poprawna metoda', 3, k(true, true, true)],
    ['poprawna metoda, błąd rachunkowy', 2, k(true, true, false)],
    ['częściowo poprawne', 1, k(true, false, false)],
    ['sam wynik bez obliczeń albo błędne', 0, k(false, false, false)],
  ])('%s: %s pkt', async (_, points, criteria) => {
    model({ points, criteria, transcription: 'x', feedback: 'komentarz' });
    const r = await ocen();
    expect(r).toMatchObject({ status: 200, json: { points, maxPoints: 3, feedback: 'komentarz', niepewna: false, demo: false } });
  });
  it('pusta odpowiedź nie trafia do AI', async () => {
    expect((await ocen({ text: '  ' })).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('nieczytelne zdjęcie i pusta kartka: prośba o nowe zdjęcie, bez punktów', async () => {
    model({ points: 0, unreadable: true, transcription: '?' });
    expect((await ocen({ text: undefined, image: FOTO })).json).toMatchObject({ unreadable: true, points: 0 });
    model({ points: 0, transcription: '', criteria: k(false) });
    expect((await ocen({ text: undefined, image: FOTO })).json).toMatchObject({ unreadable: true });
  });
  it('żadne zadanie nie dostanie więcej niż jego maksimum, a taka ocena jest niepewna', async () => {
    model({ points: 9, transcription: 'x', criteria: [] });
    for (const s of SHEETS) for (const t of s.tasks) if (t.kind === 'open') {
      expect((await ocen({ sheetId: s.id, taskNumber: t.number })).json, `${s.id}#${t.number}`).toMatchObject({ points: t.points, maxPoints: t.points, niepewna: true });
    }
  });
});

describe('niepewna ocena', () => {
  it('punkty nie zgadzają się z zaznaczonymi progami', async () => {
    model({ points: 1, transcription: 'x', criteria: k(true, true, false) }); // przypadek z prawdziwego testu 23.12
    expect((await ocen()).json).toMatchObject({ points: 1, niepewna: true });
  });
  it('próg „0 pkt” i progi bez numeru nie wywołują fałszywego alarmu', async () => {
    model({ points: 0, transcription: 'x', criteria: [{ description: '0 pkt: błędne', met: true }, { description: '1 pkt: pole', met: false }] });
    expect((await ocen()).json.niepewna).toBe(false);
    model({ points: 2, transcription: 'x', criteria: [{ description: 'Poprawny sposób', met: true }] });
    expect((await ocen()).json.niepewna).toBe(false);
  });
});

describe('awaria to nie 0 punktów', () => {
  it.each([
    ['brak pola points', { transcription: 'x', feedback: 'ok' }],
    ['points: null', { points: null, transcription: 'x' }],
    ['points jako słowo', { points: 'dwa', transcription: 'x' }],
    ['tekst zamiast JSON', 'Przepraszam, nie mogę ocenić.'],
    ['urwany JSON', '{"points": 2, "transcription": "x'],
    ['pusta odpowiedź', ''],
  ])('%s: błąd 502', async (_, o) => {
    model(o);
    const r = await ocen();
    expect(r.status).toBe(502);
    expect(r.json.points).toBeUndefined();
  });
  it('błąd dostawcy, zerwane połączenie, ucięta odpowiedź', async () => {
    odpowiedz = async () => ({ ok: false, status: 429, json: async () => ({}) });
    expect((await ocen()).status).toBe(502);
    odpowiedz = async () => { throw new Error('network'); };
    expect((await ocen()).status).toBe(502);
    odpowiedz = async () => ({ ok: true, json: async () => ({ choices: [{ finish_reason: 'length', message: { content: '{"points":1}' } }] }) });
    expect((await ocen()).status).toBe(502);
  });
  it('zepsute żądanie to 400, a nie awaria serwera', async () => {
    const w: any = {};
    const res: any = { status: (s: number) => { w.s = s; return res; }, json: () => res };
    await handler({ method: 'POST', query: {}, body: '{zepsute' } as any, res);
    expect(w.s).toBe(400);
  });
});
