// POST /api/ocena — ocena zadania otwartego (tekst albo zdjęcie) według kryteriów CKE.
// Bez klucza AI działa w trybie demo: zwraca przykładową odpowiedź oznaczoną demo: true.
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSheet } from '../src/data/sheets.js';
import type { OpenTask } from '../src/data/types.js';
import { parseModelJson, systemPrompt, userPrompt } from './_lib/prompt.js';
import { pickProvider } from './_lib/providers.js';

const MAX_TEXT = 4000;
const MAX_IMAGE_CHARS = 3_500_000; // ok. 2,6 MB po zdekodowaniu; limit treści żądania Vercel to 4,5 MB

function fail(res: VercelResponse, status: number, error: string, message: string) {
  res.status(status).json({ error, message });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return fail(res, 405, 'method', 'Dozwolona metoda: POST.');

  let body: unknown;
  try {
    body = (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body) ?? {};
  } catch {
    return fail(res, 400, 'bad_request', 'Nieprawidłowe żądanie.');
  }
  const { sheetId, taskNumber, text, image } = body as { sheetId?: unknown; taskNumber?: unknown; text?: unknown; image?: unknown };

  if (typeof sheetId !== 'string' || typeof taskNumber !== 'number') return fail(res, 400, 'bad_request', 'Brak arkusza albo numeru zadania.');
  const sheet = getSheet(sheetId);
  const task = sheet?.tasks.find((t) => t.number === taskNumber);
  if (!task || task.kind !== 'open') return fail(res, 404, 'no_task', 'Nie ma takiego zadania otwartego.');

  const studentText = typeof text === 'string' ? text.trim().slice(0, MAX_TEXT) : '';
  const img = typeof image === 'string' ? image : '';
  if (!studentText && !img) return fail(res, 400, 'empty', 'Wpisz rozwiązanie albo dodaj zdjęcie.');
  if (img && (img.length > MAX_IMAGE_CHARS || !/^data:image\/(jpeg|png|webp);base64,/.test(img)))
    return fail(res, 413, 'image', 'Zdjęcie jest za duże albo ma zły format. Użyj JPG lub PNG.');

  // TODO (Firebase): sprawdzić token logowania, dostęp (opłata albo tydzień próbny) i dzienny limit zdjęć.

  // Porównywanie dostawców tylko gdy włączone AI_COMPARE=1 (do testów, nie na produkcji).
  const override = process.env.AI_COMPARE === '1' && typeof req.query.provider === 'string' ? req.query.provider : undefined;

  let provider;
  try {
    provider = pickProvider(process.env, override);
  } catch (e) {
    return fail(res, 500, 'config', (e as Error).message);
  }

  if (!provider) return res.status(200).json(demo(task as OpenTask, studentText));

  try {
    const raw = await provider.call({ system: systemPrompt(), user: userPrompt(task as OpenTask, studentText || undefined), image: img || undefined });
    const g = parseModelJson(raw, task.points, Boolean(img));
    return res.status(200).json({ ...g, maxPoints: task.points, provider: provider.name, demo: false });
  } catch (e) {
    console.error('ocena error', provider.name, (e as Error).message);
    return fail(res, 502, 'ai', 'Ocena chwilowo nie działa. Spróbuj ponownie za chwilę.');
  }
}

/** Odpowiedź demo: pokazuje kształt oceny bez wywołania AI. Nie udaje prawdziwej oceny. */
function demo(task: OpenTask, studentText: string) {
  return {
    points: 0,
    maxPoints: task.points,
    transcription: studentText || '(tryb demo: zdjęcie nie zostało odczytane)',
    criteria: [...task.grading]
      .filter((g) => g.points > 0)
      .reverse()
      .map((g) => ({ description: `${g.points} pkt: ${g.description.replace(/\$/g, '')}`, met: false, comment: 'Tryb demo: brak oceny.' })),
    feedback: 'To jest tryb demo, bo serwer nie ma klucza AI. Ustaw ANTHROPIC_API_KEY albo OPENAI_API_KEY w Vercel. Do tego czasu wpisz punkty ręcznie.',
    unreadable: false,
    niepewna: false,
    provider: 'demo',
    demo: true,
  };
}
