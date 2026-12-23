import { Link } from 'react-router-dom';
import { DEMO_KIDS, type DemoKid } from '../lib/demoData';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { Brand } from '../components/Brand';
import { kontoAktywne } from '../lib/sesja';
import { SHEETS } from '../data/sheets';
import { buildPlan, dataPl } from '../lib/plan';
import { dayKey, EXAM_DATE } from '../lib/store';

// Na stronie obiecujemy tylko to, co działa na produkcji. Ocena zdjęć ma dopisek „wkrótce” do czasu B-22,
// a tydzień próbny i zakup wrócą razem z płatnościami (B-27).

const REJESTRACJA = '/logowanie?nowe=1';

/** Wycinek panelu Tomka z /przyklad. Zgodność z prawdziwym panelem pilnuje tests/landing.test.ts. */
export const WYCINEK = { wyniki: [6, 9, 12], roznica: '+6 pkt', dzial: 'figury płaskie', stracone: 25 };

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

  const start = konto
    ? <Link to={dom} className="btn btn-primary">Moje konto</Link>
    : <Link to={REJESTRACJA} className="btn btn-primary">Załóż konto</Link>;

  return (
    <div className="landing">
      <header className="topbar">
        <div className="wrap">
          <Brand />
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
            <h1>Wiesz, ile punktów masz pewnych. <span className="red">I gdzie uciekają.</span></h1>
            <p className="lead">Dziecko robi codziennie 6 zadań na 20 minut, według planu do egzaminu. Rodzic widzi, co już idzie dobrze, a gdzie uciekają punkty.</p>
            <div className="hero-btns">
              {start}
              <Link to="/przyklad?u=tomek" className="btn btn-ghost-light">Zobacz panel rodzica</Link>
            </div>
          </div>
          <figure className="wycinek start">
            <div className="card dark">
              <h3>Wyniki rosną: {WYCINEK.roznica}</h3>
              <ul className="slupki">
                {WYCINEK.wyniki.map((w, i) => (
                  <li key={w}><strong>{w}</strong><i aria-hidden="true" style={{ height: 8 + (w / 30) * 90 }} />{i + 1}. arkusz</li>
                ))}
              </ul>
              <p>Punkty z 30 możliwych</p>
            </div>
            <div className="card">
              <h3>Najwięcej do odzyskania: {WYCINEK.dzial}</h3>
              <p>W 3 ostatnich arkuszach uciekło tu {WYCINEK.stracone} pkt.</p>
              <div className="jak-pomoc">
                <strong>Jak pomóc</strong>
                <p>Poproś o wytłumaczenie Ci na głos jednego zadania. Nie musisz znać rozwiązania.</p>
              </div>
            </div>
            <figcaption>Tak wygląda panel rodzica. Tomek to przykładowy uczeń.</figcaption>
          </figure>
        </div>
      </section>

      <section className="wrap steps">
        <h2>Plan do {egzamin}</h2>
        <ol className="steps-list">
          <li><strong>Arkusz na start</strong> Jeden pełny arkusz CKE z zegarem. Pokazuje, od których działów zacząć.</li>
          <li><strong>Codziennie 20 minut</strong> 6 zadań, 5 dni w tygodniu. Więcej z działu, w którym ucieka najwięcej punktów.</li>
          <li><strong>Błędy wracają same</strong> Zadanie z błędem pojawia się znowu po kilku dniach, aż wyjdzie dobrze.</li>
          <li><strong>{probne.length} egzaminy próbne</strong> W soboty, od {dataPl(probne[0], false)} do {dataPl(probne[probne.length - 1], false)}. Na arkuszach, których dziecko wcześniej u nas nie widziało.</li>
        </ol>
        <p className="lead-dark steps-baza">W środku jest {SHEETS.length} arkuszy CKE z lat {Math.min(...lata)}–{Math.max(...lata)}, razem {zadan} zadań z 7 działów. Czas jest taki, jaki CKE dała na dany arkusz: 100 albo 125 minut.</p>
      </section>

      <section id="rodzic" className="parent-band">
        <div className="wrap">
          <h2>Zobacz panel, zanim założysz konto</h2>
          <p className="lead-dark">Dwoje przykładowych uczniów po 3 arkuszach. Zobaczysz wyniki, działy, historię nauki i podpowiedź, jak pomóc.</p>
          <div className="demo-kids">
            {(Object.keys(DEMO_KIDS) as DemoKid[]).map((k) => (
              <Link key={k} className="demo-kid" to={`/przyklad?u=${k}`}>
                <span className="demo-name">{DEMO_KIDS[k].name}</span>
                <span className="muted">{DEMO_KIDS[k].label}</span>
                <span className="demo-pts">{k === 'ola' ? '21 → 25 → 28 pkt' : `${WYCINEK.wyniki.join(' → ')} pkt`}</span>
                <span className="demo-go">Otwórz panel →</span>
              </Link>
            ))}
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

      <section className="wrap pricing">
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
