import { useLayoutEffect } from 'react';
import { useParams } from 'react-router-dom';
import { TrybDemo } from '../components/Tryb';
import Daily from './Daily';
import MojZ8 from './MojZ8';
import Postepy from './Postepy';
import StudentHome from './StudentHome';

/** /demo: panel ucznia bez konta (B-45). Dane wczytuje App (`ustawPrzyklad`) przed narysowaniem strony i trzyma je tylko w pamięci. */
export default function DemoUcznia() {
  const { ekran } = useParams();
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [ekran]);
  return (
    <TrybDemo.Provider value={true}>
      {ekran === 'zestaw' ? <Daily /> : ekran === 'z8' ? <MojZ8 /> : ekran === 'postepy' ? <Postepy /> : <StudentHome />}
    </TrybDemo.Provider>
  );
}
