// Klient oceny AI. Serwer: /api/ocena (Vercel). Klucz API nigdy nie trafia do przeglądarki.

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

/** `provider` działa tylko przy AI_COMPARE=1 na serwerze (moduł testowy B-23). */
export async function gradeOpen(req: GradeRequest, provider?: string): Promise<GradeResult> {
  let res: Response;
  try {
    res = await fetch(provider ? `/api/ocena?provider=${encodeURIComponent(provider)}` : '/api/ocena', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
  } catch {
    throw new GradeError('offline', 'Brak połączenia z serwerem oceny. Spróbuj ponownie za chwilę.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    const code = data?.error ?? `http_${res.status}`;
    const msg =
      res.status === 404
        ? 'Ocena AI działa tylko po uruchomieniu serwera (vercel dev albo wdrożenie). Możesz wpisać punkty ręcznie.'
        : data?.message ?? 'Ocena nie powiodła się. Spróbuj ponownie.';
    throw new GradeError(code, msg);
  }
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
