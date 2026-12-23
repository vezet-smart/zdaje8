import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { wylogujSie, zalogujSie, zarejestrujRodzica } from '../lib/auth';
import { startSesji } from '../lib/sesja';
import { Brand } from '../components/Brand';

const BLAD: Record<string, string> = {
  'auth/invalid-credential': 'Nieprawidłowy e-mail albo hasło.',
  'auth/invalid-email': 'Ten adres e-mail wygląda na błędny.',
  'auth/email-already-in-use': 'Na ten adres e-mail jest już konto. Zaloguj się.',
  'auth/weak-password': 'Hasło musi mieć co najmniej 6 znaków.',
  'auth/network-request-failed': 'Brak połączenia. Sprawdź internet i spróbuj ponownie.',
  unavailable: 'Brak połączenia. Sprawdź internet i spróbuj ponownie.',
  'auth/too-many-requests': 'Za dużo prób. Odczekaj chwilę i spróbuj ponownie.',
};

export default function Logowanie() {
  const nav = useNavigate();
  const [parametry] = useSearchParams();
  const [tryb, setTryb] = useState<'logowanie' | 'rejestracja'>(parametry.has('nowe') ? 'rejestracja' : 'logowanie');
  const [imie, setImie] = useState('');
  const [email, setEmail] = useState('');
  const [haslo, setHaslo] = useState('');
  const [blad, setBlad] = useState('');
  const [trwa, setTrwa] = useState(false);
  const [zasady, setZasady] = useState(false);
  const poPanel = parametry.get('po') === 'rodzic' && tryb === 'logowanie';

  async function wyslij(e: FormEvent) {
    e.preventDefault();
    setBlad('');
    setTrwa(true);
    try {
      if (tryb === 'logowanie') await zalogujSie(email.trim(), haslo);
      else await zarejestrujRodzica(email.trim(), haslo, imie.trim());
      const profil = await startSesji();
      if (!profil && tryb === 'logowanie') {
        await wylogujSie();
        setBlad('To konto nie zostało dokończone. Wybierz „Nie mam konta, zakładam nowe” i wpisz ten sam e-mail i hasło.');
        return;
      }
      nav(profil?.rola === 'uczen' ? '/uczen' : tryb === 'rejestracja' ? '/konto-dziecka' : '/rodzic');
    } catch (err) {
      const kod = (err as { code?: string }).code ?? '';
      setBlad(BLAD[kod] ?? 'Coś poszło nie tak. Spróbuj ponownie.');
    } finally {
      setTrwa(false);
    }
  }

  return (
    <main className="narrow konto-strona" style={{ padding: '40px 16px' }}>
      <Brand />
      <h1 style={{ marginTop: 24 }}>{tryb === 'logowanie' ? 'Zaloguj się' : 'Załóż konto rodzica'}</h1>
      {poPanel && <p className="feedback info">Panel rodzica jest tylko dla zalogowanych. Zaloguj się na konto rodzica albo <Link to="/przyklad?u=tomek">zobacz przykładowy panel</Link>.</p>}
      <form onSubmit={wyslij} style={{ display: 'grid', gap: 12, marginTop: 16 }}>
        {tryb === 'rejestracja' && (
          <label className="field">
            Twoje imię
            <input value={imie} onChange={(e) => setImie(e.target.value)} required />
          </label>
        )}
        <label className="field">
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label className="field">
          Hasło
          <input
            type="password"
            value={haslo}
            onChange={(e) => setHaslo(e.target.value)}
            required
            minLength={6}
            autoComplete={tryb === 'logowanie' ? 'current-password' : 'new-password'}
          />
        </label>
        {tryb === 'rejestracja' && (
          <label className="zgoda">
            <input type="checkbox" checked={zasady} onChange={(e) => setZasady(e.target.checked)} required />
            <span>Jestem rodzicem lub opiekunem prawnym dziecka i znam <Link to="/prywatnosc" target="_blank">zasady prywatności</Link> oraz <Link to="/regulamin" target="_blank">regulamin</Link>.</span>
          </label>
        )}
        {blad && <p role="alert" style={{ color: 'var(--bad)' }}>{blad}</p>}
        <button className="btn btn-primary" type="submit" disabled={trwa}>
          {trwa ? 'Chwila…' : tryb === 'logowanie' ? 'Zaloguj' : 'Załóż konto'}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        {tryb === 'logowanie' ? (
          <button className="linklike" onClick={() => setTryb('rejestracja')}>Nie mam konta, zakładam nowe</button>
        ) : (
          <button className="linklike" onClick={() => setTryb('logowanie')}>Mam już konto</button>
        )}
      </p>
      <p><Link to="/">Wróć na stronę główną</Link></p>
      <LinkiPrawne />
    </main>
  );
}
