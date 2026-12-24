// Karty do niezależnej walidacji metryki zadań (Learning Engine 2.0, etap 2.1). Uruchom: npx tsx scripts/walidacja.ts <katalog>
// Powstają dwie samodzielne strony HTML, bez logowania. Zadania z arkuszy próbnych są tylko w drugiej, dla walidatora.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import katex from 'katex';
import { METRYKA } from '../src/data/metryka.ts';
import { RODZINY, type RodzinaId } from '../src/data/rodziny.ts';
import { isProbny } from '../src/data/sheets.ts';
import { TEMATY, tematZadania } from '../src/data/tematy.ts';
import { DZIALY, type Dzial, type Task } from '../src/data/types.ts';
import { allTasks } from '../src/lib/daily.ts';

/** 40 zadań kontrolnych z puli ćwiczeniowej: te, przy których przypisanie było najtrudniejsze, i po jednym z rzadkich umiejętności. */
const KONTROLNE: [string, string][] = [
  ['cke-2025-maj#3', 'CKE: 79%. Czy wystarczy sprawdzenie dzielników?'],
  ['cke-2018-grudzien#17', 'Jedyne zadanie w rodzinie.'],
  ['cke-2022-czerwiec#7', 'Czy dominuje dzielenie z resztą, a nie równanie?'],
  ['cke-2025-maj#2', 'Jedna reguła, ale według CKE trudne (46%).'],
  ['cke-2025-maj#16', 'Według CKE trudne (46%), choć to zwykłe dodawanie ułamków.'],
  ['cke-2019-kwiecien#2', 'Zaokrąglanie wstecz, poziom 3 przy prostej regule.'],
  ['cke-2024-maj#7', 'Dwa zdania, dwie metody: rodzina jak w szablonie.'],
  ['cke-2025-czerwiec#4', 'Jak wyżej: 9 = 3² i ta sama podstawa.'],
  ['cke-2022-maj#8', 'CKE: 73%. Jeden krok, poziom 1.'],
  ['cke-2021-maj#7', 'CKE: 44% mimo jednego kroku.'],
  ['cke-2018-grudzien#8', 'Pierwiastek traktowany jak litera.'],
  ['cke-2017-grudzien#20', 'Dwie niewiadome w liczbach naturalnych: równanie czy wypisywanie przypadków?'],
  ['cke-2021-maj#18', 'CKE: 29%, za 2 punkty.'],
  ['cke-2025-czerwiec#11', 'Poziom 1: zapis jednej zależności.'],
  ['cke-2022-maj#7', 'Czy to wartość wyrażenia, czy własności potęg?'],
  ['cke-2022-czerwiec#14', 'Równanie z figury czy zapis wyrażenia?'],
  ['cke-2023-maj#6', '„O ile procent więcej”, a szukamy całości.'],
  ['cke-2021-maj#6', 'Zwykły procent z liczby, a według CKE bardzo trudne (34%).'],
  ['cke-2022-maj#10', 'Jedyne zadanie w tej rodzinie.'],
  ['cke-2020-lipiec#3', 'Poziom 1: zwykła obniżka o procent.'],
  ['cke-2025-maj#9', 'CKE: 83%. Najłatwiejsze zadanie z prędkością.'],
  ['cke-2025-maj#19', 'Skala i pole: proporcje czy pole figury?'],
  ['cke-2020-marzec#14', 'Cięciwa okręgu: Pitagoras czy własności figur?'],
  ['cke-2020-lipiec#14', 'Trójkąt 30°, 60°, 90°.'],
  ['cke-2024-czerwiec#11', 'Poziom 1: sam odczyt współrzędnych.'],
  ['cke-2017-grudzien#16', 'Jedyne zadanie w rodzinie.'],
  ['cke-2019-kwiecien#16', 'Diagram, ale liczy się całość z procentu.'],
  ['cke-2020-czerwiec#17', 'Wypisanie wyników, poziom 3.'],
  ['cke-2025-czerwiec#3', 'Zamiana jednostek czy dzielenie z resztą?'],
  ['cke-2021-czerwiec#6', 'Jedyne zadanie w tej rodzinie.'],
  ['cke-2019-kwiecien#14', 'Sześcian liczby: potęgi czy pierwiastki?'],
  ['cke-2019-czerwiec#5', 'Rzadka umiejętność: tylko 3 zadania w ćwiczeniach.'],
  ['cke-2021-maj#19', 'Wysokość z dwóch pól czy Pitagoras?'],
  ['cke-2022-czerwiec#13', 'Romb o kącie 60°: własności figur czy Pitagoras?'],
  ['cke-2019-czerwiec#12', 'Przystawanie trójkątów jako własności figur.'],
  ['cke-2025-czerwiec#13', 'Pole i objętość sześcianu: uznane za objętość.'],
  ['cke-2024-maj#15', 'Pole ścian ostrosłupa czy pole trójkąta?'],
  ['cke-2023-czerwiec#1', 'Diagram i ułamek z liczby. Uznane za diagramy.'],
  ['cke-2020-czerwiec#8', 'Średnia, ale dane trzeba odczytać z diagramu.'],
  ['cke-2021-czerwiec#9', 'Jedyne zadanie w tej rodzinie.'],
];
/** Zadania, w których metadane mają inną umiejętność niż temat widoczny w aplikacji. Ta sama lista co INNA_NIZ_TEMAT w testach. */
const INNE = allTasks().filter((p) => METRYKA[p.key].skillId !== tematZadania(p.task)!.id).map((p) => p.key);
/** Rodziny, które mają zadania tylko w próbnych: po jednym do sprawdzenia przez walidatora. */
const TYLKO_PROBNE = (Object.keys(RODZINY) as RodzinaId[]).flatMap((f) => {
  const z = allTasks().filter((p) => METRYKA[p.key].familyId === f);
  return z.length && z.every((p) => isProbny(p.sheet.id)) ? [z[0].key] : [];
});

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tex = (s: string) => s.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((x) => (x.startsWith('$')
  ? katex.renderToString(x.replace(/^\$+|\$+$/g, ''), { output: 'mathml', displayMode: x.startsWith('$$'), throwOnError: false, strict: 'ignore' }) : esc(x))).join('');
const p = (s: string) => `<p>${tex(s)}</p>`;
const opcje = (o: { label: string; text: string }[]) => `<ul class="op">${o.map((x) => `<li><b>${x.label}</b> <span>${tex(x.text)}</span></li>`).join('')}</ul>`;

function tresc(t: Task): string {
  if (t.figure && !t.figure.src.trim().startsWith('<svg')) throw new Error(`Rysunek spoza danych: ${t.id}`);
  return [
    ...t.intro.map(p),
    t.figure ? `<figure role="img" aria-label="${esc(t.figure.alt)}" style="max-width:${t.figure.width ?? 520}px">${t.figure.src}</figure>` : '',
    t.table ? `<div class="scroll"><table><thead><tr>${t.table.head.map((h) => `<th>${tex(h)}</th>`).join('')}</tr></thead><tbody>${t.table.rows.map((r) => `<tr>${r.map((c) => `<td>${tex(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '',
    p(t.instruction),
    t.kind === 'choice' ? (t.stem ? p(t.stem) : '') + opcje(t.options) : '',
    t.kind === 'truefalse' ? `<ul class="op">${t.statements.map((s) => `<li><b>P / F</b> <span>${tex(s.text)}</span></li>`).join('')}</ul>` : '',
    t.kind === 'pair' ? t.pairs.map((x) => p(x.text) + opcje(x.options)).join('') : '',
  ].join('');
}
function rozwiazanie(t: Task): string {
  const kroki = (k: string[]) => `<ol>${k.map((x) => `<li>${tex(x)}</li>`).join('')}</ol>`;
  if (t.kind === 'open') return `<p><b>Wynik:</b> ${tex(t.finalAnswer)}</p>` + t.solutions.map((s) => `<p><b>${esc(s.label)}</b></p>${kroki(s.steps)}`).join('');
  const odp = t.kind === 'choice' ? t.answer : t.kind === 'truefalse' ? t.statements.map((s) => s.answer).join(', ') : t.pairs.map((s) => s.answer).join(', ');
  return `<p><b>Odpowiedź:</b> ${odp}</p>` + kroki(t.explanation);
}

const nazwy = Object.fromEntries(Object.values(TEMATY).flat().map((t) => [t.id, t.nazwa]));
function karta(key: string, tryb: 'pelna' | 'spor', uwaga?: string) {
  const z = allTasks().find((x) => x.key === key);
  if (!z) throw new Error(`Nie ma zadania ${key}`);
  const m = METRYKA[key], r = RODZINY[m.familyId], temat = tematZadania(z.task)!.id;
  return {
    key, tryb, arkusz: `${z.sheet.name}, zadanie ${z.task.number}`, pkt: z.task.points, typ: z.task.kind === 'open' ? 'otwarte' : 'zamknięte',
    tresc: tresc(z.task), rozw: rozwiazanie(z.task), skill: m.skillId, rodzina: r.nazwa, metoda: r.metoda, poziom: m.trudnosc, cke: m.wykonanie ?? null, uwaga: uwaga ?? '',
    // Kolejność alfabetyczna, żeby układ nie podpowiadał, który wybór jest mój.
    pary: tryb === 'spor' ? [m.skillId, temat].sort((a, b) => nazwy[a].localeCompare(nazwy[b], 'pl')) : [], temat,
  };
}

const glowna = [...KONTROLNE.map(([k, u]) => karta(k, 'pelna', u)), ...INNE.filter((k) => !isProbny(k.split('#')[0])).map((k) => karta(k, 'spor'))];
const probne = [...INNE.filter((k) => isProbny(k.split('#')[0])).map((k) => karta(k, 'spor')), ...TYLKO_PROBNE.map((k) => karta(k, 'pelna', 'Rodzina ma zadania tylko w arkuszach próbnych.'))];

const sprawdz = (w: boolean, co: string) => { if (!w) throw new Error(co); };
sprawdz(KONTROLNE.length === 40 && INNE.length === 21, 'Miało być 40 zadań kontrolnych i 21 zmienionych przypisań');
sprawdz(glowna.every((k) => !isProbny(k.key.split('#')[0])), 'Zadanie z puli próbnej na głównej stronie');
sprawdz(probne.every((k) => isProbny(k.key.split('#')[0])), 'Zadanie ćwiczeniowe na stronie próbnej');
const klucze = [...glowna, ...probne].map((k) => k.key);
const powtorzone = klucze.filter((k, i) => klucze.indexOf(k) !== i);
sprawdz(powtorzone.length === 0, `Zadania powtórzone: ${powtorzone.join(', ')}`);

const dzialy = (Object.entries(TEMATY) as [Dzial, { id: string; nazwa: string }[]][]).map(([d, t]) => [DZIALY[d], t.map((x) => [x.id, x.nazwa])]);
const szablon = readFileSync(new URL('./walidacja.html', import.meta.url), 'utf8');
const strona = (karty: unknown[], id: string, tytul: string, wstep: string) => szablon
  .replaceAll('%TYTUL%', () => tytul).replace('%WSTEP%', () => wstep)
  .replace('%DANE%', () => JSON.stringify({ id, karty, dzialy }).replace(/</g, '\\u003c'));
const kat = process.argv[2] ?? 'walidacja';
mkdirSync(`${kat}/glowna`, { recursive: true });
mkdirSync(`${kat}/probne`, { recursive: true });
writeFileSync(`${kat}/glowna/index.html`, strona(glowna, 'glowna', 'Walidacja zadań E8', `<p>40 zadań kontrolnych i ${glowna.length - 40} spornych. Wszystkie są z arkuszy do ćwiczeń, żadne z próbnych.</p>`));
writeFileSync(`${kat}/probne/index.html`, strona(probne, 'probne', 'Walidacja zadań z próbnych', '<p class="uwaga"><b>Tylko dla walidatora. Nie pokazuj uczniowi.</b> Są tu zadania z arkuszy, które uczeń ma zobaczyć pierwszy raz na próbnym egzaminie.</p>'));
const ile = (n: number) => KONTROLNE.filter(([k]) => METRYKA[k].trudnosc === n).length;
console.log(`kontrolne: umiejętności ${new Set(KONTROLNE.map(([k]) => METRYKA[k].skillId)).size}, rodziny ${new Set(KONTROLNE.map(([k]) => METRYKA[k].familyId)).size}, poziomy 1/2/3: ${ile(1)}/${ile(2)}/${ile(3)}, z CKE ${KONTROLNE.filter(([k]) => METRYKA[k].wykonanie !== undefined).length}`);
console.log(`główna: ${glowna.length}, próbne: ${probne.length} (${probne.map((k) => k.key).join(', ')})`);
