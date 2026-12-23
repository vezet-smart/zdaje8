import { useState, type ReactNode } from 'react';
import type { AnswerMap } from '../data/types';
import { DEMO, DEMO_ZADANIE as task } from '../data/demo';
import { scoreClosed } from '../lib/grading';
import { poDemo } from '../lib/przykladZ8';
import { WidokZadania } from './WidokZadania';
import { NoweXp, Z8 } from './Z8';

/**
 * Jedno zadanie do zrobienia bez konta (B-39). Wszystko liczy przeglądarka i nic nie jest zapisywane:
 * ani odpowiedź, ani XP, ani czas nauki.
 */
export function WyprobujZadanie({ cta }: { cta: ReactNode }) {
  const [odp, setOdp] = useState<AnswerMap[number]>();
  const [sprawdzone, setSprawdzone] = useState(false);
  const dobrze = sprawdzone && scoreClosed(task, odp as string) === task.points;
  const po = sprawdzone ? poDemo(dobrze) : null;

  return (
    <div className="demo-zadanie">
      <WidokZadania task={task} answer={odp} onAnswer={setOdp} reveal={sprawdzone} title="Zadanie z egzaminu" skadBlad={(_, [litera]) => task.bledy?.[litera]} />
      {!po && (
        <button className="btn btn-primary" disabled={odp === undefined} onClick={() => setSprawdzone(true)}>Sprawdź odpowiedź</button>
      )}
      <div role="status">
        {po && (
          <div className="card dark demo-wynik">
            <Z8 mina={dobrze ? 'radosc' : 'spokojny'} size={104} ruch={dobrze ? 'podskok-wysoki' : 'czesc'} />
            <div>
              <h3>{dobrze ? 'Dobrze!' : 'Teraz wiadomo, skąd ten błąd'}</h3>
              <p>{dobrze ? 'Z8 rośnie z każdym rozwiązanym zadaniem.' : 'W aplikacji to zadanie wróci za 3 dni. XP jest też za samą próbę.'}</p>
              <NoweXp xp={po.xp} przed={0} stan={po.stan} swiezo />
            </div>
          </div>
        )}
      </div>
      {po && <div className="demo-dalej">{cta}</div>}
      <p className="muted demo-stopka">Zadanie {task.number}, CKE, {DEMO.nazwa}. To przykład: nic nie zapisujemy.</p>
    </div>
  );
}
