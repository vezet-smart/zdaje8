import { lazy, Suspense, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { Brand } from '../components/Logo';
import { Granica } from '../components/Granica';
import { DrzewoZ8 } from '../components/DrzewoZ8';
import { PanelDemo } from '../components/PanelDemo';
import { grafika, PasekXp, Z8 } from '../components/Z8';
import { OFERTA, napisStart, zl } from '../data/oferta';
import { BAZA } from '../data/demo';
import { FILARY, ILE_FILAROW } from '../data/metody';
import { PRAWNE } from '../data/prawne';
import { PROFILE } from '../data/profile';
import { dataPl, dayKey, diffDays, EXAM_DATE, terminyProbnych } from '../lib/daty';
import type { Rola } from '../lib/konto';
import { W_TRAKCIE, Z8_PRZYKLAD } from '../lib/przykladZ8';
import { useWidoczny } from '../lib/widoczny';
import { opisXp, ZESTAWY_W_TYGODNIU } from '../lib/z8';

// Na stronie obiecujemy tylko to, co działa na produkcji. Ocena zdjęć ma dopisek „wkrótce” do czasu B-22,
// a okres próbny i zakup wrócą razem z płatnościami. Ceny i przełączniki są w src/data/oferta.ts (B-39).
// Z8 (B-36): XP, ścieżki, odznaki i kryształy, tak jak w aplikacji (B-33, B-34). U rodzica bez XP i robota (B-31).

const REJESTRACJA = '/logowanie?nowe=1';

/** „22 arkusze”, „25 arkuszy”. Liczba rośnie z każdym nowym arkuszem, więc forma nie może być na stałe. */
export const ile = (n: number, kilka: string, wiele: string, jeden = wiele) => `${n} ${{ one: jeden, few: kilka }[new Intl.PluralRules('pl').select(n) as string] ?? wiele}`;

const SEKCJE = [
  ['wyprobuj', 'Wypróbuj zadanie'],
  ['jak-to-dziala', 'Jak to działa'],
  ['dla-rodzica', 'Panel rodzica'],
  ['poznaj-z8', 'Poznaj Z8'],
  ['cena', 'Cena'],
] as const;

/** Link do sekcji. W wersji demo adres po # to trasa aplikacji, więc tam tylko przewijamy. */
function Kotwica({ id, className, children }: { id: string; className?: string; children: string }) {
  const przewin = (e: MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView();
  };
  return <a href={`#${id}`} className={className} onClick={import.meta.env.VITE_DEMO === '1' ? przewin : undefined}>{children}</a>;
}

const FAQ: [string, string][] = [
  ['Co jeśli matematyka sprawia mojemu dziecku trudność?', 'Zdaje8 jest także dla uczniów, którzy chcą nadrobić materiał. Zestaw dopasowuje się do odpowiedzi: gdy sporo z nich jest błędnych, jest w nim mniej zadań otwartych, zwłaszcza tych najdłuższych. Po błędzie dziecko widzi rozwiązanie krok po kroku, a do działu, w którym traci najwięcej punktów, plan wraca najczęściej.'],
  ['Arkusze CKE są darmowe. Za co płacę?', 'Teraz za nic, a arkusze zostaną darmowe. Płatny będzie plan: codzienne zestawy dobrane do dziecka, powtórki błędów, raport z wyjaśnieniami, Z8 i panel rodzica. Sam arkusz pokazuje wynik, a plan mówi, co z nim zrobić dalej.'],
  ['Czy Zdaje8 zastąpi korepetycje?', 'Nie zawsze. Daje plan, codzienne ćwiczenia i wyjaśnienia błędów, ale nie uczy tematu od zera ani nie odpowiada na pytania dziecka. Przy dużych zaległościach przyda się też nauczyciel albo korepetytor. W panelu zobaczysz, nad którym działem warto z nim popracować.'],
  ['Czy Zdaje8 gwarantuje lepszy wynik egzaminu?', 'Nie, i nikt uczciwie nie może tego obiecać. Wynik zależy od tego, z jakiego poziomu dziecko zaczyna i jak regularnie ćwiczy. Korzystamy z metod opisanych w badaniach, a w panelu sprawdzisz, czy wyniki kolejnych arkuszy rosną.'],
  ['Czy muszę znać matematykę, żeby pomóc dziecku?', 'Nie. Panel podpowiada, o co zapytać, na przykład: poproś o wytłumaczenie Ci na głos jednego zadania. Rozwiązania i wyjaśnienia są w aplikacji.'],
  ['Mam dwoje dzieci. Czy płacę dwa razy?', 'Nie. W cenie jest dwoje dzieci. Każde ma swoje konto i swój plan, a w panelu przełączasz się między nimi.'],
  ['Czym jest Z8?', 'To wirtualny towarzysz nauki, robot w aplikacji dziecka. Rozwija się dzięki rozwiązanym zadaniom i ma zachęcać do regularności. Nie jest grą ani czatem, a wybór jego wyglądu nie zmienia dostępu do nauki.'],
  ['Co oznaczają XP, odznaki i kryształy?', 'XP to punkty doświadczenia za zestawy, ćwiczenia, arkusze i opanowane działy. Od nich zależy forma Z8, a do ostatniej potrzebne są też egzaminy próbne. Odznaki są za konkretne osiągnięcia, na przykład 5 zestawów w tygodniu. Kryształy, głównie za dobre odpowiedzi i arkusze, dziecko wymienia na kolory i tła dla Z8. To nie są punkty z egzaminu i niczego z tego nie można kupić za pieniądze.'],
  ['Czy trzeba codziennie wchodzić do aplikacji?', 'Nie. Plan zakłada 5 dni nauki w tygodniu i co jakiś czas pełny arkusz w weekend. Przerwa nie odbiera zdobytych XP.'],
  ['Czy można rozwiązywać na kartce?', 'Tak, a przy pełnym arkuszu nawet to polecamy, bo tak jest na egzaminie. Odpowiedzi do zadań zamkniętych zaznacza się w aplikacji.'],
  ['Jak będzie działać ocena zdjęć przez AI?', 'Zdjęcie trafi do dostawcy AI tylko po to, żeby ocenić zadanie. Na naszym serwerze go nie zapiszemy, zostaną odczytane rozwiązanie i punkty. AI może się pomylić, dlatego ocena będzie orientacyjna. Obok punktów zobaczycie kryteria CKE, a ocenę, z którą się nie zgadzacie, będzie można oznaczyć.'],
  ['Skąd są zadania?', 'Z prawdziwych arkuszy egzaminu ósmoklasisty publikowanych przez CKE. Część ćwiczeń układamy sami, w stylu egzaminu i z nowymi liczbami. Wyjaśnienia też są nasze.'],
];

// Zadania ciągną za sobą KaTeX, więc pobierają się osobno, gdy ktoś się do nich zbliża.
const WyprobujZadanie = lazy(() => import('../components/WyprobujZadanie').then((m) => ({ default: m.WyprobujZadanie })));
const PrzykladOceny = lazy(() => import('../components/PrzykladOceny').then((m) => ({ default: m.PrzykladOceny })));

/** Trzyma miejsce na stronie i dociąga zawartość ok. ekran wcześniej. Bez IntersectionObserver pobiera od razu. */
function Pozniej({ miejsce, children }: { miejsce: string; children: ReactNode }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [blisko, setBlisko] = useState(typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    if (!el || blisko) return;
    const o = new IntersectionObserver((w) => { if (w.some((x) => x.isIntersecting)) setBlisko(true); }, { rootMargin: '800px 0px' });
    o.observe(el);
    return () => o.disconnect();
  }, [el, blisko]);
  const puste = <div ref={setEl} className={`card ${miejsce}`} aria-busy="true" />;
  return blisko ? <Granica><Suspense fallback={puste}>{children}</Suspense></Granica> : puste;
}

function Metody() {
  return FILARY.map(({ grupa, filary }) => (
    <div key={grupa} className="method-grupa">
      <h3>{grupa}</h3>
      <div className="method-grid">
        {filary.map(({ nazwa, opis, zrodla }) => (
          <div key={nazwa} className="method-card">
            <strong>{nazwa}</strong>
            <p>{opis}</p>
            <ul aria-label="Badania">
              {zrodla.map(([z, adres]) => <li key={adres}><a href={adres} target="_blank" rel="noreferrer">{z}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  ));
}

export default function Landing({ rola = null }: { rola?: Rola | null }) {
  const [koniec, koniecWidac] = useWidoczny<HTMLSpanElement>();
  const dom = rola === 'uczen' ? '/uczen' : '/rodzic';
  // Terminy jak u nowego ucznia, który zaczyna dziś.
  const probne = terminyProbnych(EXAM_DATE, dayKey());
  const dni = diffDays(dayKey(), EXAM_DATE);
  const egzamin = dataPl(EXAM_DATE, false);

  // Strona rysuje się dopiero po sprawdzeniu konta, więc przeglądarka sama nie trafi do sekcji z adresu.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  const doKonta = (napis: string) => rola
    ? <Link to={dom} className="btn btn-primary">Moje konto</Link>
    : <Link to={REJESTRACJA} className="btn btn-primary">{napis}</Link>;
  // Jeden napis na wszystkich głównych przyciskach. „Za darmo” jest prawdą, dopóki płatności nie ruszyły.
  const start = doKonta(napisStart());

  return (
    <div className="landing">
      <header className="topbar">
        <div className="wrap">
          <Brand />
          <nav className="nav landing-nav" aria-label="Na tej stronie">
            {SEKCJE.map(([id, nazwa]) => <Kotwica key={id} id={id}>{nazwa}</Kotwica>)}
          </nav>
          <div className="spacer" />
          {rola
            ? <Link to={dom} className="btn btn-ghost-light">Moje konto</Link>
            : <Link to="/logowanie" className="btn btn-ghost-light">Zaloguj się</Link>}
        </div>
      </header>

      <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="hero-data">Matematyka, egzamin ósmoklasisty {egzamin}{dni > 0 && `. Zostało ${dni} dni.`}</p>
            <h1>20 minut dziennie. <span className="red">I wiesz, gdzie uciekają punkty.</span></h1>
            <p className="lead">Dziecko ćwiczy matematykę według własnego planu do egzaminu. Z8, wirtualny towarzysz nauki, rozwija się razem z nim i zachęca do regularności. Ty widzisz postępy.</p>
            <div className="hero-btns">
              {start}
              <Kotwica id="wyprobuj" className="btn btn-ghost-light">Wypróbuj zadanie</Kotwica>
            </div>
            <div className="hero-oferta">
              {!OFERTA.platnosci && <p className="oferta-teraz"><span className="pill badge-mid">Beta</span> <strong>Teraz za darmo:</strong> wszystko, co już działa.</p>}
              <p>{!OFERTA.platnosci && <>Później: planowana cena {zl(OFERTA.egzamin.cena)} do egzaminu. </>}Bez abonamentu, dwoje dzieci w{'\u00a0'}cenie.</p>
              <Link to="/arkusze">Darmowe arkusze CKE →</Link>
            </div>
          </div>
          <figure className="wycinek hero-uczen start">
            <Link className="card hero-karta" to="/demo">
              <div className="hero-dzis">
                <span className="z8-ruch czesc"><img {...grafika('spokojny', 104)} alt="Robot Z8 z emblematem ósemki" width={104} height={104} fetchPriority="high" /></span>
                <div>
                  <p className="hero-tytul">Dzisiejsze 20 minut</p>
                  <p>Zrobione 3 z 6 zadań</p>
                </div>
              </div>
              <div className="daily-dots" aria-hidden="true">
                {W_TRAKCIE.keys.map((k) => <span key={k} className={W_TRAKCIE.done[k] === undefined ? '' : W_TRAKCIE.done[k] ? 'ok' : 'bad'} />)}
              </div>
              <div className="hero-xp">
                <span className="z8-pasek-opis"><strong>Mój Z8</strong><span className="muted">{opisXp(Z8_PRZYKLAD)}</span></span>
                <PasekXp stan={Z8_PRZYKLAD} od={0} />
                <span className="muted hero-xp-opis">XP to punkty doświadczenia za naukę</span>
              </div>
              <span className="hero-karta-cta">Zobacz panel ucznia <span aria-hidden="true">→</span></span>
            </Link>
            <Link className="card wiersz" to="/przyklad?u=tomek">
              <span>
                <span className="muted">Panel rodzica: Tomek</span>
                <strong>{PROFILE[0].wyniki.join(' → ')} pkt z 30</strong>
                <span>Do odzyskania: {PROFILE[0].dzial}</span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
            <figcaption>Przykładowe dane: u góry widok ucznia, pod nim rodzica</figcaption>
          </figure>
        </div>
      </section>

      <section id="wyprobuj" className="wrap wyprobuj">
        <div>
          <h2>Wypróbuj Zdaje8</h2>
          <p className="lead-dark">Jedno zadanie z egzaminu, bez konta. Tak wygląda codzienna nauka.</p>
        </div>
        <Pozniej miejsce="demo-miejsce"><WyprobujZadanie cta={start} /></Pozniej>
      </section>

      <section id="jak-to-dziala" className="wrap steps">
        <h2>Plan do egzaminu, dzień po dniu</h2>
        <ol className="steps-list">
          <li><strong>Arkusz na start</strong> Pełny arkusz CKE z zegarem, najlepiej w pierwszy weekend. Pokazuje, które działy ćwiczyć.</li>
          <li><strong>Codziennie 20 minut</strong> 6 zadań, 5 dni w tygodniu. Więcej z działu, w którym ucieka najwięcej punktów.</li>
          <li><strong>Błędy uczą i wracają same</strong> Dziecko od razu widzi rozwiązanie i skąd wziął się błąd. Zadanie samo wraca po kilku dniach, a potem jeszcze dwa razy, coraz rzadziej.</li>
          <li><strong>{probne.length} egzaminy próbne</strong> W soboty, od {dataPl(probne[0], false)} do {dataPl(probne[probne.length - 1], false)}. Na arkuszach, których nie ma w codziennych ćwiczeniach.</li>
        </ol>
        <p className="lead-dark steps-baza">W środku: {ile(BAZA.arkusze, 'arkusze', 'arkuszy')} CKE z lat {BAZA.od}–{BAZA.do}, razem {ile(BAZA.zadania, 'zadania', 'zadań')} z 7 działów. Czas jest taki, jaki CKE dała na dany arkusz: 100 albo 125 minut.</p>
      </section>

      <section id="dla-rodzica" className="wrap rodzic">
        <h2>Panel rodzica: widzisz postępy i wiesz, jak pomóc</h2>
        <p className="lead-dark">Różne punkty startowe, jeden cel: jak najlepszy wynik. Nie musisz znać matematyki ani siedzieć obok.</p>
        <PanelDemo />
      </section>

      <section id="poznaj-z8" className="z8-band">
        <div className="wrap z8-uklad">
          <div>
            <h2>Wiedza rośnie. Z8 razem z nią.</h2>
            <p className="lead-dark"><strong>Najtrudniej jest uczyć się regularnie.</strong> Dlatego dziecko ma Z8: robota, który rozwija się, gdy rozwiązuje się zadania. Efekt pracy widać od razu, a nie dopiero na egzaminie, i to ma zachęcać, żeby wrócić następnego dnia.</p>
            <ol className="cykl">
              <li><strong>Zadanie</strong> Z codziennego zestawu albo arkusza CKE.</li>
              <li><strong>Informacja zwrotna</strong> Co jest dobrze i skąd wziął się błąd.</li>
              <li><strong>XP</strong> Za wykonaną pracę, więcej za dobre odpowiedzi.</li>
              <li><strong>Rozwój Z8</strong> Nowe formy za XP, kolory i tła za kryształy.</li>
            </ol>
            <p className="z8-rodzic"><strong>Dla rodzica:</strong> Z8 rozwija się za rozwiązane zadania, a nie za czas przed ekranem. Do XP liczy się najwyżej {ZESTAWY_W_TYGODNIU} zestawów w tygodniu, a kryształów nie można kupić za pieniądze.</p>
          </div>
          <div>
            <DrzewoZ8 />
            <p className="drzewo-opis">Ścieżka to tylko wygląd. Można ją zmienić w każdej chwili.</p>
          </div>
        </div>
      </section>

      <section className="wrap ocena">
        <div>
          <h2>Ocena zadań z kartki <span className="wkrotce">wkrótce</span></h2>
          <p className="lead-dark">Dziecko rozwiązuje na papierze i robi zdjęcie. AI sprawdza je według kryteriów CKE i pokazuje, za co są punkty, a gdzie jest błąd.</p>
          <p className="muted">Do tego czasu punkty za zadania otwarte wpisuje się ręcznie. Zamknięte sprawdzają się same już dziś.</p>
        </div>
        <Pozniej miejsce="ocena-miejsce"><PrzykladOceny /></Pozniej>
      </section>

      <section className="wrap method">
        <h2>Na czym opieramy naukę</h2>
        <p className="lead-dark">Na metodach nauki i sposobach wspierania ucznia opisanych w badaniach. Są wbudowane w plan, więc nie trzeba o nich myśleć.</p>
        <details className="details-more">
          <summary>Poznaj {ILE_FILAROW} filarów naszej metody i badania, na których się opieramy ↓</summary>
          <Metody />
          <p className="muted method-uwaga">Badania dotyczą opisanych metod, a nie samego Zdaje8. Nie są obietnicą konkretnego wyniku na egzaminie.</p>
        </details>
      </section>

      <section id="cena" className="wrap pricing">
        <h2>Cena</h2>
        {!OFERTA.platnosci && <p className="feedback info cena-info">Płatności jeszcze nie ruszyły. Na razie wszystko, co już działa, jest otwarte za darmo. Ceny mogą się jeszcze zmienić.</p>}
        <div className="ceny">
          <div className="card price-card">
            <h3>Arkusze</h3>
            <div className="cena">0 zł</div>
            <ul>
              <li>Wszystkie arkusze CKE w aplikacji, z zegarem</li>
              <li>Wynik zadań zamkniętych od razu po oddaniu</li>
            </ul>
            <Link to="/arkusze" className="btn btn-ghost">Zobacz darmowe arkusze</Link>
          </div>
          <div className="card price-card glowna">
            <h3>Plan do egzaminu</h3>
            <div className="cena">{zl(OFERTA.egzamin.cena)} <span className="muted">do egzaminu</span></div>
            <ul>
              <li>Plan do {egzamin} i codzienne 20 minut</li>
              <li>Raport błędów i powtórki</li>
              <li>Panel rodzica</li>
              <li>Z8, towarzysz nauki dziecka</li>
              <li><strong>Dwoje dzieci w cenie</strong></li>
              <li>Ocena zadań z kartki przez AI (wkrótce)</li>
            </ul>
            <p className="muted">Cena na start, potem {zl(OFERTA.egzamin.potem)}. Możesz też wziąć {OFERTA.okres.dni} dni za {zl(OFERTA.okres.cena)}. <strong>Bez abonamentu.</strong></p>
            {OFERTA.platnosci ? doKonta('Załóż konto') : start}
          </div>
        </div>
      </section>

      <section className="wrap faq">
        <h2>Pytania</h2>
        <div className="faq-lista">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="final">
        <div className="wrap">
          <div>
            <h2>Zrób pierwszy krok do egzaminu</h2>
            <p>Pierwsze 20 minut może być już dziś.</p>
            {start}
          </div>
          <span ref={koniec}><Z8 loading="lazy" mina={koniecWidac ? 'radosc' : 'spokojny'} size={120} ruch={koniecWidac ? 'czesc' : undefined} /></span>
        </div>
      </section>

      </main>

      <footer className="footer">
        <div className="wrap">
          <Brand />
          <p>Arkusze pochodzą z Centralnej Komisji Egzaminacyjnej. zdaje8.pl nie jest związany z CKE.</p>
          {PRAWNE.kontakt && <p>Pytanie albo problem? Napisz: <a href={`mailto:${PRAWNE.kontakt}`}>{PRAWNE.kontakt}</a></p>}
          <LinkiPrawne />
        </div>
      </footer>
    </div>
  );
}
