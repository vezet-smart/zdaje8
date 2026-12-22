import { STUDENT_LINKS, Topbar } from '../components/Brand';
import { MapaDzialow } from '../components/MapaDzialow';
import { PlanDoEgzaminu } from '../components/PlanDoEgzaminu';
import { SheetReportView } from '../components/SheetReportView';
import { TrendChart } from '../components/TrendChart';
import { SHEETS, getSheet } from '../data/sheets';
import { buildMapa } from '../lib/mapa';
import { currentPlan } from '../lib/practice';
import { buildReport, shortName } from '../lib/report';
import { store } from '../lib/store';

/** Postępy ucznia: ostatni arkusz, wykres, mapa działów i plan. Strona Start zostaje na jedną rzecz do zrobienia. */
export default function Postepy() {
  const wyniki = store.getWyniki();
  const plan = currentPlan();
  const last = wyniki[0];
  const sheet = last && getSheet(last.sheetId);
  return (
    <>
      <Topbar links={STUDENT_LINKS} />
      <main className="narrow" style={{ padding: '24px 16px 60px' }}>
        <h1 style={{ fontSize: 30, marginBottom: 14 }}>Postępy</h1>
        {last && (
          <>
            <p style={{ fontSize: 18, margin: '0 0 12px' }}>
              Ostatni arkusz, {sheet ? shortName(sheet) : last.sheetName}: <strong>{last.total} z {last.max} pkt</strong>
            </p>
            {sheet && last.answers && (
              <SheetReportView report={buildReport(sheet, last.answers, SHEETS)} sheetId={last.sheetId} who="uczen" />
            )}
            <section className="card" style={{ marginTop: 14 }}>
              <h2 style={{ fontSize: 20, marginTop: 0 }}>Twoje wyniki do egzaminu</h2>
              <TrendChart attempts={wyniki} examDate={store.getProfile().examDate} nameOf={(id, fb) => { const s = getSheet(id); return s ? shortName(s) : fb; }} />
            </section>
          </>
        )}
        <MapaDzialow mapa={buildMapa(store.getTaskLog())} who="uczen" focus={plan.focus} />
        <PlanDoEgzaminu plan={plan} who="uczen" />
      </main>
    </>
  );
}
