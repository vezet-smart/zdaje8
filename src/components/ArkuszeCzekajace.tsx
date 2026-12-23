import { getSheet } from '../data/sheets';
import { bezOceny, wynikCzesciowy } from '../lib/autoOcena';
import { shortName } from '../lib/report';
import type { Attempt } from '../lib/store';

const ile = (n: number) =>
  n === 1 ? '1 zadanie otwarte czeka' : n < 5 ? `${n} zadania otwarte czekają` : `${n} zadań otwartych czeka`;

/** Oddane arkusze bez kompletu ocen: zamiast zaniżonego wyniku rodzic widzi, na co czekamy (B-25). */
export function ArkuszeCzekajace({ attempts }: { attempts: Attempt[] }) {
  return attempts.map((a) => {
    const sheet = getSheet(a.sheetId);
    const n = sheet && a.answers ? bezOceny(sheet, a.answers).length : 0;
    const [got, max] = a.perType.zamkniete;
    const otwarte = sheet && a.answers ? wynikCzesciowy(sheet, a.answers).otwarte : [0, 0];
    return (
      <section key={a.id} className="feedback info" style={{ marginBottom: 14 }}>
        <strong>Arkusz {sheet ? shortName(sheet) : a.sheetName}: oddany, wynik częściowy</strong>
        <p>
          {n > 0 ? `${ile(n)} na ocenę.` : 'Oceny są gotowe, dziecko musi jeszcze kliknąć „Pokaż pełny wynik”.'}{' '}
          Zadania zamknięte: {got} z {max} pkt.{otwarte[1] > 0 && ` Sprawdzone otwarte: ${otwarte[0]} z ${otwarte[1]} pkt.`} Pełny wynik pojawi się tutaj, gdy dziecko dokończy ocenę w zakładce Arkusze.
        </p>
      </section>
    );
  });
}
