import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { Task } from '../../data/types';
import { KLAWISZE, KLAWISZE_DZIALU, MAX_PODPIS, pusty, stronaLiter, SYMBOLE, wyrazeniaZTresci, type Klawisz, type PodpowiedzZadania, type WierszObliczen } from '../../lib/brudnopis';
import { FigureView, TableView } from '../WidokZadania';
import { Tex } from '../Tex';
import { aktywuj, kursorWMiejscu, nowePole, pokaz, pokazane, type Pole } from './pole';
import './brudnopis.css';

interface Wiersz extends WierszObliczen { id: number }
interface Stan { wiersze: Wiersz[]; aktywny: number }
const MAX_WIERSZY = 60;
const MAX_KROKOW = 200;

/** Klawisz nie zabiera kursora z wiersza. */
const bezFokusu = (e: PointerEvent) => e.preventDefault();

function Klaw({ k, onKlik, klasa = '' }: { k: Pick<Klawisz, 'opis'> & { znak: ReactNode }; onKlik: () => void; klasa?: string }) {
  return <button type="button" className={`bk ${klasa}`} aria-label={k.opis} onPointerDown={bezFokusu} onClick={onKlik}>{k.znak}</button>;
}

/** Podpis przed obliczeniem. Jedyne miejsce, w którym celowo otwiera się zwykła klawiatura telefonu. */
function Podpis({ tekst, edycja, onEdycja, onZmiana, onKoniec }: { tekst: string; edycja: boolean; onEdycja: () => void; onZmiana: (t: string) => void; onKoniec: () => void }) {
  if (!edycja) return tekst ? <button type="button" className="b-podpis" aria-label={`Podpis: ${tekst}. Zmień`} onClick={onEdycja}><span>{tekst}</span>:</button> : null;
  return (
    <input
      className="b-podpis-pole"
      aria-label="Podpis wiersza"
      placeholder="np. zostało"
      value={tekst}
      maxLength={MAX_PODPIS}
      style={{ width: `${Math.max(tekst.length, 10) + 2}ch` }}
      autoFocus
      autoComplete="off"
      autoCapitalize="none"
      enterKeyHint="done"
      onChange={(e) => onZmiana(e.target.value)}
      onBlur={onKoniec}
    />
  );
}

/** Jeden wiersz obliczeń to jedno pole MathLive, a przed nim nieobowiązkowy podpis. */
function PoleWiersza({ w, numer, podpis, onPole, onTekst, onAktywny, onWyjscie }: {
  w: Wiersz;
  numer: number;
  podpis: ReactNode;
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
    <div className="b-wiersz">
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

/** Pełnoekranowy brudnopis. Niczego nie liczy i nie sprawdza: zapisuje tylko to, co wpisał uczeń. */
export default function Brudnopis({ task, poczatek, podpowiedz, onZmiana, onZamknij }: {
  task: Task;
  poczatek: WierszObliczen[];
  podpowiedz?: PodpowiedzZadania;
  onZmiana: (wiersze: WierszObliczen[]) => void;
  onZamknij: () => void;
}) {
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
  useEffect(() => { zapis.current(stan.wiersze.map(({ tex, podpis }) => ({ tex, ...(podpis?.trim() && { podpis: podpis.trim() }) }))); }, [stan.wiersze]);

  /** W ułamku, potędze albo pierwiastku strzałka w prawo wychodzi na zewnątrz, więc wtedy ją wyróżniamy. */
  const sprawdzMiejsce = useCallback(() => {
    const p = pola.current.get(teraz.current.aktywny);
    setWSrodku(Boolean(p && (p.getElementInfo(Math.max(0, p.position))?.depth ?? 0) > 1));
  }, []);

  const onPole = useCallback((id: number, p: Pole | null) => { if (p) pola.current.set(id, p); else pola.current.delete(id); }, []);
  const onTekst = useCallback((id: number, tex: string) => {
    const s = teraz.current;
    if (s.wiersze.find((w) => w.id === id)?.tex === tex) return;
    zmien({ aktywny: id, wiersze: s.wiersze.map((w) => (w.id === id ? { ...w, tex } : w)) });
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
    p.scrollIntoView?.({ block: 'nearest' });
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
  const wstawWyrazenie = (tex: string) => {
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
    if ((e.target as HTMLElement).matches?.('.b-podpis-pole')) {
      const p = aktywne();
      if (p && (e.key === 'Enter' || e.key === 'Escape')) w(() => aktywuj(p));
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
  const nowyWiersz = <Klaw key="nowy" klasa="nowy" k={{ znak: '↵ Nowy wiersz', opis: 'Nowy wiersz' }} onKlik={() => dodaj('')} />;

  return createPortal(
    <div className={czyta ? 'brudnopis czyta' : 'brudnopis'} role="dialog" aria-modal="true" aria-label="Brudnopis" ref={panel} onKeyDownCapture={klawiatura}>
      <header className="b-naglowek">
        <strong>Brudnopis</strong>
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
        <button type="button" className="b-wroc" onClick={onZamknij}>Wróć do zadania</button>
      </header>
      <div className="b-gora">
        <Tresc task={task} czyta={czyta} onCzytaj={czytaj} onWstaw={wstawWyrazenie} />
        {task.kind === 'open' && <p className="b-nieoceniane">Tego nie oceniamy. Rozwiązanie oddasz w zadaniu.</p>}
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
          {stan.wiersze.map((w, i) => <PoleWiersza key={w.id} w={w} numer={i + 1} podpis={<Podpis tekst={w.podpis ?? ''} edycja={podpisywany === w.id} onEdycja={() => podpisz(w.id)} onZmiana={(t) => ustaw(zPodpisem(teraz.current, w.id, t))} onKoniec={() => koniecPodpisu(w.id)} />} onPole={onPole} onTekst={onTekst} onAktywny={onAktywny} onWyjscie={onWyjscie} />)}
          {stan.wiersze.length === 1 && pusty(stan.wiersze[0]) && podpisywany === null && <p className="b-pusto" aria-hidden="true">Wpisz pierwszy krok</p>}
          <div className="b-linie" />
        </div>
      </div>
      {czyta && <button type="button" className="bk nowy b-pisz" onPointerDown={bezFokusu} onClick={() => setCzyta(false)}>Pisz dalej</button>}
      <div className="b-dol" hidden={czyta}>
        <div className="b-pasek" role="toolbar" aria-label="Edycja">
          <button type="button" aria-label="Cofnij" disabled={kroki.wstecz === 0} onPointerDown={bezFokusu} onClick={cofnij}>↶</button>
          <button type="button" aria-label="Kursor w lewo" onPointerDown={bezFokusu} onClick={() => przesun('moveToPreviousChar')}>←</button>
          <button type="button" aria-label="Kursor w prawo" className={wSrodku ? 'b-wyjdz' : ''} onPointerDown={bezFokusu} onClick={() => przesun('moveToNextChar')}>→</button>
          <button type="button" className="b-wiecej" aria-label={strona === 'symbole' ? 'Wróć do cyfr' : 'Symbole'} onPointerDown={bezFokusu} onClick={() => setStrona(strona === 'symbole' ? 'cyfry' : 'symbole')}>{strona === 'symbole' ? '123' : '√ π'}</button>
          <button type="button" className="b-aa" aria-label="Podpisz wiersz" onPointerDown={bezFokusu} onClick={() => podpisz(stan.aktywny)}>Aa</button>
          <button type="button" aria-label="Więcej opcji" aria-expanded={menu !== 'nie'} onPointerDown={bezFokusu} onClick={() => setMenu(menu === 'nie' ? 'tak' : 'nie')}>⋯</button>
          {menu !== 'nie' && (
            <div className="b-menu">
              <button type="button" disabled={kroki.naprzod === 0} onPointerDown={bezFokusu} onClick={ponow}>Ponów</button>
              <button type="button" onPointerDown={bezFokusu} onClick={() => { dodaj(stan.wiersze.find((w) => w.id === stan.aktywny)?.tex ?? ''); setMenu('nie'); }}>Powiel wiersz</button>
              {menu === 'tak'
                ? <button type="button" onPointerDown={bezFokusu} onClick={() => setMenu('pyta')}>Wyczyść wszystko</button>
                : <button type="button" className="b-na-pewno" onPointerDown={bezFokusu} onClick={wyczysc}>Na pewno wyczyścić?</button>}
            </div>
          )}
        </div>
        {strona !== 'cyfry' ? (
          <div className="b-klawiatura" role="group" aria-label={strona === 'litery' ? 'Litery' : 'Symbole'}>
            {(strona === 'litery' ? litery : SYMBOLE).map((k) => <Klaw key={k.opis} klasa={/^\p{L}$/u.test(k.znak) && strona === 'litery' ? 'litera' : 'dz'} k={k} onKlik={() => wpisz(k.tex)} />)}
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
