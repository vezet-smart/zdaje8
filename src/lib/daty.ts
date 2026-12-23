// Daty i terminy bez danych z arkuszy i bez Firebase, żeby strona startowa mogła z nich korzystać i zostać lekka (B-39).
/** Data lokalna RRRR-MM-DD (nie UTC: wieczorem w Polsce UTC to już inny dzień). */
export function dayKey(d = new Date()): string {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

/** Egzamin z matematyki 2027, termin główny (harmonogram CKE z 24.08.2026). */
export const EXAM_DATE = '2027-05-11';

export function poniedzialek(date: string): string {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(d);
}

const DAY = 86400000;
export const toDate = (d: string) => new Date(d + 'T12:00:00');
export function addDays(d: string, n: number): string {
  const x = toDate(d);
  x.setDate(x.getDate() + n);
  return dayKey(x);
}
export const diffDays = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / DAY);
/** Sobota w tym samym tygodniu albo wcześniej (dla soboty: ten sam dzień). */
function saturdayOnOrBefore(d: string): string {
  const day = toDate(d).getDay(); // 0 nd … 6 sob
  return addDays(d, -((day + 1) % 7));
}
function nextSaturday(d: string): string {
  const day = toDate(d).getDay();
  return addDays(d, (6 - day + 7) % 7);
}

/** Data po polsku, np. „sobota, 27 lutego”. */
export function dataPl(d: string, withDay = true): string {
  return toDate(d).toLocaleDateString('pl-PL', withDay ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' });
}

/** Ile dni przed egzaminem wypadają kolejne próbne (przesuwane na poprzednią sobotę). */
const PROBNE_DNI_PRZED = [73, 52, 31, 10];

/** Termin egzaminu próbnego nr `i` (od 0): idealna sobota albo, gdy ta minęła, kolejna wolna sobota. */
export function terminProbnego(examDate: string, i: number, najwczesniej: string): string {
  const date = saturdayOnOrBefore(addDays(examDate, -PROBNE_DNI_PRZED[i]));
  return date < najwczesniej ? nextSaturday(najwczesniej) : date;
}

/** Terminy próbnych u kogoś, kto zaczyna dziś. */
export function terminyProbnych(examDate: string, today: string): string[] {
  let najwczesniej = today;
  return PROBNE_DNI_PRZED.map((_, i) => {
    const date = terminProbnego(examDate, i, najwczesniej);
    najwczesniej = addDays(date, 7);
    return date;
  });
}
