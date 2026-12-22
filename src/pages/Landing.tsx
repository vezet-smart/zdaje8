import { Link, useNavigate } from 'react-router-dom';
import { DEMO_KIDS, loadDemo, type DemoKid } from '../lib/demoData';
import { Brand } from '../components/Brand';
import { kontoAktywne } from '../lib/sesja';
import { PointsGrid } from '../components/PointsGrid';

const FAQ: [string, string][] = [
  ['Skąd są zadania?', 'Z prawdziwych arkuszy egzaminu ósmoklasisty publikowanych przez CKE. Wyjaśnienia i wskazówki piszemy sami.'],
  ['Jak AI ocenia zadania otwarte?', 'Według tych samych kryteriów, których używają egzaminatorzy CKE. AI pokazuje, jak odczytało rozwiązanie, które kryteria są spełnione i ile punktów przyznaje. To ocena orientacyjna, a jeśli się z nią nie zgadzasz, możesz ją zgłosić.'],
  ['Czy można rozwiązywać na kartce?', 'Tak. Zadania otwarte można rozwiązać na papierze, zrobić zdjęcie i dać je do oceny. Można też wpisać rozwiązanie z klawiaturą matematyczną.'],
  ['Ile to kosztuje?', 'Jedna opłata do dnia egzaminu, bez subskrypcji. Najpierw tydzień za darmo.'],
];

export default function Landing() {
  const nav = useNavigate();
  const konto = kontoAktywne();
  const show = (k: DemoKid) => { loadDemo(k); nav('/rodzic'); };
  return (
    <div className="landing">
      <header className="topbar">
        <div className="wrap">
          <Brand />
          <div className="spacer" />
          {konto ? (
            <Link to={konto.rola === 'uczen' ? '/uczen' : '/rodzic'} className="btn btn-ghost-light">Moje konto</Link>
          ) : (
            <Link to="/logowanie" className="btn btn-ghost-light">Zaloguj się</Link>
          )}
          <Link to="/uczen" className="btn btn-primary">Zacznij</Link>
        </div>
      </header>

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="label" style={{ color: 'var(--mustard)' }}>Egzamin ósmoklasisty z matematyki</p>
            <h1>Wiesz, ile punktów masz pewnych. <span className="red">I gdzie uciekają.</span></h1>
            <p className="lead">Prawdziwe arkusze CKE z zegarem. Zamknięte sprawdzają się od razu, otwarte ocenia AI według kryteriów egzaminatorów. Rodzic widzi postęp bez zaglądania przez ramię.</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/uczen" className="btn btn-primary">Rozwiąż pierwszy arkusz</Link>
              <a href="#rodzic" className="btn btn-ghost-light">Jak to widzi rodzic</a>
            </div>
          </div>
          <div className="card dark hero-card" aria-label="Przykładowy wynik arkusza">
            <div className="label" style={{ color: 'var(--muted-on-dark)' }}>Przykład wyniku</div>
            <div style={{ fontSize: 48, fontWeight: 800 }}>19<span style={{ fontSize: 22, color: 'var(--muted-on-dark)' }}> / 30 pkt</span></div>
            <PointsGrid sure={19} near={5} max={30} dark />
            <p style={{ color: 'var(--muted-on-dark)', fontSize: 14, marginBottom: 0 }}>Żółte to punkty „blisko”: zadania otwarte, w których zabrakło jednego kroku.</p>
          </div>
        </div>
      </section>

      <section className="wrap steps">
        <h2>Jak to działa</h2>
        <ol className="steps-list">
          <li><strong>Codziennie 20 minut.</strong> 6 zadań dobranych na dziś. Dziecko nic nie wybiera, tylko klika „Zaczynam”.</li>
          <li><strong>Pełny arkusz co 2–3 tygodnie.</strong> 125 minut, prawdziwy arkusz CKE, ten sam układ punktów co na egzaminie.</li>
          <li><strong>Ocena według CKE.</strong> Zamknięte sprawdzają się same. Otwarte ocenia AI według kryteriów egzaminatorów i pokazuje, za co dało punkty.</li>
          <li><strong>Raport: co dalej.</strong> Ile punktów uciekło, w którym dziale i co ćwiczyć. Błędy same wracają w powtórkach.</li>
        </ol>
      </section>

      <section className="wrap method">
        <h2>Na czym opieramy naukę</h2>
        <p className="lead-dark">Bez sztuczek motywacyjnych. Sześć metod, które w badaniach poprawiały wyniki uczniów, wbudowanych tak, żeby nie trzeba było o nich myśleć.</p>
        <div className="method-grid">
          {[
            ['Rozwiązywanie zamiast czytania', 'Uczeń sam rozwiązuje zadania, zamiast czytać notatki. To jedna z dwóch metod najwyżej ocenionych w przeglądzie 10 technik nauki.', 'Dunlosky i in., 2013; Yang i in., 2021 (222 badania w klasach)'],
            ['Powtórki w odstępach', 'Zadanie z błędem wraca po 3 dniach, potem po tygodniu i po 3 tygodniach. Wiedza zostaje dłużej niż po nauce na raz.', 'Carpenter, Pan i Butler, 2022; Murray i in., 2025 (matematyka)'],
            ['Działy przemieszane', 'Dwa kolejne zadania nigdy nie są z tego samego działu, jak na egzaminie. Uczeń uczy się rozpoznawać, jaką metodą rozwiązać zadanie.', 'Rohrer i in., 2020 (54 klasy 7.); Brunmair i Richter, 2019'],
            ['Trudność na miarę', 'Zestaw jest dobrany tak, żeby dziecko trafiało około 80% zadań: dość trudno, żeby się uczyć, dość łatwo, żeby się nie zniechęcić.', 'Rosenshine, 2012'],
            ['Najpierw przykład', 'Zanim dziecko wróci do zadania, w którym się pomyliło, widzi podobne zadanie rozwiązane krok po kroku. Potem robi swoje.', 'Barbieri i in., 2023 (55 badań z matematyki)'],
            ['Błąd z wyjaśnieniem', 'Przy każdej złej odpowiedzi aplikacja pokazuje, skąd ten błąd się bierze, a nie tylko „źle”. Tak błąd uczy, zamiast zniechęcać.', 'Metcalfe, 2017; Wisniewski, Zierer i Hattie, 2020'],
          ].map(([t, d, src]) => (
            <div key={t} className="method-card">
              <strong>{t}</strong>
              <p>{d}</p>
              <span className="muted">{src}</span>
            </div>
          ))}
        </div>
        <p className="muted" style={{ fontSize: 14, marginTop: 14 }}>
          Dla rodzica: badania pokazują, że w tym wieku bardziej niż pomoc w zadaniach pomaga rozmowa o celu, np. o wymarzonym liceum (Hill i Tyson, 2009). Dlatego wskazówki w panelu rodzica nie wymagają tłumaczenia matematyki.
        </p>
      </section>

      <section id="rodzic" className="parent-band">
        <div className="wrap">
          <h2>Panel rodzica</h2>
          <div className="grid-3">
            <div className="card"><strong>Wynik i trend</strong><p className="muted">Punkty z kolejnych arkuszy na jednym wykresie.</p></div>
            <div className="card"><strong>Słabe działy</strong><p className="muted">Gdzie dziecko traci punkty: procenty, bryły, równania.</p></div>
            <div className="card"><strong>Regularność</strong><p className="muted">Dni z nauką i zrobione zestawy w ostatnim tygodniu.</p></div>
          </div>
          <p style={{ marginTop: 14 }}>Przy każdej ocenie AI widzisz odczyt rozwiązania i kryteria CKE, więc wiesz, skąd wzięły się punkty. Ocena jest orientacyjna, a błędną możesz zgłosić.</p>
          <div className="demo-pick">
            <strong>Zobacz przykładowy panel rodzica</strong>
            <p className="muted" style={{ margin: '4px 0 12px' }}>Dwoje uczniów po 3 arkuszach CKE. Dane przykładowe, możesz je potem usunąć jednym kliknięciem.</p>
            <div className="demo-kids">
              {(Object.keys(DEMO_KIDS) as DemoKid[]).map((k) => {
                const d = DEMO_KIDS[k];
                const pts = k === 'ola' ? '21 → 25 → 28 pkt' : '6 → 9 → 12 pkt';
                return (
                  <button key={k} className="demo-kid" onClick={() => show(k)}>
                    <span className="demo-name">{d.name}</span>
                    <span className="muted">{d.label}</span>
                    <span className="demo-pts">{pts}</span>
                    <span className="demo-go">Otwórz panel rodzica →</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap pricing">
        <h2>Cena</h2>
        <div className="card price-card">
          <div className="label muted">Dostęp do dnia egzaminu</div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>49 zł <span className="muted" style={{ fontSize: 18, fontWeight: 600 }}>jednorazowo</span></div>
          <p className="muted" style={{ marginTop: 0 }}>Cena dla pierwszych 200 rodzin, potem 69 zł. Bez subskrypcji i automatycznych odnowień.</p>
          <ul>
            <li>Wszystkie arkusze CKE w aplikacji</li>
            <li>Ocena zadań otwartych przez AI ze zdjęcia lub z tekstu</li>
            <li>Panel rodzica</li>
          </ul>
          <Link to="/uczen" className="btn btn-primary">Tydzień za darmo</Link>
          <p className="muted" style={{ fontSize: 13 }}>Tydzień próbny: pełny dostęp, panel rodzica i 5 ocen zdjęć.</p>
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
          <p>Zadania pochodzą z arkuszy Centralnej Komisji Egzaminacyjnej. zdaje8.pl nie jest związany z CKE.</p>
        </div>
      </footer>
    </div>
  );
}
