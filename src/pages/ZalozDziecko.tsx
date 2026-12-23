import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { auth } from '../lib/firebase';
import { pobierzProfil, zalozKontoDziecka } from '../lib/auth';
import { kontoAktywne, startSesji } from '../lib/sesja';
import { Brand } from '../components/Brand';

/** Rodzic zakłada konto dziecka: e-mail i hasło, które dziecko będzie wpisywać przy logowaniu. */
export default function ZalozDziecko() {
  const [imie, setImie] = useState('');
  const [email, setEmail] = useState('');
  const [haslo, setHaslo] = useState('');
  const [blad, setBlad] = useState('');
  const [gotowe, setGotowe] = useState(false);
  const [trwa, setTrwa] = useState(false);

  async function wyslij(e: FormEvent) {
    e.preventDefault();
    setBlad('');
    setTrwa(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Zaloguj się jako rodzic.');
      const rodzic = await pobierzProfil(user.uid);
      if (!rodzic || rodzic.rola !== 'rodzic') throw new Error('Tylko konto rodzica może zakładać konta dzieci.');
      await zalozKontoDziecka(rodzic, email.trim(), haslo, imie.trim());
      await startSesji(user);
      setGotowe(true);
    } catch (err) {
      const kod = (err as { code?: string }).code ?? '';
      setBlad(
        kod === 'auth/email-already-in-use' ? 'Na ten adres e-mail jest już konto.'
          : kod === 'auth/weak-password' ? 'Hasło musi mieć co najmniej 6 znaków.'
          : (err as Error).message || 'Nie udało się założyć konta.',
      );
    } finally {
      setTrwa(false);
    }
  }

  // Profil świeżo założonego konta może się jeszcze zapisywać, więc patrzymy na samo logowanie.
  if (!auth.currentUser) return <Navigate to="/logowanie?po=rodzic" replace />;
  if (kontoAktywne()?.rola === 'uczen') return <Navigate to="/uczen" replace />;

  return (
    <main className="narrow konto-strona" style={{ padding: '40px 16px' }}>
      <Brand />
      <h1 style={{ marginTop: 24 }}>Konto dziecka</h1>
      {gotowe ? (
        <>
          <p>Konto dziecka jest gotowe. Na swoim urządzeniu dziecko otwiera zdaje8.pl, wybiera <strong>„Zaloguj się”</strong> i wpisuje ten adres e-mail i hasło.</p>
          <p><Link to="/rodzic">Przejdź do panelu rodzica</Link></p>
        </>
      ) : (
        <>
        <p className="muted">Zapiszemy imię, e-mail do logowania i wyniki nauki dziecka. Zamiast adresu dziecka możesz podać własny z dopiskiem. <Link to="/prywatnosc" target="_blank">Jakie dane zbieramy</Link></p>
        <form onSubmit={wyslij} style={{ display: 'grid', gap: 12, marginTop: 16 }}>
          <label className="field">
            Imię dziecka
            <input value={imie} onChange={(e) => setImie(e.target.value)} required />
          </label>
          <label className="field">
            E-mail dziecka (może być adres rodzica z dopiskiem, np. syn.nazwisko@...)
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            Hasło dla dziecka (min. 6 znaków)
            <input type="password" value={haslo} onChange={(e) => setHaslo(e.target.value)} required minLength={6} autoComplete="new-password" />
          </label>
          {blad && <p role="alert" style={{ color: 'var(--bad)' }}>{blad}</p>}
          <button className="btn btn-primary" type="submit" disabled={trwa}>{trwa ? 'Chwila…' : 'Załóż konto dziecka'}</button>
        </form>
        </>
      )}
      <LinkiPrawne />
    </main>
  );
}
