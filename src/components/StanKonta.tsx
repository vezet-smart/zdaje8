import { auth } from '../lib/firebase';
import { sesjaNieudana } from '../lib/sesja';
import { wlasciciel } from '../lib/zaleglosci';

/** Dane konta się nie wczytały. Uczeń na swoim urządzeniu ćwiczy dalej, pozostali mogą spróbować ponownie. */
export function StanKonta({ onPonow }: { onPonow: () => void }) {
  if (!sesjaNieudana()) return null;
  const uid = auth.currentUser?.uid;
  const cwiczyDalej = Boolean(uid) && wlasciciel() === uid;
  return (
    <div className="stan-konta" role="status">
      {cwiczyDalej ? (
        <span>Brak połączenia z kontem. Możesz ćwiczyć dalej, wyniki wyślemy, gdy wróci internet.</span>
      ) : (
        <>
          <span>Nie udało się wczytać danych konta. Sprawdź internet i spróbuj ponownie.</span>
          <button type="button" className="btn btn-ghost" onClick={onPonow}>Spróbuj ponownie</button>
        </>
      )}
    </div>
  );
}
