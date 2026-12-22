// Moduł testowy oceny AI (B-23). Domyślnie wyłączony poza komputerem programisty, patrz TEST_AI w App.tsx.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Topbar } from '../components/Brand';
import { FigureView } from '../components/TaskView';
import { Tex } from '../components/Tex';
import { SHEETS, getSheet } from '../data/sheets';
import type { OpenTask } from '../data/types';
import { compressImage, gradeOpen } from '../lib/aiClient';
import { normalizeForAI } from '../lib/mathInput';
import {
  AKCEPTACJA, doCsv, podsumuj, porownaj, zapiszWynik, zKopii,
  type OcenaCzlowieka, type Podsumowanie, type Porownanie, type Probka, type WynikAI,
} from '../lib/testAi';
import { usunProbke, wczytajProbki, zapiszProbki } from '../lib/testAiBaza';

const OPIS: Record<Porownanie, { tekst: string; klasa: string }> = {
  zgodne: { tekst: 'zgodne', klasa: 'badge-ok' },
  zawyzone: { tekst: 'AI dało za dużo', klasa: 'badge-bad' },
  zanizone: { tekst: 'AI dało za mało', klasa: 'badge-mid' },
  odrzucone: { tekst: 'AI nie odczytało', klasa: 'badge-mid' },
};

const zadanie = (sheetId: string, n: number) =>
  getSheet(sheetId)?.tasks.find((t): t is OpenTask => t.number === n && t.kind === 'open');

function pobierz(nazwa: string, tresc: string, typ: string) {
  const url = URL.createObjectURL(new Blob([tresc], { type: typ }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nazwa;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function KartaModelu({ s }: { s: Podsumowanie }) {
  const pct = (n: number) => (s.probki ? Math.round((n / s.probki) * 100) : 0);
  return (
    <div className="card">
      <div className="kafel-top">
        <strong style={{ overflowWrap: 'anywhere' }}>{s.provider}</strong>
        <span className={`pill ${s.spelnia ? 'badge-ok' : 'badge-mid'}`}>
          {s.spelnia ? 'spełnia próg' : s.probki < AKCEPTACJA.probki ? `${s.probki} z ${AKCEPTACJA.probki} próbek` : 'poniżej progu'}
        </span>
      </div>
      <div className="trend-line">{pct(s.zgodne)}% zgodnych</div>
      <ul className="expl">
        <li>za dużo punktów: {s.zawyzone} ({pct(s.zawyzone)}%)</li>
        <li>za mało punktów: {s.zanizone} ({pct(s.zanizone)}%)</li>
        <li>nie odczytało: {s.odrzucone}</li>
        <li>zły odczyt kartki: {s.zlyOdczyt}</li>
        <li>powtarzalność: {s.powtorzone ? `${s.powtarzalne} z ${s.powtorzone} tak samo` : 'brak powtórek'}</li>
        <li>średni czas: {(s.sredniCzasMs / 1000).toFixed(1).replace('.', ',')} s</li>
      </ul>
    </div>
  );
}

function Wynik({ w, p, onOdczyt }: { w: WynikAI; p: Probka; onOdczyt: () => void }) {
  const por = p.czlowiek === undefined ? null : OPIS[porownaj(p.czlowiek, w)];
  return (
    <div className="feedback info">
      <div className="kafel-top">
        <strong>AI: {w.wrongTask ? 'inne zadanie' : w.unreadable ? 'nieczytelne' : `${w.points}/${p.maxPoints} pkt`}{w.cropped ? ' (kadr może być ucięty)' : ''}</strong>
        {por && <span className={`pill ${por.klasa}`}>{por.tekst}</span>}
      </div>
      <div style={{ fontSize: 13, overflowWrap: 'anywhere' }}>{w.provider} · {(w.ms / 1000).toFixed(1).replace('.', ',')} s</div>
      <div className="label" style={{ marginTop: 10 }}>Co AI odczytało</div>
      <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{w.transcription || 'nic'}</div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
        <input type="checkbox" checked={Boolean(w.zlyOdczyt)} onChange={onOdczyt} /> AI źle przepisało kartkę
      </label>
      <ul className="expl">
        {w.criteria.map((c, i) => (
          <li key={i}>{c.met ? '✓' : '✗'} {c.description}{c.comment ? `: ${c.comment}` : ''}</li>
        ))}
      </ul>
      {w.feedback && <p>{w.feedback}</p>}
    </div>
  );
}

function KartaProbki({ p, busy, blad, onCzlowiek, onOcen, onUsun, onOdczyt }: {
  p: Probka;
  busy: boolean;
  blad?: string;
  onCzlowiek: (o: OcenaCzlowieka) => void;
  onOcen: () => void;
  onUsun: () => void;
  onOdczyt: (i: number) => void;
}) {
  const zablokowane = p.wyniki.length > 0 || busy;
  const opcje: OcenaCzlowieka[] = [...Array.from({ length: p.maxPoints + 1 }, (_, i) => i), 'nieczytelne'];
  return (
    <article className="task">
      <div className="task-head">
        <h3 className="task-no">{getSheet(p.sheetId)?.name ?? p.sheetId}, zadanie {p.taskNumber}</h3>
        <button type="button" className="link-btn" onClick={onUsun} disabled={busy}>Usuń</button>
      </div>
      <div className="grid-2">
        <div>
          {p.image && (
            <a href={p.image} download={`probka-${p.id}.jpg`} title="Pobierz zdjęcie">
              <img src={p.image} alt="Rozwiązanie z kartki" style={{ borderRadius: 12, border: '1px solid var(--line)', maxHeight: 480 }} />
            </a>
          )}
          {p.text && <div className="preview" style={{ whiteSpace: 'pre-wrap' }}>{p.text}</div>}
        </div>
        <div>
          <div className="label" style={{ marginBottom: 8 }}>Ile punktów Ty byś dał?</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {opcje.map((o) => (
              <button
                key={o}
                type="button"
                className={`opt ${p.czlowiek === o ? 'sel' : ''}`}
                aria-pressed={p.czlowiek === o}
                disabled={zablokowane}
                onClick={() => onCzlowiek(o)}
              >
                {o === 'nieczytelne' ? 'nie da się ocenić' : o}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" disabled={p.czlowiek === undefined || busy} onClick={onOcen}>
            {busy ? 'Sprawdzam…' : p.wyniki.length ? 'Oceń ponownie' : 'Oceń'}
          </button>
          {p.czlowiek === undefined && <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>Najpierw wybierz swoje punkty.</p>}
          {blad && <div className="feedback bad" role="alert">{blad}</div>}
          {p.wyniki.map((w, i) => <Wynik key={i} w={w} p={p} onOdczyt={() => onOdczyt(i)} />)}
        </div>
      </div>
    </article>
  );
}

export default function TestAI() {
  const [sheetId, setSheetId] = useState(SHEETS[0].id);
  const otwarte = useMemo(() => (getSheet(sheetId)?.tasks ?? []).filter((t): t is OpenTask => t.kind === 'open'), [sheetId]);
  const [nr, setNr] = useState(otwarte[0].number);
  const task = zadanie(sheetId, nr) ?? otwarte[0];
  const [text, setText] = useState('');
  const [model, setModel] = useState('');
  const [probki, setProbki] = useState<Probka[]>([]);
  const ref = useRef<Probka[]>([]);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [bledy, setBledy] = useState<Record<string, string | undefined>>({});
  const [info, setInfo] = useState<string | null>(null);
  const plik = useRef<HTMLInputElement>(null);
  const kopia = useRef<HTMLInputElement>(null);

  const ustaw = useCallback((p: Probka[]) => { ref.current = p; setProbki(p); }, []);
  const nieZapisano = useCallback(() => setInfo('Nie udało się zapisać w tej przeglądarce. Pobierz kopię zapasową, zanim zamkniesz stronę.'), []);

  useEffect(() => {
    wczytajProbki().then(ustaw, () => setInfo('Nie udało się wczytać próbek z tej przeglądarki.'));
  }, [ustaw]);

  const dodaj = useCallback((nowe: { image?: string; text?: string }[]) => {
    const p = nowe.map((n): Probka => ({
      id: crypto.randomUUID(), created: new Date().toISOString(), sheetId, taskNumber: task.number, maxPoints: task.points, wyniki: [], ...n,
    }));
    ustaw([...p, ...ref.current]);
    zapiszProbki(p).catch(nieZapisano);
  }, [sheetId, task, ustaw, nieZapisano]);

  const dodajPliki = useCallback(async (files: File[]) => {
    setInfo(null);
    const zdjecia: { image: string }[] = [];
    const zle: string[] = [];
    for (const f of files) {
      try {
        zdjecia.push({ image: await compressImage(f) }); // to samo zmniejszanie co w aplikacji
      } catch {
        zle.push(f.name);
      }
    }
    if (zdjecia.length) dodaj(zdjecia);
    if (zle.length) setInfo(`Nie udało się wczytać: ${zle.join(', ')}. Użyj JPG lub PNG.`);
  }, [dodaj]);

  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].filter((x) => x.type.startsWith('image/'));
      if (!f.length) return;
      e.preventDefault();
      void dodajPliki(f);
    };
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  }, [dodajPliki]);

  const zmien = (id: string, f: (p: Probka) => Probka) => {
    const nowa = ref.current.map((p) => (p.id === id ? f(p) : p));
    ustaw(nowa);
    const p = nowa.find((x) => x.id === id);
    if (p) zapiszProbki([p]).catch(nieZapisano);
  };

  const ocen = async (id: string) => {
    const p = ref.current.find((x) => x.id === id);
    if (!p || p.czlowiek === undefined) return;
    setBusy((b) => ({ ...b, [id]: true }));
    setBledy((b) => ({ ...b, [id]: undefined }));
    const t0 = performance.now();
    const chce = model.trim();
    try {
      const r = await gradeOpen(
        { sheetId: p.sheetId, taskNumber: p.taskNumber, image: p.image, text: p.text ? normalizeForAI(p.text) : undefined },
        chce || undefined,
      );
      if (r.demo) throw new Error('Serwer nie ma klucza AI, więc nic nie oceniono. Otwórz podgląd gałęzi firebase.');
      const ms = Math.round(performance.now() - t0);
      zmien(id, (x) => ({ ...x, wyniki: [...x.wyniki, zapiszWynik(r, ms, new Date().toISOString())] }));
      if (chce && !r.provider.startsWith(chce)) setInfo(`Serwer użył modelu ${r.provider} zamiast ${chce}. Wybór modelu wymaga AI_COMPARE=1 w Vercel.`);
    } catch (e) {
      setBledy((b) => ({ ...b, [id]: (e as Error).message }));
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  };

  const gotowe = probki.filter((p) => p.czlowiek !== undefined && !p.wyniki.length && !busy[p.id]);
  const trwa = Object.values(busy).some(Boolean);
  const ocenWszystkie = async () => {
    const kolejka = gotowe.map((p) => p.id);
    await Promise.all(Array.from({ length: 3 }, async () => {
      for (let id = kolejka.shift(); id; id = kolejka.shift()) await ocen(id);
    }));
  };

  const wczytajKopie = async (f: File | undefined) => {
    if (!f) return;
    try {
      const nowe = zKopii(await f.text());
      const ids = new Set(nowe.map((p) => p.id));
      ustaw([...nowe, ...ref.current.filter((p) => !ids.has(p.id))].sort((a, b) => b.created.localeCompare(a.created)));
      await zapiszProbki(nowe);
      setInfo(`Wczytano próbki: ${nowe.length}.`);
    } catch {
      setInfo('Nie udało się wczytać kopii. Wybierz plik pobrany przyciskiem „Kopia zapasowa”.');
    }
  };

  const wyczyscOceny = () => {
    if (!confirm('Usunąć wszystkie oceny AI? Próbki i Twoje punkty zostaną.')) return;
    const p = ref.current.map((x) => ({ ...x, wyniki: [] }));
    ustaw(p);
    zapiszProbki(p).catch(nieZapisano);
  };

  const podsumowania = podsumuj(probki);

  return (
    <>
      <Topbar links={[{ to: '/test-ai', label: 'Test oceny AI' }]} />
      <main className="wrap" style={{ paddingTop: 24, paddingBottom: 60 }}>
        <h1 style={{ marginBottom: 8 }}>Test oceny AI</h1>
        <p className="muted" style={{ maxWidth: 680, lineHeight: 1.5 }}>
          Dodaj rozwiązanie, wpisz swoje punkty, potem sprawdź, ile da AI. Cel: {AKCEPTACJA.probki} próbek,
          co najmniej {AKCEPTACJA.zgodnosc * 100}% zgodnych i najwyżej {AKCEPTACJA.zawyzone * 100}% z zawyżonymi punktami.
        </p>

        {info && <div className="feedback info" role="status" style={{ marginBottom: 16 }}>{info}</div>}

        {podsumowania.length > 0 && (
          <section className="grid-3" style={{ marginBottom: 20 }} aria-label="Podsumowanie">
            {podsumowania.map((s) => <KartaModelu key={s.provider} s={s} />)}
          </section>
        )}

        <section
          className="task"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); void dodajPliki([...e.dataTransfer.files]); }}
        >
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <label className="field">Arkusz
              <select value={sheetId} onChange={(e) => {
                setSheetId(e.target.value);
                const t = getSheet(e.target.value)?.tasks.find((x) => x.kind === 'open');
                if (t) setNr(t.number);
              }}>
                {SHEETS.filter((s) => s.tasks.some((t) => t.kind === 'open')).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
            <label className="field">Zadanie otwarte
              <select value={task.number} onChange={(e) => setNr(Number(e.target.value))}>
                {otwarte.map((t) => <option key={t.number} value={t.number}>{t.number}. {t.skill ?? ''} (0–{t.points} pkt)</option>)}
              </select>
            </label>
          </div>
          <div className="grid-2">
            <div>
              {task.intro.map((x, i) => <Tex key={i} as="p">{x}</Tex>)}
              {task.figure && <FigureView f={task.figure} />}
              {task.table && (
                <div className="table-wrap"><table className="data-table">
                  <thead><tr>{task.table.head.map((h, i) => <th key={i}><Tex>{h}</Tex></th>)}</tr></thead>
                  <tbody>{task.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Tex>{c}</Tex></td>)}</tr>)}</tbody>
                </table></div>
              )}
              <Tex as="p">{task.instruction}</Tex>
              <details className="details-more" key={task.id}>
                <summary>Kryteria i rozwiązanie</summary>
                <p><strong>Wynik: {task.finalAnswer}</strong></p>
                <ul className="expl">{task.grading.map((g, i) => <li key={i}><strong>{g.points} pkt:</strong> <Tex>{g.description}</Tex></li>)}</ul>
                {task.solutions.map((s) => (
                  <div key={s.label}>
                    <div className="label" style={{ marginTop: 10 }}>{s.label}</div>
                    <ol className="expl">{s.steps.map((x, i) => <li key={i}><Tex>{x}</Tex></li>)}</ol>
                  </div>
                ))}
              </details>
            </div>
            <div>
              <div className="demo-cta" style={{ borderRadius: 14, padding: 20, textAlign: 'center', marginTop: 0 }}>
                <p><strong>Wklej zdjęcie (Ctrl+V)</strong> albo upuść pliki tutaj</p>
                <button type="button" className="btn btn-dark" onClick={() => plik.current?.click()}>Wybierz zdjęcia</button>
                <input ref={plik} type="file" accept="image/*" multiple hidden onChange={(e) => { void dodajPliki([...(e.target.files ?? [])]); e.target.value = ''; }} />
              </div>
              <label className="field" style={{ marginTop: 14 }}>Albo wpisz rozwiązanie
                <textarea className="answer-box" value={text} onChange={(e) => setText(e.target.value)} />
              </label>
              <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} disabled={!text.trim()} onClick={() => { dodaj([{ text: text.trim() }]); setText(''); }}>
                Dodaj wpisane
              </button>
            </div>
          </div>
        </section>

        <section className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
            <label className="field" style={{ flex: '1 1 260px' }}>Model (puste = ustawiony na serwerze)
              <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="openrouter:nazwa-modelu" />
            </label>
            <button type="button" className="btn btn-primary" disabled={!gotowe.length || trwa} onClick={() => void ocenWszystkie()}>Oceń nowe ({gotowe.length})</button>
            <button type="button" className="btn btn-ghost" disabled={!podsumowania.length} onClick={() => pobierz('test-ai.csv', '\ufeff' + doCsv(probki), 'text/csv')}>Pobierz CSV</button>
            <button type="button" className="btn btn-ghost" disabled={!probki.length} onClick={() => pobierz('test-ai-kopia.json', JSON.stringify(probki), 'application/json')}>Kopia zapasowa</button>
            <button type="button" className="btn btn-ghost" onClick={() => kopia.current?.click()}>Wczytaj kopię</button>
            <input ref={kopia} type="file" accept="application/json,.json" hidden onChange={(e) => { void wczytajKopie(e.target.files?.[0]); e.target.value = ''; }} />
            <button type="button" className="btn btn-ghost" disabled={!podsumowania.length || trwa} onClick={wyczyscOceny}>Wyczyść oceny AI</button>
          </div>
          <p className="demo-note">Próbki są tylko w tej przeglądarce i pod tym adresem. Liczy się pierwsza ocena każdej próbki, kolejne sprawdzają powtarzalność.</p>
        </section>

        {probki.length === 0 && <p className="muted">Nie ma jeszcze próbek. Dodaj też rozwiązania błędne i urwane w połowie.</p>}
        {probki.map((p) => (
          <KartaProbki
            key={p.id}
            p={p}
            busy={Boolean(busy[p.id])}
            blad={bledy[p.id]}
            onCzlowiek={(o) => zmien(p.id, (x) => ({ ...x, czlowiek: o }))}
            onOcen={() => void ocen(p.id)}
            onOdczyt={(i) => zmien(p.id, (x) => ({ ...x, wyniki: x.wyniki.map((w, j) => (j === i ? { ...w, zlyOdczyt: !w.zlyOdczyt } : w)) }))}
            onUsun={() => {
              if (!confirm('Usunąć tę próbkę?')) return;
              ustaw(ref.current.filter((x) => x.id !== p.id));
              usunProbke(p.id).catch(nieZapisano);
            }}
          />
        ))}
      </main>
    </>
  );
}
