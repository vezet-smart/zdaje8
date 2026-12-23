import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gradeOpen } from '../src/lib/aiClient';

const REQ = { sheetId: 'cke-2026-maj', taskNumber: 15, text: 'x = 38' };
const ok = (o: object, status = 200) => ({ ok: status < 400, status, json: async () => o });
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('klient oceny', () => {
  it('wielokrotne kliknięcie wysyła jedno zapytanie, a po odpowiedzi można ocenić ponownie', async () => {
    const f = vi.fn(async () => ok({ points: 1, maxPoints: 2 }));
    vi.stubGlobal('fetch', f);
    const [a, b] = await Promise.all([gradeOpen(REQ), gradeOpen({ ...REQ })]);
    expect(a).toBe(b);
    expect(f).toHaveBeenCalledTimes(1);
    await gradeOpen({ ...REQ, taskNumber: 16 });
    await gradeOpen(REQ);
    expect(f).toHaveBeenCalledTimes(3);
  });
  it('serwer milczy: po 70 s błąd z możliwością ponowienia', async () => {
    vi.stubGlobal('fetch', (_: string, o: RequestInit) => new Promise((_r, nie) => o.signal!.addEventListener('abort', () => nie(new DOMException('x', 'AbortError')))));
    const p = expect(gradeOpen(REQ)).rejects.toMatchObject({ code: 'timeout' });
    await vi.advanceTimersByTimeAsync(70_000);
    await p;
  });
  it('brak sieci, błąd serwera, strona HTML zamiast oceny', async () => {
    vi.stubGlobal('fetch', async () => { throw new TypeError('Failed to fetch'); });
    await expect(gradeOpen(REQ)).rejects.toMatchObject({ code: 'offline' });
    vi.stubGlobal('fetch', async () => ok({ error: 'ai', message: 'm' }, 502));
    await expect(gradeOpen(REQ)).rejects.toMatchObject({ code: 'ai' });
    vi.stubGlobal('fetch', async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError(); } }));
    await expect(gradeOpen(REQ)).rejects.toThrow();
  });
  it.each([[{}], [{ points: 5, maxPoints: 2 }], [{ points: null, maxPoints: 2 }], [{ points: -1, maxPoints: 2 }]])('odpowiedź bez poprawnych punktów %j to awaria', async (o) => {
    vi.stubGlobal('fetch', async () => ok(o));
    await expect(gradeOpen(REQ)).rejects.toMatchObject({ code: 'zla-odpowiedz' });
  });
});
