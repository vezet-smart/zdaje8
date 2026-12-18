import { describe, expect, it } from 'vitest';
import handler from '../api/ocena';

function call(body: unknown, method = 'POST') {
  let status = 0; let json: any = null;
  const res: any = { status(s: number) { status = s; return res; }, json(j: unknown) { json = j; return res; } };
  return handler({ method, body, query: {} } as any, res).then(() => ({ status, json }));
}

describe('/api/ocena', () => {
  it('bez klucza odpowiada trybem demo', async () => {
    delete process.env.ANTHROPIC_API_KEY; delete process.env.OPENAI_API_KEY;
    const r = await call({ sheetId: 'cke-2026-maj', taskNumber: 15, text: 'x = 38' });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ demo: true, maxPoints: 2, points: 0 });
  });
  it('odrzuca zadanie zamknięte i puste rozwiązanie', async () => {
    expect((await call({ sheetId: 'cke-2026-maj', taskNumber: 1, text: 'A' })).status).toBe(404);
    expect((await call({ sheetId: 'cke-2026-maj', taskNumber: 15 })).status).toBe(400);
  });
  it('odrzuca zły format zdjęcia i metodę GET', async () => {
    expect((await call({ sheetId: 'cke-2026-maj', taskNumber: 15, image: 'data:text/html;base64,AAAA' })).status).toBe(413);
    expect((await call({}, 'GET')).status).toBe(405);
  });
});
