import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TopbarUcznia } from '../components/Brand';
import { useAdres } from '../components/Tryb';
import { Ewolucja, Forma, PasekXp, Z8 } from '../components/Z8';
import { IleKrysztalow } from '../components/Krysztal';
import { WygladZ8 } from '../components/WygladZ8';
import { saldo } from '../lib/krysztaly';
import { SCIEZKI, ZESTAWY_W_TYGODNIU, dopiszXp, mojZ8, nazwaZ8, opisXp, wybierzSciezke } from '../lib/xp';

const tygodnie = (n: number) => {
  const kilka = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
  return n === 1 ? '1 tydzień' : `${n} ${kilka ? 'tygodnie' : 'tygodni'}`;
};

/** „Mój Z8” (B-31): robot, najbliższa forma i 3 ścieżki. Bez czerwonego przycisku, bo naukę zaczyna się na Starcie. */
export default function MojZ8() {
  const adres = useAdres();
  const [stan, setStan] = useState(() => dopiszXp());
  const [poprzedni, setPoprzedni] = useState<typeof stan>(); // po wyborze ścieżki: z czego Z8 się zmienia
  const brakProbnych = stan.probne.potrzebne - stan.probne.napisane;
  const brakuje = stan.nastepny === undefined ? 0 : stan.nastepny - stan.xp;
  return (
    <>
      <TopbarUcznia />
      <main className="narrow start" style={{ padding: '16px 16px 60px' }}>
        <div className="z8-gora">
          <Link to={adres('/uczen')} className="start-link" style={{ margin: 0 }}>← Start</Link>
          <button className="saldo" onClick={() => document.getElementById('wyglad')?.scrollIntoView()}>
            <IleKrysztalow n={saldo()} /><span className="sr-only">, przejdź do wyglądu Z8</span>
          </button>
        </div>
        <section className="card moj-z8">
          <span className="scena" data-tlo={stan.tlo}><span className="z8-ruch unosi">
            {poprzedni ? <Ewolucja key={stan.sciezka} z={poprzedni} na={stan} size={168} /> : <Z8 mina="spokojny" stan={stan} size={168} />}
          </span></span>
          <h1 style={{ fontSize: 30 }}>{nazwaZ8(stan)}</h1>
          <PasekXp stan={stan} />
          <p>
            <strong>{opisXp(stan)}</strong>
            {brakuje > 0 && <><br />Do {stan.poziom ? 'następnej formy' : 'pierwszej ewolucji'} brakuje {brakuje} XP.</>}
            {stan.poziom === 4 && brakProbnych > 0 && <><br />Ostatnia forma wymaga też egzaminów próbnych: masz {stan.probne.napisane} z {stan.probne.potrzebne}.</>}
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
                    <span key={n} className={n <= stan.poziom ? undefined : 'zamknieta'}><Forma sciezka={s.id} poziom={n} size={58} kolor={stan.kolor} /></span>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <WygladZ8 stan={stan} onZmiana={() => { setPoprzedni(undefined); setStan(mojZ8()); }} />

        <div className="card zwin"><details>
          <summary>Skąd są XP i kryształy?</summary>
          <div className="tresc skad-xp"><p><strong>XP</strong> zmieniają formę Z8:</p><ul>
            <li>„Dzisiejsze 20 minut”: od 24 do 72 XP. Im więcej dobrych odpowiedzi, tym więcej.</li>
            <li>„Poćwicz wybrany dział” i „Ćwicz teraz”: 2 XP za dobrą odpowiedź, do 10 XP dziennie, 3 dni w tygodniu.</li>
            <li>Pełny arkusz, każdy liczony raz: od 30 do 90 XP, zależnie od wyniku.</li>
            <li>Opanowany dział: 40 XP, każdy dział raz. Potrzeba co najmniej 10 zadań i 85% dobrych odpowiedzi.</li>
          </ul>
          <p><strong>Kryształy</strong> zmieniają wygląd Z8:</p><ul>
            <li>Dobra odpowiedź w „Dzisiejszych 20 minutach”: 1.</li>
            <li>5 zestawów w tygodniu: 10.</li>
            <li>Pełny arkusz, każdy liczony raz: 20.</li>
            <li>Opanowany dział, każdy raz: 30.</li>
            <li>Nowa forma Z8: 50.</li>
          </ul>
          <p>W tygodniu liczy się 5 najlepszych zestawów, więc weekend możesz mieć wolny.</p></div>
        </details></div>
      </main>
    </>
  );
}
