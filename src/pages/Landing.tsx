import { useEffect, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import origin from '../assets/z8/spokojny.webp';
import { DEMO_KIDS, type DemoKid } from '../lib/demoData';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { Brand } from '../components/Brand';
import { Forma, NoweXp, PasekXp, Z8 } from '../components/Z8';
import { kontoAktywne } from '../lib/sesja';
import { SHEETS } from '../data/sheets';
import type { DailySet } from '../lib/daily';
import { buildPlan, dataPl } from '../lib/plan';
import { dayKey, EXAM_DATE } from '../lib/store';
import { opisXp, SCIEZKI, stanZ8, xpZestawu, type ZapisXp } from '../lib/xp';

// Na stronie obiecujemy tylko to, co działa na produkcji. Ocena zdjęć ma dopisek „wkrótce” do czasu B-22,
// a tydzień próbny i zakup wrócą razem z płatnościami (B-27).
// Z8 (B-36): tylko XP, ścieżki i odznaki, bo to działa. Kryształy dopiero po B-34. U rodzica bez XP i robota (B-31).

const REJESTRACJA = '/logowanie?nowe=1';

/** Wycinek panelu Tomka z /przyklad. Zgodność z prawdziwym panelem pilnuje tests/landing.test.ts. */
export const WYCINEK = { wyniki: [6, 9, 12], roznica: '+6 pkt', dzial: 'figury płaskie', stracone: 25 };

/** Przykładowy tydzień ucznia. XP i próg liczy ta sama mechanika co w aplikacji, więc nie rozjadą się z nią. */
const zestaw = (date: string, wyniki: number[]): DailySet => {
  const keys = [1, 2, 3, 4, 5, 6].map((n) => `przyklad#${n}`);
  return { date, keys, done: Object.fromEntries(wyniki.map((w, i) => [keys[i], w])) };
};
const PIATEK = '2027-01-15';
const ZROBIONE = ['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14'].map((d) => zestaw(d, [1, 1, 0, 1, 1, 0]));
const W_TRAKCIE = zestaw(PIATEK, [1, 1, 0]);
const UKONCZONY = zestaw(PIATEK, [1, 1, 0, 1, 0, 1]);
const stanPo = (dzis: DailySet) =>
  stanZ8(Object.fromEntries([...ZROBIONE, dzis].map((s) => [s.date, xpZestawu(s)])) as ZapisXp, {}, PIATEK);

const SEKCJE = [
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
  ['Czy Z8 to gra?', 'Nie. zdaje8 to przygotowanie do egzaminu. Z8 rozwija się przy okazji rozwiązywania zadań i powtórek.'],
  ['Czy robot daje przewagę w nauce?', 'Nie. Wybór wyglądu nie zmienia dostępu do zadań ani pomocy, a XP to nie punkty z egzaminu.'],
  ['Czy trzeba codziennie wchodzić do aplikacji?', 'Nie. Plan zakłada 5 dni nauki w tygodniu i co jakiś czas pełny arkusz w weekend. Przerwa nie odbiera zdobytych XP.'],
  ['Czy można rozwiązywać na kartce?', 'Tak, a przy pełnym arkuszu nawet to polecamy, bo tak jest na egzaminie. Odpowiedzi do zadań zamkniętych zaznacza się w aplikacji.'],
  ['Co się stanie ze zdjęciem kartki?', 'Gdy ocena zdjęć ruszy, zdjęcie trafi do dostawcy AI tylko po to, żeby ocenić zadanie. Na naszym serwerze go nie zapisujemy, do czasu oceny jest tylko w otwartej karcie przeglądarki. W aplikacji zostają odczytane rozwiązanie i punkty.'],
  ['Czy AI może się pomylić?', 'Może, dlatego ocena jest orientacyjna. Obok punktów widać odczytane rozwiązanie i kryteria CKE, a ocenę, z którą się nie zgadzacie, można oznaczyć.'],
  ['Skąd są zadania?', 'Z prawdziwych arkuszy egzaminu ósmoklasisty publikowanych przez CKE. Część ćwiczeń układamy sami, w stylu egzaminu i z nowymi liczbami. Wyjaśnienia też są nasze.'],
];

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

export default function Landing() {
  const konto = kontoAktywne();
  const dom = konto?.rola === 'uczen' ? '/uczen' : '/rodzic';
  // Terminy jak u nowego ucznia, który zaczyna dziś.
  const plan = buildPlan({ examDate: EXAM_DATE, today: dayKey(), attempts: [], log: {}, activity: {} });
  const probne = plan.probne.map((p) => p.date);
  const zadan = SHEETS.reduce((n, s) => n + s.tasks.length, 0);
  const lata = SHEETS.map((s) => Number(s.date.slice(0, 4)));
  const egzamin = dataPl(EXAM_DATE, false);

  const wTrakcie = stanPo(W_TRAKCIE);
  // Strona rysuje się dopiero po sprawdzeniu konta, więc przeglądarka sama nie trafi do sekcji z adresu.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  const start = konto
    ? <Link to={dom} className="btn btn-primary">Moje konto</Link>
    : <Link to={REJESTRACJA} className="btn btn-primary">Załóż konto</Link>;

  return (
    <div className="landing">
      <header className="topbar">
        <div className="wrap">
          <Brand />
          <nav className="nav landing-nav" aria-label="Na tej stronie">
            {SEKCJE.map(([id, nazwa]) => <Kotwica key={id} id={id}>{nazwa}</Kotwica>)}
          </nav>
          <div className="spacer" />
          {konto
            ? <Link to={dom} className="btn btn-ghost-light">Moje konto</Link>
            : <Link to="/logowanie" className="btn btn-ghost-light">Zaloguj się</Link>}
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="hero-data">Matematyka, egzamin ósmoklasisty {egzamin}{plan.daysLeft > 0 && `. Zostało ${plan.daysLeft} dni.`}</p>
            <h1>20 minut dziennie. <span className="red">Krok bliżej egzaminu.</span></h1>
            <p className="lead">Dziecko rozwiązuje 6 zadań według planu, poprawia błędy i rozwija własnego robota Z8. Ty widzisz wyniki, regularność i to, nad czym warto jeszcze popracować.</p>
            <div className="hero-btns">
              {start}
              <Kotwica id="jak-to-dziala" className="btn btn-ghost-light">Zobacz, jak działa</Kotwica>
            </div>
            <Link to="/przyklad?u=tomek" className="hero-link">Zobacz przykładowy panel rodzica</Link>
          </div>
          <figure className="wycinek hero-uczen start">
            <img className="hero-z8" src={origin} alt="Robot Z8 z emblematem ósemki" width={176} height={176} fetchPriority="high" />
            <div className="card">
              <h3>Dzisiejsze 20 minut</h3>
              <p>6 zadań z różnych działów. Zrobione 3 z 6.</p>
              <div className="daily-dots" aria-hidden="true">
                {W_TRAKCIE.keys.map((k) => <span key={k} className={W_TRAKCIE.done[k] === undefined ? '' : W_TRAKCIE.done[k] ? 'ok' : 'bad'} />)}
              </div>
              <div className="hero-xp">
                <span className="z8-pasek-opis"><strong>Mój Z8</strong><span className="muted">{opisXp(wTrakcie)}</span></span>
                <PasekXp stan={wTrakcie} />
              </div>
            </div>
            <figcaption>Przykładowy widok ucznia</figcaption>
          </figure>
        </div>
      </section>

      <ul className="wrap konkrety">
        <li><strong>6 zadań</strong> w zestawie</li>
        <li><strong>ok. 20 minut</strong> dziennie</li>
        <li><strong>5 dni</strong> w tygodniu</li>
        <li><strong>arkusze CKE</strong> z lat {Math.min(...lata)}–{Math.max(...lata)}</li>
      </ul>

      <section id="jak-to-dziala" className="wrap steps">
        <h2>Plan do egzaminu, dzień po dniu</h2>
        <ol className="steps-list">
          <li><strong>Arkusz na start</strong> Jeden pełny arkusz CKE z zegarem. Pokazuje, od których działów zacząć.</li>
          <li><strong>Codziennie 20 minut</strong> 6 zadań, 5 dni w tygodniu. Więcej z działu, w którym ucieka najwięcej punktów.</li>
          <li><strong>Błędy wracają same</strong> Zadanie z błędem pojawia się znowu po kilku dniach, aż wyjdzie dobrze.</li>
          <li><strong>{probne.length} egzaminy próbne</strong> W soboty, od {dataPl(probne[0], false)} do {dataPl(probne[probne.length - 1], false)}. Na arkuszach, których dziecko wcześniej u nas nie widziało.</li>
        </ol>
        <p className="lead-dark steps-baza">W środku jest {SHEETS.length} arkuszy CKE z lat {Math.min(...lata)}–{Math.max(...lata)}, razem {zadan} zadań z 7 działów. Czas jest taki, jaki CKE dała na dany arkusz: 100 albo 125 minut.</p>
      </section>

      <section id="poznaj-z8" className="z8-band">
        <div className="wrap">
          <h2>Wiedza rośnie. Z8 razem z nią.</h2>
          <p className="lead-dark">Na początku każdy ma tego samego robota. Rozwiązujesz zadania, zdobywasz XP i odblokowujesz kolejne formy. Z8 rozwija się dzięki nauce, a nie dzięki czasowi w aplikacji.</p>
          <div className="drzewo">
            <div className="drzewo-start">
              <Z8 mina="radosc" size={132} />
              <strong>Z8 na start</strong>
            </div>
            <ul>
              {SCIEZKI.map((x) => (
                <li key={x.id}>
                  <Forma sciezka={x.id} poziom={1} size={150} loading="lazy" />
                  <h3>{x.nazwa}</h3>
                  <span>{x.opis}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="drzewo-opis">Wybierasz tylko wygląd i możesz go później zmienić. Każda ścieżka daje taki sam dostęp do nauki.</p>
          <div className="grid-2 z8-za-co">
            <div className="card">
              <h3>XP</h3>
              <p>Za ukończone zestawy, pełne arkusze i opanowane działy. Więcej dobrych odpowiedzi w zestawie to więcej XP. To nie są punkty z egzaminu.</p>
            </div>
            <div className="card">
              <h3>Odznaki</h3>
              <p>Za regularność i postęp, na przykład za 5 zestawów w tygodniu, 10 poprawionych błędów albo opanowany dział.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap widoki">
        <h2>Dwa widoki. Jeden cel.</h2>
        <div className="widoki-grid">
          <div className="widok">
            <span className="label">Uczeń</span>
            <h3>Wiesz, co masz dziś zrobić</h3>
            <p>Otwierasz dzienny zestaw, rozwiązujesz zadania i widzisz swój postęp.</p>
            <ul className="korzysci">
              <li>6 zadań i jasny kolejny krok</li>
              <li>Powtórki tego, co sprawiło trudność</li>
              <li>Własny Z8, jego formy i odznaki</li>
            </ul>
            <figure className="wycinek start">
              <div className="card dark">
                <span className="label na-dzis">Na dziś gotowe</span>
                <div className="wynik-zestawu">4 / 6 <span>dobrze</span></div>
                <p>Zadania z błędem (2) wrócą za 3 dni. Wtedy pójdą łatwiej.</p>
                <div className="po-zestawie">
                  <Z8 mina="radosc" size={96} />
                  <div className="po-zestawie-tresc"><NoweXp xp={xpZestawu(UKONCZONY)} przed={0} stan={stanPo(UKONCZONY)} /></div>
                </div>
              </div>
              <figcaption>Przykładowy ekran po skończonym zestawie</figcaption>
            </figure>
          </div>
          <div className="widok" id="dla-rodzica">
            <span className="label">Rodzic</span>
            <h3>Widzisz postępy, a nie tylko czas przed ekranem</h3>
            <p>Wyniki arkuszy, regularność, działy do poprawy i podpowiedzi, jak pomóc dziecku. Bez znajomości matematyki.</p>
            <figure className="wycinek start">
              <div className="card dark">
                <h4>Wyniki rosną: {WYCINEK.roznica}</h4>
                <ul className="slupki">
                  {WYCINEK.wyniki.map((w, i) => (
                    <li key={w}><strong>{w}</strong><i aria-hidden="true" style={{ height: 8 + (w / 30) * 90 }} />{i + 1}. arkusz</li>
                  ))}
                </ul>
                <p>Punkty z 30 możliwych</p>
              </div>
              <div className="card">
                <h4>Najwięcej do odzyskania: {WYCINEK.dzial}</h4>
                <p>W 3 ostatnich arkuszach uciekło tu {WYCINEK.stracone} pkt.</p>
                <div className="jak-pomoc">
                  <strong>Jak pomóc</strong>
                  <p>Poproś o wytłumaczenie Ci na głos jednego zadania. Nie musisz znać rozwiązania.</p>
                </div>
              </div>
              <figcaption>Przykładowe dane, nie są prognozą wyniku egzaminu</figcaption>
            </figure>
            <div className="demo-kids">
              {(Object.keys(DEMO_KIDS) as DemoKid[]).reverse().map((k) => (
                <Link key={k} className="demo-kid" to={`/przyklad?u=${k}`}>
                  <span className="demo-go">Zobacz panel {k === 'ola' ? 'Oli' : 'Tomka'} →</span>
                  <span className="muted">{k === 'ola' ? '21 → 25 → 28 pkt' : `${WYCINEK.wyniki.join(' → ')} pkt`}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap ocena">
        <div>
          <h2>Ocena zadań z kartki <span className="wkrotce">wkrótce</span></h2>
          <p className="lead-dark">Dziecko rozwiązuje na papierze i robi zdjęcie. AI sprawdza je według kryteriów CKE i pokazuje, za co są punkty, a gdzie jest błąd.</p>
          <p className="muted">Do tego czasu punkty za zadania otwarte wpisuje się ręcznie. Zamknięte sprawdzają się same już dziś.</p>
        </div>
        <figure className="card ocena-przyklad">
          <figcaption className="muted">Przykład: rozwiąż równanie 2(x − 3) = 10</figcaption>
          <div className="kartka">
            <span>2x − 6 = 10</span>
            <span className="zle">2x = 4</span>
            <span>x = 2</span>
          </div>
          <ul>
            <li><b className="ok-znak">✓</b> Nawias otwarty poprawnie</li>
            <li><b className="zle-znak">✗</b> 10 + 6 to 16, więc 2x = 16 i x = 8</li>
          </ul>
          <strong className="ocena-pkt">1 z 2 pkt</strong>
        </figure>
      </section>

      <section className="wrap method">
        <h2>Na czym opieramy naukę</h2>
        <p className="lead-dark">Na metodach, które w badaniach poprawiały wyniki uczniów. Są wbudowane w plan, więc nie trzeba o nich myśleć.</p>
        <Metody lista={METODY.slice(0, 3)} />
        <details className="details-more">
          <summary>Jeszcze 3 metody i wskazówka dla rodzica ↓</summary>
          <Metody lista={METODY.slice(3)} />
          <p className="muted" style={{ fontSize: 14 }}>
            W tym wieku bardziej niż pomoc w zadaniach pomaga rozmowa o celu, np. o wymarzonym liceum (Hill i Tyson, 2009).
          </p>
        </details>
      </section>

      <section id="cena" className="wrap pricing">
        <h2>Cena</h2>
        <p className="feedback info cena-info">Płatności jeszcze nie ruszyły. Na razie wszystko, co już działa, jest otwarte za darmo.</p>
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
            <div className="cena">49 zł <span className="muted">jednorazowo</span></div>
            <ul>
              <li>Plan do {egzamin} i codzienne 20 minut</li>
              <li>Raport błędów i powtórki</li>
              <li>Panel rodzica</li>
              <li>Dwoje dzieci w cenie</li>
              <li>Ocena zadań z kartki przez AI (wkrótce)</li>
            </ul>
            <p className="muted">Cena dla pierwszych 200 rodzin, potem 69 zł. Bez subskrypcji.</p>
            {start}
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
          <Z8 mina="spokojny" size={120} />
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
