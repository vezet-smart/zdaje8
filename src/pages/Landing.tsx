import { lazy, Suspense, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { DemoKid } from '../lib/demoData';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { Brand } from '../components/Logo';
import { Granica } from '../components/Granica';
import { DrzewoZ8 } from '../components/DrzewoZ8';
import { grafika, PasekXp, Z8 } from '../components/Z8';
import { OFERTA, napisStart, zl } from '../data/oferta';
import { BAZA } from '../data/demo';
import { dataPl, dayKey, diffDays, EXAM_DATE, terminyProbnych } from '../lib/daty';
import type { Rola } from '../lib/konto';
import { W_TRAKCIE, Z8_PRZYKLAD } from '../lib/przykladZ8';
import { useWidoczny } from '../lib/widoczny';
import { opisXp, ZESTAWY_W_TYGODNIU } from '../lib/z8';

// Na stronie obiecujemy tylko to, co działa na produkcji. Ocena zdjęć ma dopisek „wkrótce” do czasu B-22,
// a okres próbny i zakup wrócą razem z płatnościami. Ceny i przełączniki są w src/data/oferta.ts (B-39).
// Z8 (B-36): XP, ścieżki, odznaki i kryształy, tak jak w aplikacji (B-33, B-34). U rodzica bez XP i robota (B-31).

const REJESTRACJA = '/logowanie?nowe=1';

/** Wycinek panelu Tomka z /przyklad. Zgodność z prawdziwym panelem pilnuje tests/landing.test.ts. */
export const WYCINEK = { wyniki: [6, 9, 12], roznica: '+6 pkt', dzial: 'figury płaskie', stracone: 25, tydzien: { zestawy: 1, dni: [false, true, false, false, true, false, false] } };

/** „22 arkusze”, „25 arkuszy”. Liczba rośnie z każdym nowym arkuszem, więc forma nie może być na stałe. */
export const ile = (n: number, kilka: string, wiele: string, jeden = wiele) => `${n} ${{ one: jeden, few: kilka }[new Intl.PluralRules('pl').select(n) as string] ?? wiele}`;

/** Przykładowi uczniowie (B-41): dwa różne cele, bez porównywania. Wyniki zgadzają się z panelami z /przyklad, pilnuje tego test. */
export const PROFILE: { kid: DemoKid; imie: string; dopelniacz: string; cel: string; wyniki: number[]; opis: string }[] = [
  { kid: 'tomek', imie: 'Tomek', dopelniacz: 'Tomka', cel: 'chce nadrobić zaległości', wyniki: WYCINEK.wyniki, opis: 'Matematyka nie jest jego mocną stroną, a Tomek nie wie, od czego zacząć. Zdaje8 pomaga mu krok po kroku uzupełniać braki i odzyskiwać punkty.' },
  { kid: 'ola', imie: 'Ola', dopelniacz: 'Oli', cel: 'walczy o jak najlepszy wynik', wyniki: [21, 25, 28], opis: 'Dobrze radzi sobie z matematyką, ale zależy jej na dostaniu się do wymarzonego liceum. Zdaje8 pomaga jej eliminować błędy i zdobywać ostatnie brakujące punkty.' },
];

const SEKCJE = [
  ['wyprobuj', 'Wypróbuj zadanie'],
  ['jak-to-dziala', 'Jak to działa'],
  ['poznaj-z8', 'Poznaj Z8'],
  ['dla-rodzica', 'Dla rodzica'],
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

const METODY: [string, string, string][] = [
  ['Powtórki w odstępach', 'Zadanie z błędem wraca po 3 dniach, potem po tygodniu i po 3 tygodniach. Wiedza zostaje dłużej niż po nauce na raz.', 'Carpenter, Pan i Butler, 2022; Murray i in., 2025 (matematyka)'],
  ['Działy na zmianę', 'Zadania z różnych działów są przemieszane, jak na egzaminie. Dziecko uczy się rozpoznawać, jaką metodą rozwiązać zadanie.', 'Rohrer i in., 2020 (54 klasy 7.); Brunmair i Richter, 2019'],
  ['Błąd z wyjaśnieniem', 'Przy złej odpowiedzi aplikacja pokazuje, skąd ten błąd się bierze, a nie tylko „źle”.', 'Metcalfe, 2017; Wisniewski, Zierer i Hattie, 2020'],
  ['Rozwiązywanie zamiast czytania', 'Dziecko rozwiązuje zadania, zamiast czytać notatki. To jedna z dwóch metod najwyżej ocenionych w przeglądzie 10 technik nauki.', 'Dunlosky i in., 2013; Yang i in., 2021 (222 badania w klasach)'],
  ['Trudność na miarę', 'Zestaw celuje w około 80% dobrych odpowiedzi: dość trudno, żeby się uczyć, dość łatwo, żeby się nie zniechęcić.', 'Rosenshine, 2012'],
  ['Najpierw przykład', 'Przed powtórką zadania z błędem dziecko widzi podobne zadanie rozwiązane krok po kroku.', 'Barbieri i in., 2023 (55 badań z matematyki)'],
];

const FAQ: [string, string][] = [
  ['Czy muszę znać matematykę, żeby pomóc dziecku?', 'Nie. Panel podpowiada, o co zapytać, na przykład: poproś o wytłumaczenie Ci na głos jednego zadania. Rozwiązania i wyjaśnienia są w aplikacji.'],
  ['Mam dwoje dzieci. Czy płacę dwa razy?', 'Nie. W cenie jest dwoje dzieci. Każde ma swoje konto i swój plan, a w panelu przełączasz się między nimi.'],
  ['Czym jest Z8?', 'To wirtualny towarzysz nauki, robot w aplikacji dziecka. Rozwija się dzięki rozwiązanym zadaniom i ma zachęcać do regularności. Nie jest grą ani czatem, a wybór jego wyglądu nie zmienia dostępu do nauki.'],
  ['Co oznaczają XP, odznaki i kryształy?', 'XP to punkty doświadczenia za zestawy, ćwiczenia, arkusze i opanowane działy. Od nich zależy forma Z8, a do ostatniej potrzebne są też egzaminy próbne. Odznaki są za konkretne osiągnięcia, na przykład 5 zestawów w tygodniu. Kryształy, głównie za dobre odpowiedzi i arkusze, dziecko wymienia na kolory i tła dla Z8. To nie są punkty z egzaminu i niczego z tego nie można kupić za pieniądze.'],
  ['Czy trzeba codziennie wchodzić do aplikacji?', 'Nie. Plan zakłada 5 dni nauki w tygodniu i co jakiś czas pełny arkusz w weekend. Przerwa nie odbiera zdobytych XP.'],
  ['Czy można rozwiązywać na kartce?', 'Tak, a przy pełnym arkuszu nawet to polecamy, bo tak jest na egzaminie. Odpowiedzi do zadań zamkniętych zaznacza się w aplikacji.'],
  ['Co się stanie ze zdjęciem kartki?', 'Gdy ocena zdjęć ruszy, zdjęcie trafi do dostawcy AI tylko po to, żeby ocenić zadanie. Na naszym serwerze go nie zapisujemy, do czasu oceny jest tylko w otwartej karcie przeglądarki. W aplikacji zostają odczytane rozwiązanie i punkty.'],
  ['Czy AI może się pomylić?', 'Może, dlatego ocena jest orientacyjna. Obok punktów widać odczytane rozwiązanie i kryteria CKE, a ocenę, z którą się nie zgadzacie, można oznaczyć.'],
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

function Metody({ lista }: { lista: typeof METODY }) {
  return (
    <div className="method-grid">
      {lista.map(([t, d, src]) => (
        <div key={t} className="method-card">
          <strong>{t}</strong>
          <p>{d}</p>
          <span className="muted">{src}</span>
        </div>
      ))}
    </div>
  );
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
  // Prawda, dopóki płatności nie ruszyły. Przy płatnym pakiecie zostaje „Załóż konto”, żeby napis nie kłócił się z ceną.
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
          </div>
          <figure className="wycinek hero-uczen start">
            <div className="card">
              <div className="hero-dzis">
                <span className="z8-ruch czesc"><img {...grafika('spokojny', 104)} alt="Robot Z8 z emblematem ósemki" width={104} height={104} fetchPriority="high" /></span>
                <div>
                  <h3>Dzisiejsze 20 minut</h3>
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
            </div>
            <Link className="card wiersz" to="/przyklad?u=tomek">
              <span>
                <span className="muted">Panel rodzica: Tomek</span>
                <strong>{WYCINEK.wyniki.join(' → ')} pkt z 30</strong>
                <span>Do odzyskania: {WYCINEK.dzial}</span>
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
        <Pozniej miejsce="demo-miejsce"><WyprobujZadanie cta={doKonta('Rozpocznij własną ścieżkę')} /></Pozniej>
      </section>

      <section id="jak-to-dziala" className="wrap steps">
        <h2>Plan do egzaminu, dzień po dniu</h2>
        <ol className="steps-list">
          <li><strong>Arkusz na start</strong> Jeden pełny arkusz CKE z zegarem. Pokazuje, od których działów zacząć.</li>
          <li><strong>Codziennie 20 minut</strong> 6 zadań, 5 dni w tygodniu. Więcej z działu, w którym ucieka najwięcej punktów.</li>
          <li><strong>Błędy wracają same</strong> Zadanie z błędem pojawia się znowu po kilku dniach, aż wyjdzie dobrze.</li>
          <li><strong>{probne.length} egzaminy próbne</strong> W soboty, od {dataPl(probne[0], false)} do {dataPl(probne[probne.length - 1], false)}. Na arkuszach, których dziecko wcześniej u nas nie widziało.</li>
        </ol>
        <p className="lead-dark steps-baza">W środku: {ile(BAZA.arkusze, 'arkusze', 'arkuszy')} CKE z lat {BAZA.od}–{BAZA.do}, razem {ile(BAZA.zadania, 'zadania', 'zadań')} z 7 działów. Czas jest taki, jaki CKE dała na dany arkusz: 100 albo 125 minut.</p>
      </section>

      <section id="poznaj-z8" className="z8-band">
        <div className="wrap">
          <h2>Wiedza rośnie. Z8 razem z nią.</h2>
          <p className="lead-dark">Z8 to wirtualny towarzysz nauki: robot, który rozwija się, gdy dziecko rozwiązuje zadania. Pokazuje efekt pracy od razu i tak zachęca do regularnej nauki.</p>
          <ol className="cykl">
            <li><strong>Zadanie</strong> Z codziennego zestawu albo arkusza CKE.</li>
            <li><strong>Informacja zwrotna</strong> Co jest dobrze i skąd wziął się błąd.</li>
            <li><strong>XP</strong> Za wykonaną pracę, więcej za dobre odpowiedzi.</li>
            <li><strong>Rozwój Z8</strong> Nowe formy za XP, kolory i tła za kryształy.</li>
          </ol>
          <DrzewoZ8 />
          <p className="drzewo-opis">Ścieżka to tylko wygląd. Można ją zmienić w każdej chwili.</p>
          <p className="card z8-rodzic"><strong>Dla rodzica:</strong> Z8 rozwija się za rozwiązane zadania, a nie za czas przed ekranem. Do XP liczy się najwyżej {ZESTAWY_W_TYGODNIU} zestawów w tygodniu, a kryształów nie można kupić za pieniądze.</p>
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

      <section id="dla-rodzica" className="wrap rodzic-pytania">
        <h2>Panel rodzica odpowiada na trzy pytania</h2>
        <p className="lead-dark">Nie musisz znać matematyki ani siedzieć obok. To dane przykładowe: Tomek ma jeszcze dużo pracy.</p>
        <ol className="pytania start">
          <li className="card">
            <h3>Czy moje dziecko uczy się regularnie?</h3>
            <ul className="dni7" aria-hidden="true">{WYCINEK.tydzien.dni.map((byla, i) => <li key={i} className={byla ? 'byla' : ''}><i /></li>)}</ul>
            <p><strong>Jeszcze nie.</strong> W ostatnich 7 dniach {ile(WYCINEK.tydzien.zestawy, 'zestawy', 'zestawów', 'zestaw')}, a plan to {ZESTAWY_W_TYGODNIU}.</p>
          </li>
          <li className="card">
            <h3>Gdzie traci najwięcej punktów?</h3>
            <p><strong>Tu: {WYCINEK.dzial}.</strong> W 3 ostatnich arkuszach uciekło {WYCINEK.stracone} pkt. Codzienny zestaw ma teraz więcej takich zadań.</p>
            <p>Wyniki arkuszy: {WYCINEK.wyniki.join(' → ')} z 30 pkt.</p>
          </li>
          <li className="card">
            <h3>Jak mogę pomóc?</h3>
            <div className="jak-pomoc"><p>Poproś o wytłumaczenie Ci na głos jednego zadania. Nie musisz znać rozwiązania.</p></div>
          </li>
        </ol>
      </section>

      <section className="wrap profile">
        <h2>Różne punkty startowe. Jeden cel — jak najlepszy wynik.</h2>
        <div className="profile-karty">
          {PROFILE.map((p) => (
            <article key={p.kid} className="card">
              <h3>{p.imie} — {p.cel}</h3>
              <p className="profil-wynik"><strong>{p.wyniki.join(' → ')} pkt</strong><span className="pill badge-ok">+{p.wyniki[2] - p.wyniki[0]} pkt</span></p>
              <div className="profil-os" aria-hidden="true">
                <i style={{ left: `${(p.wyniki[0] / 30) * 100}%`, right: `${100 - (p.wyniki[2] / 30) * 100}%` }} />
                {p.wyniki.map((w) => <b key={w} style={{ left: `${(w / 30) * 100}%` }} />)}
              </div>
              <p className="profil-skala" aria-hidden="true"><span>0</span><span>30 pkt</span></p>
              <p>{p.opis}</p>
              <Link className="btn btn-ghost" to={`/przyklad?u=${p.kid}`}>Zobacz panel {p.dopelniacz} →</Link>
            </article>
          ))}
        </div>
        <p className="muted profile-info">Ola i Tomek to przykładowi uczniowie. Prezentowane wyniki mają charakter demonstracyjny.</p>
      </section>

      <section className="wrap method">
        <h2>Na czym opieramy naukę</h2>
        <p className="lead-dark">Na metodach, które w badaniach poprawiały wyniki uczniów. Są wbudowane w plan, więc nie trzeba o nich myśleć.</p>
        <details className="details-more">
          <summary>Zobacz {METODY.length} metod i badania, z których korzystamy ↓</summary>
          <Metody lista={METODY} />
          <p className="muted" style={{ fontSize: 14 }}>
            W tym wieku bardziej niż pomoc w zadaniach pomaga rozmowa o celu, np. o wymarzonym liceum (Hill i Tyson, 2009).
          </p>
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
            <Link to="/arkusze" className="btn btn-ghost">Wybierz arkusz</Link>
          </div>
          <div className="card price-card glowna">
            <h3>Plan do egzaminu</h3>
            <div className="cena">{zl(OFERTA.egzamin.cena)} <span className="muted">do egzaminu</span></div>
            <ul>
              <li>Plan do {egzamin} i codzienne 20 minut</li>
              <li>Raport błędów i powtórki</li>
              <li>Panel rodzica</li>
              <li>Z8, towarzysz nauki dziecka</li>
              <li>Dwoje dzieci w cenie</li>
              <li>Ocena zadań z kartki przez AI (wkrótce)</li>
            </ul>
            <p className="muted">Cena na start, potem {zl(OFERTA.egzamin.potem)}. Możesz też wziąć {OFERTA.okres.dni} dni za {zl(OFERTA.okres.cena)}. Bez subskrypcji.</p>
            {doKonta('Załóż konto')}
          </div>
        </div>
      </section>

      <section className="wrap faq">
        <h2>Pytania</h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="card">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <section className="final">
        <div className="wrap">
          <div>
            <h2>Zrób pierwszy krok do egzaminu</h2>
            <p>Pierwsze 20 minut może być już dziś.</p>
            {start}
          </div>
          <span ref={koniec}><Z8 mina={koniecWidac ? 'radosc' : 'spokojny'} size={120} ruch={koniecWidac ? 'czesc' : undefined} /></span>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap">
          <Brand />
          <p>Arkusze pochodzą z Centralnej Komisji Egzaminacyjnej. zdaje8.pl nie jest związany z CKE.</p>
          <LinkiPrawne />
        </div>
      </footer>
    </div>
  );
}
