// Zapisy, których chmura jeszcze nie potwierdziła (B-26). Start sesji czyści przeglądarkę i ściąga dane
// z Firestore, więc bez tego ćwiczenia zrobione bez internetu zniknęłyby przy następnym otwarciu aplikacji.
//
// Klucze są spoza `zdaje8:*`, żeby przetrwały czyszczenie danych konta.
import type { TaskLog, DailySet } from './daily';
import type { Attempt, SheetProgress, Zdarzenie } from './store';
import type { StanZ8, ZapisXp } from './xp';

/** Czyje dane ucznia są teraz w tej przeglądarce. */
const WLASCICIEL = 'zdaje8-uczen';
/** Klucze bez potwierdzenia: { klucz: znacznik ostatniego zapisu }. */
const BRUDNE = 'zdaje8-niewyslane';
/** Zaległości konta, które nie jest teraz w przeglądarce: { klucz: wartość (JSON) albo null }. */
const schowek = (uid: string) => `zdaje8-zalegle-${uid}`;

type Mapa = Record<string, string | null>;

function czytaj<T>(k: string, brak: T): T {
  try {
    const raw = localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : brak;
  } catch {
    return brak;
  }
}

function pisz(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* brak miejsca */
  }
}

function usun(k: string) {
  try {
    localStorage.removeItem(k);
  } catch {
    /* ignoruj */
  }
}

export const wlasciciel = (): string | null => czytaj<string | null>(WLASCICIEL, null);

export function ustawWlasciciela(uid: string | null) {
  if (uid) pisz(WLASCICIEL, uid);
  else usun(WLASCICIEL);
}

/**
 * Wersja z 22.12.2026 zapisywała właściciela jako zwykły tekst i nie miała listy niepotwierdzonych zapisów.
 * Bez tego przy pierwszym otwarciu po aktualizacji przepadłby arkusz rozpoczęty w starej wersji.
 */
export function przejmijStaryFormat() {
  const raw = localStorage.getItem(WLASCICIEL);
  if (!raw || raw.startsWith('"')) return;
  ustawWlasciciela(raw);
  for (const k of Object.keys({ ...localStorage })) if (k.startsWith(K.progress)) oznacz(k);
}

/** Zapisy bez potwierdzenia: { klucz: znacznik }. */
export const niewyslane = () => czytaj<Record<string, string>>(BRUDNE, {});

/** Zapis czeka na potwierdzenie. Bez ucznia w przeglądarce (demo, rodzic) nic nie robi. Profil ustala rodzic. */
export function oznacz(key: string) {
  if (!wlasciciel() || key === 'zdaje8:profile') return;
  pisz(BRUDNE, { ...niewyslane(), [key]: `${Date.now()}-${Math.random().toString(36).slice(2)}` });
}

/** Chmura potwierdziła zapis. Nowszy zapis tego samego klucza dalej czeka na swoje potwierdzenie. */
export function potwierdz(key: string, znacznik: string): boolean {
  const b = niewyslane();
  if (b[key] !== znacznik) return false;
  delete b[key];
  pisz(BRUDNE, b);
  return true;
}

/** Przed czyszczeniem przeglądarki: przenosi niepotwierdzone dane do schowka ich właściciela. */
export function odlozZaleglosci() {
  const uid = wlasciciel();
  const klucze = Object.keys(niewyslane());
  if (uid && klucze.length) {
    const s = czytaj<Mapa>(schowek(uid), {});
    for (const k of klucze) s[k] = localStorage.getItem(k);
    pisz(schowek(uid), s);
  }
  usun(BRUDNE);
}

export const zaleglosci = (uid: string): Mapa => czytaj<Mapa>(schowek(uid), {});
export const wyczyscZaleglosci = (uid: string) => usun(schowek(uid));

export const PODEJSCIA = 'zdaje8:attempts';
const K = { events: 'zdaje8:events', attempts: 'zdaje8:attempts', activity: 'zdaje8:activity', log: 'zdaje8:tasklog', daily: 'zdaje8:daily', odznaki: 'zdaje8:odznaki', xp: 'zdaje8:xp', z8: 'zdaje8:z8', zakupy: 'zdaje8:zakupy', progress: 'zdaje8:progress:' };

/** Te same limity co w store.ts, żeby łączenie nie przywracało starych danych bez końca. */
const MAX_ZDARZEN = 3000;
const MAX_DNI = 60;

const scalZdarzenia = (z: Zdarzenie[], l: Zdarzenie[]) => {
  const m = new Map<string, Zdarzenie>();
  for (const e of [...z, ...l]) {
    // „widok” wydłuża się w miejscu, więc rozpoznajemy go po początku i bierzemy dłuższy.
    const id = e.k === 'widok' ? `widok|${e.at}` : JSON.stringify(e, Object.keys(e).sort());
    const bylo = m.get(id);
    if (!bylo || (e.k === 'widok' && bylo.k === 'widok' && e.until > bylo.until)) m.set(id, e);
  }
  return [...m.values()].sort((a, b) => a.at.localeCompare(b.at)).slice(-MAX_ZDARZEN);
};

const scalPodejscia = (z: Attempt[], l: Attempt[]) => {
  const m = new Map(z.map((a) => [a.id, a]));
  // Ocena zadań otwartych tylko dodaje punkty, więc pełniejsze podejście ma ich nie mniej.
  for (const a of l) if (!m.has(a.id) || a.total >= m.get(a.id)!.total) m.set(a.id, a);
  return [...m.values()].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)).slice(0, 100);
};

const scalPowtorki = (z: TaskLog, l: TaskLog) => {
  const o = { ...z };
  for (const [k, s] of Object.entries(l)) {
    const b = o[k as keyof TaskLog];
    if (!b || s.last > b.last || (s.last === b.last && s.seen >= b.seen)) o[k as keyof TaskLog] = s;
  }
  return o;
};

const scalDni = (z: Record<string, DailySet>, l: Record<string, DailySet>) => {
  const o = { ...z };
  for (const [d, s] of Object.entries(l)) {
    const b = o[d];
    const n = (x: DailySet) => Object.keys(x.done).length;
    if (!b) o[d] = s;
    else if (b.keys.join() === s.keys.join()) o[d] = { ...b, done: { ...b.done, ...s.done } };
    else if (n(s) >= n(b)) o[d] = s; // zestaw ułożony osobno na dwóch urządzeniach: zostaje ten bardziej zrobiony
  }
  return Object.fromEntries(Object.keys(o).sort().slice(-MAX_DNI).map((d) => [d, o[d]]));
};

/**
 * Łączy dane z chmury z niepotwierdzonymi. Nic nie ginie po żadnej stronie: odpowiedzi z telefonu bez internetu
 * i z drugiego urządzenia zostają obie. Zwraca tylko klucze, które trzeba zapisać i wysłać.
 */
export function scal(zdalne: Record<string, string>, zalegle: Mapa): Mapa {
  const out: Mapa = {};
  const js = <T>(raw: string | null | undefined, brak: T): T => {
    try {
      return raw ? ((JSON.parse(raw) as T) ?? brak) : brak;
    } catch {
      return brak;
    }
  };
  const lacz = <T>(k: string, brak: T, f: (z: T, l: T) => T) => {
    if (zalegle[k]) out[k] = JSON.stringify(f(js(zdalne[k], brak), js(zalegle[k], brak)));
  };
  lacz<Zdarzenie[]>(K.events, [], scalZdarzenia);
  lacz<Attempt[]>(K.attempts, [], scalPodejscia);
  lacz<TaskLog>(K.log, {}, scalPowtorki);
  lacz<Record<string, DailySet>>(K.daily, {}, scalDni);
  const wieksze = (z: Record<string, number>, l: Record<string, number>) => {
    const o = { ...z };
    for (const [d, m] of Object.entries(l)) o[d] = Math.max(o[d] ?? 0, m);
    return o;
  };
  lacz<Record<string, number>>(K.activity, {}, wieksze);
  lacz<ZapisXp>(K.xp, {}, wieksze);
  // Ścieżka i wygląd z późniejszego wyboru (każde osobno), a progi (tygodnie) z pierwszego zapisu.
  lacz<StanZ8>(K.z8, {}, (z, l) => {
    const s = (l.wybrano ?? '') > (z.wybrano ?? '') ? l : z;
    const w = (l.ubrano ?? '') > (z.ubrano ?? '') ? l : z;
    return { sciezka: s.sciezka, wybrano: s.wybrano, kolor: w.kolor, tlo: w.tlo, ubrano: w.ubrano, tygodnie: z.tygodnie ?? l.tygodnie };
  });
  // Odznaka zdobyta i rzecz kupiona na dowolnym urządzeniu zostają, z wcześniejszą datą.
  const wczesniejsze = (z: Record<string, string>, l: Record<string, string>) => {
    const o = { ...z };
    for (const [id, d] of Object.entries(l)) if (!o[id] || d < o[id]) o[id] = d;
    return o;
  };
  lacz<Record<string, string>>(K.odznaki, {}, wczesniejsze);
  lacz<Record<string, string>>(K.zakupy, {}, wczesniejsze);
  for (const [k, raw] of Object.entries(zalegle)) {
    if (!k.startsWith(K.progress)) continue;
    const l = js<SheetProgress | null>(raw, null);
    const z = js<SheetProgress | null>(zdalne[k], null);
    if (!l) {
      // Arkusz zakończony bez internetu. Nowszego podejścia z innego urządzenia nie kasujemy.
      const mojeId = js<Attempt[]>(zalegle[K.attempts], []).map((a) => a.id);
      if (z && (!z.oddane || !z.attemptId || mojeId.includes(z.attemptId))) out[k] = null;
      continue;
    }
    if (z) {
      if (l.updatedAt > z.updatedAt) out[k] = raw;
      continue;
    }
    // W chmurze pusto, a to podejście już tam jest: ocenę dokończono na innym urządzeniu.
    const zakonczone = zdalne[k] === 'null' && l.attemptId && js<Attempt[]>(zdalne[K.attempts], []).some((a) => a.id === l.attemptId);
    if (!zakonczone) out[k] = raw;
  }
  return out;
}
