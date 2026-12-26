import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { Task } from '../../data/types';
import { KLAWISZE, KLAWISZE_DZIALU, MAX_TEKST, pusty, stronaLiter, SYMBOLE, wyrazeniaZTresci, ZNAKI_W_TEKSCIE, type Klawisz, type PodpowiedzZadania, type WierszObliczen } from '../../lib/brudnopis';
import { lineToTex } from '../../lib/mathInput';
import { lacznik, maSlowa } from '../../lib/zapisRozwiazania';
import { FigureView, TableView } from '../WidokZadania';
import { Tex } from '../Tex';
import { aktywuj, kursorWMiejscu, nowePole, pokaz, pokazane, type Pole } from './pole';
import './brudnopis.css';

interface Wiersz extends WierszObliczen { id: number }
interface Stan { wiersze: Wiersz[]; aktywny: number }
const MAX_WIERSZY = 60;
const MAX_KROKOW = 200;

const doZapisu = (w: Wiersz[]): WierszObliczen[] => w.map(({ tex, podpis }) => ({ tex, ...(podpis?.trim() && { podpis: podpis.trim() }) }));

/** Klawisz nie zabiera kursora z wiersza. */
const bezFokusu = (e: PointerEvent) => e.preventDefault();

function Klaw({ k, onKlik, klasa = '' }: { k: Pick<Klawisz, 'opis'> & { znak: ReactNode }; onKlik: () => void; klasa?: string }) {
  return <button type="button" className={`bk ${klasa}`} aria-label={k.opis} onPointerDown={bezFokusu} onClick={onKlik}>{k.znak}</button>;
}

/** Tekst w wierszu: krótki podpis przed obliczeniem albo całe zdania (B-62). Jedyne miejsce, w którym celowo otwiera się zwykła klawiatura telefonu. */
function TekstWiersza({ w, edycja, onEdycja, onZmiana, onKoniec }: { w: Wiersz; edycja: boolean; onEdycja: () => void; onZmiana: (t: string) => void; onKoniec: () => void }) {
  const pole = useRef<HTMLTextAreaElement>(null);
  const tekst = w.podpis ?? '';
  useLayoutEffect(() => {
    const p = pole.current;
    if (!p) return;
    p.style.height = '0';
    p.style.height = `${p.scrollHeight}px`;
    p.scrollIntoView?.({ block: 'nearest' });
  }, [tekst, edycja]);
  if (!edycja) return tekst ? <button type="button" className="b-podpis b-tekst" aria-label={`Tekst: ${tekst}. Zmień`} onClick={onEdycja}><span>{tekst}{lacznik(w)}</span></button> : null;
  return (
    <textarea
      ref={pole}
      className="b-podpis-pole b-tekst-pole"
      aria-label="Tekst w wierszu"
      placeholder="Pisz zwykłym tekstem"
      rows={1}
      value={tekst}
      maxLength={MAX_TEKST}
      autoFocus
      lang="pl"
      enterKeyHint="enter"
      onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
      onChange={(e) => onZmiana(e.target.value)}
      onBlur={onKoniec}
    />
  );
}

/** Jeden wiersz obliczeń to jedno pole MathLive, a przed nim nieobowiązkowy podpis. */
function PoleWiersza({ w, numer, podpis, klasa, onPole, onTekst, onAktywny, onWyjscie }: {
  w: Wiersz;
  numer: number;
  podpis: ReactNode;
  klasa: string;
  onPole: (id: number, p: Pole | null) => void;
  onTekst: (id: number, tex: string) => void;
  onAktywny: (id: number) => void;
  onWyjscie: (id: number, o: -1 | 1) => void;
}) {
  const div = useRef<HTMLDivElement>(null);
  const pole = useRef<Pole | null>(null);
  const zdarzenia = useRef({ onTekst, onAktywny, onWyjscie });
  useEffect(() => { zdarzenia.current = { onTekst, onAktywny, onWyjscie }; });

  useLayoutEffect(() => {
    const mf = nowePole(div.current!, w.tex, `Wiersz ${numer}`);
    pole.current = mf;
    const wpis = () => { pokazane.set(mf, mf.value); zdarzenia.current.onTekst(w.id, mf.value); };
    const fokus = () => zdarzenia.current.onAktywny(w.id);
    const wyjscie = (e: Event) => {
      e.preventDefault();
      const d = (e as CustomEvent<{ direction: string }>).detail.direction;
      if (d === 'upward') zdarzenia.current.onWyjscie(w.id, -1);
      if (d === 'downward') zdarzenia.current.onWyjscie(w.id, 1);
    };
    mf.addEventListener('input', wpis);
    mf.addEventListener('focusin', fokus);
    mf.addEventListener('move-out', wyjscie);
    onPole(w.id, mf);
    return () => { onPole(w.id, null); mf.remove(); pole.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w.id]);

  useLayoutEffect(() => {
    if (pole.current) pokaz(pole.current, w.tex);
  }, [w.tex]);

  // Dotknięcie obsługujemy sami, przed MathLive: przesunięcie palcem ma przewijać kartkę, a nie zaznaczać.
  const start = useRef<{ x: number; y: number } | null>(null);
  return (
    <div className={`b-wiersz${klasa}`}>
    {podpis}
    <div
      ref={div}
      className="b-pole"
      onPointerDownCapture={(e) => { start.current = { x: e.clientX, y: e.clientY }; e.stopPropagation(); if (e.pointerType === 'mouse') e.preventDefault(); }}
      onClickCapture={(e) => {
        const s = start.current;
        start.current = null;
        if (!s || !pole.current || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12) return;
        aktywuj(pole.current);
        kursorWMiejscu(pole.current, e.clientX, e.clientY);
        zdarzenia.current.onAktywny(w.id);
      }}
    />
    </div>
  );
}

/** Zdania P/F, luki i odpowiedzi do przeczytania. Odpowiada się nadal w zadaniu, nie tutaj. */
function DoOdpowiedzi({ task }: { task: Task }) {
  const opcje = (o: { label: string; text: string }[]) => <ul className="b-opcje">{o.map((x) => <li key={x.label}><strong>{x.label}</strong><Tex>{x.text}</Tex></li>)}</ul>;
  if (task.kind === 'choice') return opcje(task.options);
  if (task.kind === 'truefalse') return <ol className="b-zdania">{task.statements.map((z, i) => <li key={i}><Tex>{z.text}</Tex></li>)}</ol>;
  if (task.kind === 'pair') return <>{task.pairs.map((l, i) => <div key={i} className="b-luka"><Tex as="p">{l.text.replace('___', '…')}</Tex>{opcje(l.options)}</div>)}</>;
  return null;
}

/** Przy pisaniu skrót zadania, przy czytaniu całe zadanie w tej samej kolejności co na jego stronie. */
function Tresc({ task, czyta, onCzytaj, onWstaw }: { task: Task; czyta: boolean; onCzytaj: () => void; onWstaw: (tex: string) => void }) {
  const wyrazenia = useMemo(() => wyrazeniaZTresci(task), [task]);
  const intro = task.intro.map((p, i) => <Tex key={i} as="p">{p}</Tex>);
  const stem = task.kind === 'choice' && task.stem ? <Tex as="p">{task.stem}</Tex> : null;
  const instrukcja = <Tex as="p">{task.instruction}</Tex>;
  if (czyta) {
    return (
      <section className="b-tresc b-cala" aria-label="Treść zadania" tabIndex={0}>
        {intro}
        {task.figure && <FigureView f={task.figure} />}
        {task.table && <TableView table={task.table} />}
        {instrukcja}
        {stem}
        <DoOdpowiedzi task={task} />
      </section>
    );
  }
  const klasa = `b-tresc${wyrazenia.length ? '' : ' b-bez-wyrazen'}${task.figure ? ' b-z-figura' : ''}`;
  return (
    <section className={klasa} aria-label="Treść zadania" onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) onCzytaj(); }}>
      {task.figure && <div className="b-figura"><FigureView f={task.figure} /></div>}
      {wyrazenia.length === 0 && <div className="b-skrot">{intro}{task.kind !== 'choice' && instrukcja}{stem}</div>}
      <div className="b-wyrazenia">
        {wyrazenia.map((w) => (
          <button key={w} type="button" className="b-wstaw" onPointerDown={bezFokusu} onClick={() => onWstaw(w)}>
            <span className="b-wzor"><Tex>{`$${w}$`}</Tex></span><span className="b-plus">+ Wstaw</span>
          </button>
        ))}
        <button type="button" className="b-rozwin" onPointerDown={bezFokusu} onClick={onCzytaj}>Całe zadanie ▾</button>
      </div>
    </section>
  );
}

const UlamekIkona = <span className="b-ulamek" aria-hidden="true"><i /><i /></span>;

/**
 * Pełnoekranowy edytor. Niczego nie liczy, nie sprawdza i nie wysyła: zapisuje tylko to, co wpisał uczeń.
 * Dwa konteksty: prywatny brudnopis w zadaniach zamkniętych i rozwiązanie w otwartych (B-62), które ocenia się dopiero po oddaniu na stronie zadania.
 */
export default function Brudnopis({ task, poczatek, podpowiedz, onZmiana, onZamknij }: {
  task: Task;
  poczatek: WierszObliczen[];
  podpowiedz?: PodpowiedzZadania;
  onZmiana: (wiersze: WierszObliczen[]) => void;
  onZamknij: () => void;
}) {
  const rozwiazanie = task.kind === 'open';
  const nazwa = rozwiazanie ? 'Twoje rozwiązanie' : 'Brudnopis';
  const nastepny = useRef(1);
  const nowy = (tex = '', podpis?: string): Wiersz => ({ id: nastepny.current++, tex, ...(podpis && { podpis }) });
  const [stan, setStan] = useState<Stan>(() => {
    const wiersze = (poczatek.length ? poczatek : [{ tex: '' }]).map((t) => nowy(t.tex, t.podpis));
    return { wiersze, aktywny: wiersze[wiersze.length - 1].id };
  });
  // Obsługa zdarzeń czyta zawsze najnowszy stan: szybkie dotknięcia nie czekają na przerysowanie.
  const teraz = useRef(stan);
  const wstecz = useRef<Stan[]>([]);
  const naprzod = useRef<Stan[]>([]);
  const [kroki, setKroki] = useState({ wstecz: 0, naprzod: 0 });
  const policzKroki = useCallback(() => setKroki({ wstecz: wstecz.current.length, naprzod: naprzod.current.length }), []);
  const [widacPodpowiedz, setWidacPodpowiedz] = useState(podpowiedz?.otwarta ?? false);
  const [strona, setStrona] = useState<'cyfry' | 'symbole' | 'litery'>('cyfry');
  const [czyta, setCzyta] = useState(false); // czytanie: całe zadanie zamiast klawiatury
  const [menu, setMenu] = useState<'nie' | 'tak' | 'pyta'>('nie');
  const [wSrodku, setWSrodku] = useState(false);
  const [podpisywany, setPodpisywany] = useState<number | null>(null);
  const przedPodpisem = useRef<Stan | null>(null);
  const pola = useRef(new Map<number, Pole>());
  const panel = useRef<HTMLDivElement>(null);

  const ustaw = useCallback((s: Stan) => { teraz.current = s; setStan(s); }, []);
  const zmien = useCallback((s: Stan) => {
    wstecz.current = [...wstecz.current, teraz.current].slice(-MAX_KROKOW);
    naprzod.current = [];
    ustaw(s);
    policzKroki();
  }, [ustaw, policzKroki]);

  const zapis = useRef(onZmiana);
  useEffect(() => { zapis.current = onZmiana; });
  useEffect(() => { zapis.current(doZapisu(stan.wiersze)); }, [stan.wiersze]);

  // Zamknięcie zaraz po wpisaniu znaku: zgłoszenie z MathLive już nie dojdzie, więc bierzemy treść prosto z pól.
  useLayoutEffect(() => {
    const p = pola.current;
    return () => {
      const s = teraz.current;
      const wiersze = s.wiersze.map((w) => ({ ...w, tex: p.get(w.id)?.value ?? w.tex }));
      if (wiersze.some((w, i) => w.tex !== s.wiersze[i].tex)) { teraz.current = { ...s, wiersze }; zapis.current(doZapisu(wiersze)); }
    };
  }, []);

  /** W ułamku, potędze albo pierwiastku strzałka w prawo wychodzi na zewnątrz, więc wtedy ją wyróżniamy. */
  const sprawdzMiejsce = useCallback(() => {
    const p = pola.current.get(teraz.current.aktywny);
    setWSrodku(Boolean(p && (p.getElementInfo(Math.max(0, p.position))?.depth ?? 0) > 1));
  }, []);

  const onPole = useCallback((id: number, p: Pole | null) => { if (p) pola.current.set(id, p); else pola.current.delete(id); }, []);
  const onTekst = useCallback((id: number, tex: string) => {
    const s = teraz.current;
    if (s.wiersze.find((w) => w.id === id)?.tex === tex) return;
    // MathLive zgłasza wpisany znak z opóźnieniem, czasem już po Enterze. Aktywny wiersz ustala fokus, a nie to zdarzenie,
    // inaczej następny wiersz trafiłby w złe miejsce.
    zmien({ ...s, wiersze: s.wiersze.map((w) => (w.id === id ? { ...w, tex } : w)) });
  }, [zmien]);
  const onAktywny = useCallback((id: number) => { if (teraz.current.aktywny !== id) ustaw({ ...teraz.current, aktywny: id }); requestAnimationFrame(sprawdzMiejsce); }, [ustaw, sprawdzMiejsce]);
  const onWyjscie = useCallback((id: number, o: -1 | 1) => {
    const s = teraz.current;
    const cel = s.wiersze[s.wiersze.findIndex((w) => w.id === id) + o];
    if (cel) ustaw({ ...s, aktywny: cel.id });
  }, [ustaw]);

  useLayoutEffect(() => {
    const p = pola.current.get(stan.aktywny);
    if (!p || przedPodpisem.current) return; // w trakcie pisania podpisu kursor zostaje w podpisie
    if (document.activeElement !== p) aktywuj(p);
    // Drugi raz po przerysowaniu: wiersz z ułamkiem robi się wyższy dopiero wtedy.
    const widac = () => p.closest('.b-wiersz')?.scrollIntoView?.({ block: 'nearest' });
    widac();
    requestAnimationFrame(widac);
    sprawdzMiejsce();
  }, [stan, czyta, sprawdzMiejsce]);

  // Strona pod spodem nie przewija się i nie łapie fokusu.
  useEffect(() => {
    const root = document.getElementById('root');
    const przed = document.body.style.overflow;
    const wroc = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    root?.setAttribute('inert', '');
    return () => { document.body.style.overflow = przed; root?.removeAttribute('inert'); wroc?.focus?.({ preventScroll: true }); };
  }, []);

  const piszeTekst = podpisywany !== null;
  // Klawiatura telefonu zasłania dół strony, a nie ją zmniejsza. Na czas pisania tekstu panel zajmuje więc tylko widoczną część.
  useEffect(() => {
    const vv = window.visualViewport;
    const p = panel.current;
    if (!piszeTekst || !vv || !p) return;
    const dopasuj = () => {
      p.style.height = `${vv.height}px`;
      p.style.top = `${vv.offsetTop}px`;
      p.classList.toggle('b-nisko', vv.height < 430);
      p.querySelector('.b-tekst-pole')?.scrollIntoView?.({ block: 'nearest' });
    };
    dopasuj();
    vv.addEventListener('resize', dopasuj);
    vv.addEventListener('scroll', dopasuj);
    return () => {
      vv.removeEventListener('resize', dopasuj);
      vv.removeEventListener('scroll', dopasuj);
      p.style.height = p.style.top = '';
      p.classList.remove('b-nisko');
    };
  }, [piszeTekst]);

  const aktywne = () => pola.current.get(teraz.current.aktywny);
  const poZmianie = (p: Pole) => { pokazane.set(p, p.value); onTekst(teraz.current.aktywny, p.value); requestAnimationFrame(sprawdzMiejsce); };
  const zPodpisem = (s: Stan, id: number, podpis?: string): Stan => ({ ...s, wiersze: s.wiersze.map((w) => (w.id === id ? { ...w, podpis } : w)) });
  const koniecPodpisu = (id: number) => {
    const przed = przedPodpisem.current;
    if (!przed) return;
    przedPodpisem.current = null;
    setPodpisywany(null);
    const podpis = teraz.current.wiersze.find((w) => w.id === id)?.podpis?.replace(/[\s:]+$/, '').trimStart() || undefined;
    ustaw(zPodpisem(teraz.current, id, podpis));
    // Cały podpis to jeden krok cofania, a nie każda litera osobno.
    if (przed.wiersze.find((w) => w.id === id)?.podpis === podpis) return;
    wstecz.current = [...wstecz.current, przed].slice(-MAX_KROKOW);
    naprzod.current = [];
    policzKroki();
  };
  const podpisz = (id: number) => {
    if (przedPodpisem.current && podpisywany !== null) koniecPodpisu(podpisywany);
    przedPodpisem.current = { ...teraz.current, aktywny: id };
    // Pole musi powstać i dostać fokus jeszcze w trakcie dotknięcia, inaczej telefon nie otworzy klawiatury.
    flushSync(() => { setMenu('nie'); ustaw({ ...teraz.current, aktywny: id }); setPodpisywany(id); });
  };
  const wpisz = (tex: string) => {
    const p = aktywne();
    if (!p) return;
    setMenu('nie');
    if (przedPodpisem.current) aktywuj(p);
    p.insert(tex, { feedback: false, format: 'latex', selectionMode: tex.includes('#?') ? 'placeholder' : 'after' });
    poZmianie(p);
  };
  const dodaj = (tex: string) => {
    const s = teraz.current;
    if (s.wiersze.length >= MAX_WIERSZY) return;
    const i = s.wiersze.findIndex((w) => w.id === s.aktywny);
    const w = nowy(tex);
    zmien({ aktywny: w.id, wiersze: [...s.wiersze.slice(0, i + 1), w, ...s.wiersze.slice(i + 1)] });
  };
  const zakonczTekst = () => { if (podpisywany !== null) koniecPodpisu(podpisywany); };
  /** Enter w tekście kończy zdanie i od razu daje następny wiersz. */
  const nowyPoTekscie = () => {
    zakonczTekst();
    dodaj('');
  };
  /** Znak z paska trafia w miejsce kursora w tekście. */
  const znakWTekscie = (z: string) => {
    const t = panel.current?.querySelector<HTMLTextAreaElement>('.b-tekst-pole');
    if (!t || podpisywany === null || t.value.length >= MAX_TEKST) return;
    t.setRangeText(z, t.selectionStart, t.selectionEnd, 'end');
    const kursor = t.selectionStart;
    flushSync(() => ustaw(zPodpisem(teraz.current, podpisywany, t.value)));
    t.setSelectionRange(kursor, kursor);
  };
  /** Wklejanie: zdania zostają tekstem, działania stają się wzorami, a każda linia ma swój wiersz. */
  const wklej = (e: ClipboardEvent) => {
    const dane = e.clipboardData.getData('text/plain').replace(/\r/g, '');
    const linie = dane.split('\n').map((l) => l.trim()).filter(Boolean);
    const wTekscie = (e.target as HTMLElement).matches?.('.b-tekst-pole');
    if (!linie.length || (wTekscie && linie.length === 1)) return;
    // Wzór skopiowany z innego wiersza MathLive wkleja sam.
    if (!wTekscie && linie.length === 1 && /[\\$]/.test(dane)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!wTekscie && linie.length === 1 && !maSlowa(linie[0])) { wpisz(lineToTex(linie[0]).replace(/\\ /g, '')); return; }
    zakonczTekst();
    const s = teraz.current;
    const nowe = linie.map((l) => (maSlowa(l) ? nowy('', l.slice(0, MAX_TEKST)) : nowy(lineToTex(l).replace(/\\ /g, ''))));
    const i = s.wiersze.findIndex((w) => w.id === s.aktywny);
    const zostaje = pusty(s.wiersze[i]) ? i : i + 1;
    const wiersze = [...s.wiersze.slice(0, zostaje), ...nowe, ...s.wiersze.slice(i + 1)].slice(0, MAX_WIERSZY);
    zmien({ wiersze, aktywny: wiersze[Math.min(zostaje + nowe.length, wiersze.length) - 1].id });
  };
  const usunWiersz = () => {
    const s = teraz.current;
    const i = s.wiersze.findIndex((w) => w.id === s.aktywny);
    const reszta = s.wiersze.filter((w) => w.id !== s.aktywny);
    const wiersze = reszta.length ? reszta : [nowy()];
    zmien({ wiersze, aktywny: wiersze[Math.min(i, wiersze.length - 1)].id });
    setMenu('nie');
  };
  const wstawWyrazenie = (tex: string) => {
    flushSync(zakonczTekst); // pole wiersza musi być znowu widoczne
    const p = aktywne();
    if (p && p.value === '') wpisz(tex);
    else dodaj(tex);
  };
  const usun = () => {
    const p = aktywne();
    if (!p) return;
    const s = teraz.current;
    if (przedPodpisem.current) aktywuj(p);
    if (p.value === '' && s.wiersze.find((w) => w.id === s.aktywny)?.podpis) {
      zmien(zPodpisem(s, s.aktywny));
      return;
    }
    if (p.value === '' && s.wiersze.length > 1) {
      const i = s.wiersze.findIndex((w) => w.id === s.aktywny);
      const wiersze = s.wiersze.filter((w) => w.id !== s.aktywny);
      zmien({ wiersze, aktywny: wiersze[Math.max(0, i - 1)].id });
      return;
    }
    p.executeCommand('deleteBackward');
    poZmianie(p);
  };
  const krok = (z: { current: Stan[] }, na: { current: Stan[] }) => {
    const s = z.current.pop();
    if (!s) return;
    na.current.push(teraz.current);
    ustaw(s);
    policzKroki();
  };
  const cofnij = () => krok(wstecz, naprzod);
  const ponow = () => krok(naprzod, wstecz);
  const przesun = (k: 'moveToPreviousChar' | 'moveToNextChar') => { aktywne()?.executeCommand(k); sprawdzMiejsce(); };
  const wyczysc = () => {
    const w = nowy();
    zmien({ wiersze: [w], aktywny: w.id });
    setMenu('nie');
  };

  const czytaj = () => {
    if (przedPodpisem.current && podpisywany !== null) koniecPodpisu(podpisywany); // chowa też klawiaturę telefonu
    setMenu('nie');
    setCzyta(true);
  };

  const klawiatura = (e: KeyboardEvent) => {
    const ctrl = e.ctrlKey || e.metaKey;
    const w = (f: () => void) => { e.preventDefault(); e.stopPropagation(); f(); };
    if (e.altKey && !ctrl && e.code === 'KeyT') return w(() => podpisz(teraz.current.aktywny));
    if ((e.target as HTMLElement).matches?.('.b-podpis-pole')) {
      if (e.key === 'Enter' && !e.nativeEvent.isComposing) return w(nowyPoTekscie);
      if (e.key === 'Escape') w(zakonczTekst);
      return;
    }
    if (e.key === 'Escape') return w(czyta ? () => setCzyta(false) : onZamknij);
    if (!panel.current?.querySelector('.b-kartka')?.contains(e.target as Node)) return;
    const z = e.key.toLowerCase();
    if (ctrl && (z === 'y' || (z === 'z' && e.shiftKey))) return w(ponow);
    if (ctrl && z === 'z') return w(cofnij);
    if (e.key === 'Enter') return w(() => dodaj(''));
    if (e.key === 'Backspace' && !ctrl) return w(usun);
    if (e.key === '\\') return w(() => undefined); // tryb poleceń LaTeX nie jest dla ucznia
  };

  const [a, b] = KLAWISZE_DZIALU[task.dzialy[0]];
  const litery = useMemo(() => stronaLiter(task), [task]);
  const cyfra = (c: string) => <Klaw key={c} k={{ znak: c, opis: c }} onKlik={() => wpisz(c)} />;
  const dzialanie = (znak: string, opis: string, tex = znak) => <Klaw key={opis} klasa="dz" k={{ znak, opis }} onKlik={() => wpisz(tex)} />;
  const kasuj = <Klaw key="usun" klasa="dz" k={{ znak: '⌫', opis: 'Usuń znak' }} onKlik={usun} />;
  const nowyWiersz = <Klaw key="nowy" klasa={rozwiazanie ? 'nowy b-spokojny' : 'nowy'} k={{ znak: '↵ Nowy wiersz', opis: 'Nowy wiersz' }} onKlik={() => dodaj('')} />;

  return createPortal(
    <div className={`brudnopis${czyta ? ' czyta' : ''}${rozwiazanie ? ' b-rozwiazanie' : ''}${piszeTekst ? ' b-pisze-tekst' : ''}`} role="dialog" aria-modal="true" aria-label={nazwa} ref={panel} onKeyDownCapture={klawiatura} onPasteCapture={wklej}>
      <header className="b-naglowek">
        <strong>{nazwa}</strong>
        {podpowiedz && (
          <button
            type="button"
            className="b-zarowka"
            aria-label={widacPodpowiedz ? 'Schowaj podpowiedź' : 'Pokaż podpowiedź'}
            aria-expanded={widacPodpowiedz}
            onPointerDown={bezFokusu}
            onClick={() => { if (!podpowiedz.otwarta) podpowiedz.onPokaz(); setWidacPodpowiedz(!widacPodpowiedz); }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18h6M10 21.5h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-.9 1-.9 1.7V18H9.4v-1.8c0-.7-.3-1.2-.9-1.7z" /></svg>
            <span>Podpowiedź</span>
          </button>
        )}
        <button type="button" className="b-wroc" onClick={onZamknij}>{rozwiazanie ? 'Zapisz i wróć' : 'Wróć do zadania'}</button>
      </header>
      <div className="b-gora">
        <Tresc task={task} czyta={czyta} onCzytaj={czytaj} onWstaw={wstawWyrazenie} />
        {rozwiazanie && <p className="b-nieoceniane">Rozwiązanie zostanie ocenione dopiero po oddaniu</p>}
        {podpowiedz && widacPodpowiedz && <div className="b-podpowiedz" role="status"><Tex as="div">{podpowiedz.tekst}</Tex></div>}
        <div
          className="b-kartka"
          onClickCapture={() => setCzyta(false)}
          onClick={(e) => {
            // Dotknięcie pustej kartki pod obliczeniami wraca na koniec ostatniego wiersza.
            if (!(e.target as HTMLElement).matches('.b-kartka, .b-linie')) return;
            const o = teraz.current.wiersze.at(-1)!;
            ustaw({ ...teraz.current, aktywny: o.id });
            const p = pola.current.get(o.id);
            if (p) { aktywuj(p); p.position = p.lastOffset; }
          }}
        >
          {stan.wiersze.map((w, i) => {
            const p = { edycja: podpisywany === w.id, onEdycja: () => podpisz(w.id), onZmiana: (t: string) => ustaw(zPodpisem(teraz.current, w.id, t)), onKoniec: () => koniecPodpisu(w.id) };
            const klasa = !w.podpis && !p.edycja ? '' : p.edycja && !w.tex ? ' b-sam-tekst b-edytowany' : w.tex ? ' b-tekst-i-wzor' : ' b-sam-tekst';
            return <PoleWiersza key={w.id} w={w} numer={i + 1} klasa={klasa} podpis={<TekstWiersza w={w} {...p} />} onPole={onPole} onTekst={onTekst} onAktywny={onAktywny} onWyjscie={onWyjscie} />;
          })}
          {stan.wiersze.length === 1 && pusty(stan.wiersze[0]) && podpisywany === null && <p className="b-pusto" aria-hidden="true">Wpisz pierwszy krok</p>}
          <div className="b-linie" />
        </div>
      </div>
      {czyta && <button type="button" className="bk nowy b-pisz" onPointerDown={bezFokusu} onClick={() => setCzyta(false)}>Pisz dalej</button>}
      {piszeTekst && (
        <div className="b-znaki" role="toolbar" aria-label="Znaki w tekście">
          <div>{ZNAKI_W_TEKSCIE.map((z) => <button key={z} type="button" className="bk dz" aria-label={`Wstaw ${z}`} onPointerDown={bezFokusu} onClick={() => znakWTekscie(z)}>{z}</button>)}</div>
          <button type="button" className="bk ciemny b-gotowe" onPointerDown={bezFokusu} onClick={() => koniecPodpisu(podpisywany)}>Gotowe</button>
        </div>
      )}
      <div className="b-dol" hidden={czyta || piszeTekst}>
        <div className="b-pasek" role="toolbar" aria-label="Edycja">
          <button type="button" aria-label="Cofnij" disabled={kroki.wstecz === 0} onPointerDown={bezFokusu} onClick={cofnij}>↶</button>
          <button type="button" aria-label="Kursor w lewo" onPointerDown={bezFokusu} onClick={() => przesun('moveToPreviousChar')}>←</button>
          <button type="button" aria-label="Kursor w prawo" className={wSrodku ? 'b-wyjdz' : ''} onPointerDown={bezFokusu} onClick={() => przesun('moveToNextChar')}>→</button>
          <button type="button" className="b-wiecej" aria-label={strona === 'symbole' ? 'Wróć do cyfr' : 'Symbole'} onPointerDown={bezFokusu} onClick={() => setStrona(strona === 'symbole' ? 'cyfry' : 'symbole')}>{strona === 'symbole' ? '123' : '√ π'}</button>
          <button type="button" className="b-aa" aria-label="Tekst: pisz zwykłą klawiaturą" title="Alt + T" onPointerDown={bezFokusu} onClick={() => podpisz(stan.aktywny)}>Tekst</button>
          <button type="button" aria-label="Więcej opcji" aria-expanded={menu !== 'nie'} onPointerDown={bezFokusu} onClick={() => setMenu(menu === 'nie' ? 'tak' : 'nie')}>⋯</button>
          {menu !== 'nie' && (
            <div className="b-menu">
              <button type="button" disabled={kroki.naprzod === 0} onPointerDown={bezFokusu} onClick={ponow}>Ponów</button>
              <button type="button" onPointerDown={bezFokusu} onClick={usunWiersz}>Usuń wiersz</button>
              <button type="button" onPointerDown={bezFokusu} onClick={() => { dodaj(stan.wiersze.find((w) => w.id === stan.aktywny)?.tex ?? ''); setMenu('nie'); }}>Powiel wiersz</button>
              {menu === 'tak'
                ? <button type="button" onPointerDown={bezFokusu} onClick={() => setMenu('pyta')}>Wyczyść wszystko</button>
                : <button type="button" className="b-na-pewno" onPointerDown={bezFokusu} onClick={wyczysc}>Na pewno wyczyścić?</button>}
            </div>
          )}
        </div>
        {strona !== 'cyfry' ? (
          <div className="b-klawiatura" role="group" aria-label={strona === 'litery' ? 'Litery' : 'Symbole'}>
            {(strona === 'litery' ? litery : SYMBOLE).map((k) => <Klaw key={k.opis} klasa={/^\p{L}$/u.test(k.znak) && strona === 'litery' ? 'litera' : 'dz'} k={k} onKlik={() => (k === KLAWISZE.litery ? setStrona('litery') : wpisz(k.tex))} />)}
            {kasuj}
            <Klaw klasa="ciemny trzy" k={{ znak: '123', opis: 'Cyfry' }} onKlik={() => setStrona('cyfry')} />
            {nowyWiersz}
          </div>
        ) : (
          <div className="b-klawiatura" role="group" aria-label="Klawiatura">
            <Klaw klasa="ciemny" k={a} onKlik={() => (a === KLAWISZE.litery ? setStrona('litery') : wpisz(a.tex))} />
            <Klaw klasa="ciemny" k={b} onKlik={() => wpisz(b.tex)} />
            {dzialanie('(', 'Nawias otwierający')}{dzialanie(')', 'Nawias zamykający')}{kasuj}
            {cyfra('7')}{cyfra('8')}{cyfra('9')}{dzialanie('·', 'Razy', '\\cdot')}{dzialanie('÷', 'Podzielić', '\\div')}
            {cyfra('4')}{cyfra('5')}{cyfra('6')}{dzialanie('+', 'Plus')}{dzialanie('−', 'Minus', '-')}
            {cyfra('1')}{cyfra('2')}{cyfra('3')}{dzialanie('=', 'Równa się')}{dzialanie('²', KLAWISZE.kwadrat.opis, KLAWISZE.kwadrat.tex)}
            {cyfra('0')}{dzialanie(',', 'Przecinek', '{,}')}
            <Klaw klasa="dz" k={{ znak: UlamekIkona, opis: 'Ułamek' }} onKlik={() => wpisz('\\frac{#@}{#?}')} />
            {nowyWiersz}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
