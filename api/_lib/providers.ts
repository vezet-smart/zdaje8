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
/** Zapas na „myślenie” modelu: liczy się do limitu, a przy nabazgranej kartce 1500 nie starczało i ocena kończyła się błędem. */
const MAX_TOKENS = 6000;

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
        { model, max_tokens: MAX_TOKENS, temperature: 0, system, messages: [{ role: 'user', content }] },
      )) as { content?: { type: string; text?: string }[] };
      return (json.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
    },
  };
}

/** Format „chat completions”: OpenAI i OpenRouter (ten sam kształt zapytania). */
function chatCompletions(opts: {
  name: string;
  url: string;
  headers: Record<string, string>;
  model: string;
  /** OpenRouter nie przy każdym modelu obsługuje response_format, więc tam go nie wysyłamy. */
  jsonMode: boolean;
}): Provider {
  return {
    name: opts.name,
    async call({ system, user, image }) {
      const content: unknown[] = [{ type: 'text', text: user }];
      if (image) content.push({ type: 'image_url', image_url: { url: image } });
      const json = (await post(opts.url, opts.headers, {
        model: opts.model,
        temperature: 0,
        max_tokens: MAX_TOKENS,
        ...(opts.jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: system },
          { role: 'user', content },
        ],
      })) as { choices?: { finish_reason?: string; message?: { content?: string } }[] };
      if (json.choices?.[0]?.finish_reason === 'length') throw new Error('odpowiedź ucięta limitem max_tokens');
      return json.choices?.[0]?.message?.content ?? '';
    },
  };
}

export function openai(apiKey: string, model: string): Provider {
  return chatCompletions({
    name: `openai:${model}`,
    url: 'https://api.openai.com/v1/chat/completions',
    headers: { authorization: `Bearer ${apiKey}` },
    model,
    jsonMode: true,
  });
}

/** OpenRouter: jeden klucz, wiele modeli (np. „anthropic/…”, „openai/…”, „google/…”). */
export function openrouter(apiKey: string, model: string): Provider {
  return chatCompletions({
    name: `openrouter:${model}`,
    url: 'https://openrouter.ai/api/v1/chat/completions',
    headers: { authorization: `Bearer ${apiKey}`, 'X-Title': 'zdaje8' },
    model,
    jsonMode: false,
  });
}

/**
 * Wybór dostawcy ze zmiennych środowiskowych:
 *  AI_PROVIDER=anthropic|openai|openrouter (domyślnie: ten, do którego jest klucz)
 *  ANTHROPIC_API_KEY, ANTHROPIC_MODEL
 *  OPENAI_API_KEY, OPENAI_MODEL
 *  OPENROUTER_API_KEY, OPENROUTER_MODEL (nazwa modelu z openrouter.ai/models)
 * Przy AI_COMPARE=1 można podać `openrouter:<model>`, żeby porównać dowolne modele jednym kluczem.
 * Zwraca null, gdy nie ma żadnego klucza (tryb demo).
 */
export function pickProvider(env: Record<string, string | undefined>, override?: string): Provider | null {
  const raw = (override || env.AI_PROVIDER || '').trim();
  const [wantRaw, ...rest] = raw.split(':');
  const want = wantRaw.toLowerCase();
  const modelOverride = rest.join(':') || undefined;
  const a = env.ANTHROPIC_API_KEY;
  const o = env.OPENAI_API_KEY;
  const r = env.OPENROUTER_API_KEY;
  if ((want === 'anthropic' || (!want && a)) && a) return anthropic(a, env.ANTHROPIC_MODEL || 'claude-sonnet-5-5');
  if ((want === 'openai' || (!want && o)) && o) {
    if (!env.OPENAI_MODEL) throw new Error('Ustaw OPENAI_MODEL w zmiennych środowiskowych.');
    return openai(o, env.OPENAI_MODEL);
  }
  if ((want === 'openrouter' || (!want && r)) && r) {
    const model = modelOverride || env.OPENROUTER_MODEL;
    if (!model) throw new Error('Ustaw OPENROUTER_MODEL w zmiennych środowiskowych.');
    return openrouter(r, model);
  }
  return null;
}
