import { useLayoutEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Brand } from '../components/Brand';
import { LinkiPrawne } from '../components/LinkiPrawne';
import { PRAWNE, prawneGotowe } from '../data/prawne';

// Opisujemy tylko to, co aplikacja naprawdę robi. Zmiana w zapisie danych = zmiana tutaj.

function Strona({ tytul, children }: { tytul: string; children: ReactNode }) {
  const { hash } = useLocation();
  useLayoutEffect(() => {
    const cel = hash && document.getElementById(hash.slice(1));
    if (cel) cel.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);
  return (
    <main className="narrow zasady" style={{ padding: '28px 16px 60px' }}>
      <Brand />
      <h1 style={{ fontSize: 30, marginTop: 20 }}>{tytul}</h1>
      {!prawneGotowe() && (
        <p className="feedback info"><strong>Wersja robocza.</strong> Opisuje, jak aplikacja działa dziś. Przed publicznym startem uzupełnimy dane administratora i pełną treść prawną.</p>
      )}
      {children}
      {PRAWNE.kontakt && <p>Kontakt: <a href={`mailto:${PRAWNE.kontakt}`}>{PRAWNE.kontakt}</a></p>}
      <LinkiPrawne />
      <p><Link to="/">Wróć na stronę główną</Link></p>
    </main>
  );
}

export function Prywatnosc() {
  return (
    <Strona tytul="Prywatność i zdjęcia">
      {PRAWNE.administrator && <p>Administratorem danych jest {PRAWNE.administrator}.</p>}
      <h2>Jakie dane zapisujemy</h2>
      <ul>
        <li><strong>Rodzic:</strong> imię, e-mail i data założenia konta.</li>
        <li><strong>Dziecko:</strong> imię, e-mail do logowania (może to być adres rodzica z dopiskiem), cel dzienny i data egzaminu.</li>
        <li><strong>Nauka:</strong> odpowiedzi, wpisane rozwiązania, punkty, terminy powtórek, czas nauki i postęp robota Z8.</li>
      </ul>
      <p>Hasła obsługuje usługa logowania Google Firebase. Nie widzimy ich.</p>
      <h2>Po co</h2>
      <p>Żeby ułożyć plan nauki, pokazać wyniki rodzicowi i mieć te same dane na każdym urządzeniu. W aplikacji nie ma reklam ani śledzenia reklamowego.</p>
      <h2>Kto widzi wyniki dziecka</h2>
      <p>Dziecko i rodzic, który założył jego konto. Inne rodziny nie mają do nich dostępu.</p>
      <h2 id="zdjecia">Zdjęcia kartek i ocena AI</h2>
      <ul>
        <li>Zdjęcie albo wpisane rozwiązanie trafia przez nasz serwer do dostawcy AI, razem z treścią zadania. Nie wysyłamy imienia ani e-maila.</li>
        <li>Zdjęcia nie zapisujemy na serwerze ani na koncie. Do czasu oceny jest tylko w otwartej karcie przeglądarki.</li>
        <li>Dostawca AI może przechowywać dane według własnych zasad. Przed włączeniem oceny podamy go tu z nazwy.</li>
        <li>Na koncie zostają: rozwiązanie odczytane przez AI, punkty i komentarz.</li>
        <li>Na zdjęciu powinno być tylko rozwiązanie, bez podpisu i twarzy.</li>
        <li>Ocena AI jest orientacyjna i może być błędna.</li>
      </ul>
      <h2>Z jakich usług korzystamy</h2>
      <ul>
        <li>Google Firebase: konta i zapis wyników.</li>
        <li>Vercel: strona i serwer oceny.</li>
        <li>Google Fonts: krój pisma, pobierany z serwerów Google przy otwarciu strony.</li>
        <li>Dostawca modelu AI: ocena zadań otwartych, tylko gdy jest włączona.</li>
      </ul>
      <h2>Usunięcie danych</h2>
      <p>Rodzic może poprosić o kopię, poprawienie albo usunięcie danych swoich i dziecka.{!PRAWNE.kontakt && ' Adres do kontaktu podamy przed publicznym startem.'}</p>
    </Strona>
  );
}

export function Regulamin() {
  return (
    <Strona tytul="Regulamin">
      <h2>Czym jest zdaje8.pl</h2>
      <p>To aplikacja do ćwiczenia zadań przed egzaminem ósmoklasisty z matematyki. Nie jest związana z CKE i nie gwarantuje wyniku egzaminu.</p>
      <h2>Konta</h2>
      <p>Konto zakłada rodzic lub opiekun prawny, a potem tworzy konta dzieci, najwyżej dwa. Rodzic widzi wyniki swoich dzieci.</p>
      <h2>Punkty i ocena AI</h2>
      <p>Zadania zamknięte sprawdza program według klucza. Punkty za zadania otwarte są orientacyjne, a ocenę, która wygląda na błędną, można oznaczyć.</p>
      <h2>Opłaty</h2>
      <p>W wersji testowej wszystko jest bezpłatne. Płatności pojawią się dopiero po zmianie regulaminu.</p>
      <h2>Robot Z8</h2>
      <p>XP i odznaki służą tylko zabawie. Nie mają wartości pieniężnej i nie można ich kupić.</p>
    </Strona>
  );
}
