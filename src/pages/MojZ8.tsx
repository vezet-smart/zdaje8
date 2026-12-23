import { useState } from 'react';
import { Link } from 'react-router-dom';
import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { Ewolucja, Forma, PasekXp, Z8 } from '../components/Z8';
import { SCIEZKI, ZESTAWY_W_TYGODNIU, dopiszXp, mojZ8, nazwaZ8, opisXp, wybierzSciezke } from '../lib/xp';

const tygodnie = (n: number) => {
  const kilka = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
  return n === 1 ? '1 tydzień' : `${n} ${kilka ? 'tygodnie' : 'tygodni'}`;
};

/** „Mój Z8” (B-31): robot, najbliższa forma i 3 ścieżki. Bez czerwonego przycisku, bo naukę zaczyna się na Starcie. */
export default function MojZ8() {
  const [stan, setStan] = useState(() => dopiszXp());
  const [poprzedni, setPoprzedni] = useState<typeof stan>(); // po wyborze ścieżki: z czego Z8 się zmienia
  const brakuje = stan.nastepny === undefined ? 0 : stan.nastepny - stan.xp;
  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow start" style={{ padding: '16px 16px 60px' }}>
        <Link to="/uczen" className="start-link" style={{ margin: 0 }}>← Start</Link>
        <section className="card moj-z8">
          <span className="z8-ruch unosi">
            {poprzedni ? <Ewolucja key={stan.sciezka} z={poprzedni} na={stan} size={168} /> : <Z8 mina="spokojny" stan={stan} size={168} />}
          </span>
          <h1 style={{ fontSize: 30 }}>{nazwaZ8(stan)}</h1>
          <PasekXp stan={stan} />
          <p>
            <strong>{opisXp(stan)}</strong>
            {brakuje > 0 && <><br />Do {stan.poziom ? 'następnej formy' : 'pierwszej ewolucji'} brakuje {brakuje} XP.</>}
          </p>
          <p>
            W tym tygodniu: <strong>{Math.min(stan.wTygodniu, ZESTAWY_W_TYGODNIU)} z {ZESTAWY_W_TYGODNIU} zestawów</strong>
            {stan.seria > 0 && <><br />Seria: <strong>{tygodnie(stan.seria)}</strong> po {ZESTAWY_W_TYGODNIU} zestawów</>}
          </p>
        </section>

        <section className="card">
          <h2>{stan.doWyboru ? 'Wybierz ścieżkę' : 'Ścieżki'}</h2>
          <p>{stan.poziom ? 'Ścieżkę możesz zmienić w każdej chwili. XP zostają.' : 'Po zebraniu pierwszego progu XP wybierzesz jedną z nich.'}</p>
          {SCIEZKI.map((s) => {
            const moja = stan.sciezka === s.id;
            return (
              <div key={s.id} className="sciezka">
                <div className="sciezka-opis">
                  <span><strong>{s.nazwa}</strong><span className="muted">{s.opis}</span></span>
                  {stan.poziom > 0 && (moja
                    ? <span className="sciezka-moja">Twoja ścieżka</span>
                    : <button className="btn btn-ghost" aria-label={`Wybierz ścieżkę ${s.nazwa}`} onClick={() => { wybierzSciezke(s.id); setPoprzedni(stan); setStan(mojZ8()); window.scrollTo({ top: 0 }); }}>Wybierz</button>)}
                </div>
                <div className="formy">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={n <= stan.poziom ? undefined : 'zamknieta'}><Forma sciezka={s.id} poziom={n} size={58} /></span>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <div className="card zwin"><details>
          <summary>Skąd są XP?</summary>
          <div className="tresc skad-xp"><ul>
            <li>„Dzisiejsze 20 minut”: od 24 do 72 XP. Im więcej dobrych odpowiedzi, tym więcej.</li>
            <li>Pełny arkusz, każdy liczony raz: 90 XP.</li>
            <li>Opanowany dział: 40 XP.</li>
          </ul>
          <p>W tygodniu liczy się 5 najlepszych zestawów, więc weekend możesz mieć wolny.</p></div>
        </details></div>
      </main>
    </>
  );
}
