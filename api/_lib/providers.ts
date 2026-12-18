// Adaptery dostawców AI. Wywołania przez fetch, bez dodatkowych bibliotek.
// Klucze tylko ze zmiennych środowiskowych Vercel. Nigdy nie wysyłamy ich do przeglądarki.

export interface ModelInput {
  system: string;
  user: string;
  /** JPEG/PNG/WebP jako data URL. */
  image?: string;
}

export interface Provider {
  name: string;
  call(input: ModelInput): Promise<string>;
}

function splitDataUrl(url: string): { mediaType: string; data: string } {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(url);
  if (!m) throw new Error('Nieprawidłowy format zdjęcia.');
  return { mediaType: m[1], data: m[2] };
}

const TIMEOUT_MS = 45_000;

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: ctrl.signal });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      // Nie przekazujemy szczegółów odpowiedzi dostawcy do klienta (mogą zawierać dane konta).
      throw new Error(`provider_http_${res.status}`);
    }
    return json;
  } finally {
    clearTimeout(t);
  }
}

export function anthropic(apiKey: string, model: string): Provider {
  return {
    name: `anthropic:${model}`,
    async call({ system, user, image }) {
      const content: unknown[] = [];
      if (image) {
        const { mediaType, data } = splitDataUrl(image);
        content.push({ type: 'image', source: { type: 'base64', media_type: mediaType, data } });
      }
      content.push({ type: 'text', text: user });
      const json = (await post(
        'https://api.anthropic.com/v1/messages',
        { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
        { model, max_tokens: 1500, temperature: 0, system, messages: [{ role: 'user', content }] },
      )) as { content?: { type: string; text?: string }[] };
      return (json.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
    },
  };
}

export function openai(apiKey: string, model: string): Provider {
  return {
    name: `openai:${model}`,
    async call({ system, user, image }) {
      const content: unknown[] = [{ type: 'text', text: user }];
      if (image) content.push({ type: 'image_url', image_url: { url: image } });
      const json = (await post(
        'https://api.openai.com/v1/chat/completions',
        { authorization: `Bearer ${apiKey}` },
        {
          model,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: system },
            { role: 'user', content },
          ],
        },
      )) as { choices?: { message?: { content?: string } }[] };
      return json.choices?.[0]?.message?.content ?? '';
    },
  };
}

/**
 * Wybór dostawcy ze zmiennych środowiskowych:
 *  AI_PROVIDER=anthropic|openai (domyślnie: ten, do którego jest klucz)
 *  ANTHROPIC_API_KEY, ANTHROPIC_MODEL
 *  OPENAI_API_KEY, OPENAI_MODEL
 * Zwraca null, gdy nie ma żadnego klucza (tryb demo).
 */
export function pickProvider(env: Record<string, string | undefined>, override?: string): Provider | null {
  const want = (override || env.AI_PROVIDER || '').toLowerCase();
  const a = env.ANTHROPIC_API_KEY;
  const o = env.OPENAI_API_KEY;
  if ((want === 'anthropic' || (!want && a)) && a) return anthropic(a, env.ANTHROPIC_MODEL || 'claude-sonnet-5-5');
  if ((want === 'openai' || (!want && o)) && o) {
    if (!env.OPENAI_MODEL) throw new Error('Ustaw OPENAI_MODEL w zmiennych środowiskowych.');
    return openai(o, env.OPENAI_MODEL);
  }
  return null;
}
