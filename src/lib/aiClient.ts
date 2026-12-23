// Klient oceny AI. Serwer: /api/ocena (Vercel). Klucz API nigdy nie trafia do przeglądarki.
import { wDemoUcznia } from './demoData';

export interface CriterionResult {
  description: string;
  met: boolean;
  comment: string;
}

export interface GradeResult {
  points: number;
  maxPoints: number;
  /** Jak AI odczytało rozwiązanie (z tekstu lub zdjęcia). Pokazujemy, żeby rodzic mógł sprawdzić odczyt. */
  transcription: string;
  criteria: CriterionResult[];
  feedback: string;
  /** Gdy zdjęcie jest nieczytelne: AI nie zgaduje, tylko prosi o lepsze. */
  unreadable: boolean;
  /** Zdjęcie pokazuje inne zadanie (razem z unreadable: trzeba nowego zdjęcia). */
  wrongTask?: boolean;
  /** Kartka mogła nie zmieścić się w kadrze. */
  cropped?: boolean;
  /** Odpowiedź AI była niespójna (np. punkty nie zgadzają się z zaznaczonymi kryteriami). */
  niepewna?: boolean;
  provider: string;
  demo: boolean;
}

export interface GradeRequest {
  sheetId: string;
  taskNumber: number;
  text?: string;
  /** JPEG jako data URL (po zmniejszeniu w przeglądarce). */
  image?: string;
}

export class GradeError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

/** Czy to wdrożenie ma klucz AI (ustalane przy budowaniu, vite.config.ts). Bez niego punkty wpisuje się ręcznie. */
export const OCENA_AI = import.meta.env.VITE_OCENA_AI === '1';

/** Serwer ma 60 s na odpowiedź. Dłużej nie ma na co czekać, np. po utracie zasięgu w trakcie. */
const LIMIT_MS = 70_000;

/** Zapytania w toku: drugie kliknięcie albo powrót na ekran ocen dołącza do trwającej oceny, zamiast płacić za nową. */
const wToku = new Map<string, Promise<GradeResult>>();

/** `provider` działa tylko przy AI_COMPARE=1 na serwerze (moduł testowy B-23). */
export function gradeOpen(req: GradeRequest, provider?: string): Promise<GradeResult> {
  if (wDemoUcznia()) return Promise.reject(new GradeError('demo', 'W demo nie ma oceny AI.'));
  const klucz = JSON.stringify([req, provider]);
  let p = wToku.get(klucz);
  if (!p) {
    p = wyslijDoOceny(req, provider).finally(() => wToku.delete(klucz));
    wToku.set(klucz, p);
  }
  return p;
}

async function wyslijDoOceny(req: GradeRequest, provider?: string): Promise<GradeResult> {
  const ctrl = new AbortController();
  const limit = setTimeout(() => ctrl.abort(), LIMIT_MS);
  let res: Response;
  let data;
  try {
    res = await fetch(provider ? `/api/ocena?provider=${encodeURIComponent(provider)}` : '/api/ocena', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: ctrl.signal,
    });
    data = await res.json().catch(() => null);
  } catch {
    if (ctrl.signal.aborted) throw new GradeError('timeout', 'Ocena trwa za długo. Rozwiązanie jest zapisane, spróbuj ponownie.');
    throw new GradeError('offline', 'Brak połączenia z serwerem oceny. Rozwiązanie jest zapisane, spróbuj ponownie za chwilę.');
  } finally {
    clearTimeout(limit);
  }
  if (ctrl.signal.aborted) throw new GradeError('timeout', 'Ocena trwa za długo. Rozwiązanie jest zapisane, spróbuj ponownie.');
  if (!res.ok || !data) {
    const code = data?.error ?? `http_${res.status}`;
    const msg =
      res.status === 404
        ? 'Ocena jest teraz niedostępna. Spróbuj ponownie później.'
        : data?.message ?? 'Ocena nie powiodła się. Spróbuj ponownie.';
    throw new GradeError(code, msg);
  }
  const max = Number(data.maxPoints);
  // Bez poprawnych punktów to awaria, a nie 0 punktów dla ucznia.
  if (typeof data.points !== 'number' || !(data.points >= 0 && data.points <= max)) throw new GradeError('zla-odpowiedz', 'Ocena nie powiodła się. Spróbuj ponownie.');
  return data as GradeResult;
}

/** Zmniejsza zdjęcie do max 1600 px dłuższego boku i zapisuje jako JPEG. */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Nie udało się wczytać zdjęcia.'));
      i.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Brak obsługi canvas.');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}
