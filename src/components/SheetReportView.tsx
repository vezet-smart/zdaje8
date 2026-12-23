import { useDemo } from './Tryb';
import { Link } from 'react-router-dom';
import { KIND_LABEL, type SheetReport, type TaskIssue } from '../lib/report';
import { Tex } from './Tex';
import { keyOf } from '../lib/daily';
import { store } from '../lib/store';
import { ileZadanWroci, kiedyPowtorki, zestawUrl } from '../lib/practice';


type Audience = 'uczen' | 'rodzic';

const KIND_CLASS: Record<TaskIssue['kind'], string> = {
  brak: 'badge-bad',
  pulapka: 'badge-mid',
  'zly-wybor': 'badge-bad',
  'otwarte-czesc': 'badge-mid',
  'otwarte-zero': 'badge-bad',
  'do-oceny': '',
};

function IssueRow({ i, sheetId, who, onJump }: { i: TaskIssue; sheetId: string; who: Audience; onJump?: (n: number) => void }) {
  const demo = useDemo(); // w demo ucznia nie ma pojedynczych ćwiczeń
  const what = (() => {
    switch (i.kind) {
      case 'brak':
        return who === 'uczen' ? 'Zadanie zostało bez odpowiedzi.' : 'Brak odpowiedzi.';
      case 'pulapka':
        return i.detail;
      case 'zly-wybor':
        return `Zaznaczone: ${i.chosen}, poprawnie: ${i.correct}.`;
      case 'otwarte-czesc':
      case 'otwarte-zero':
        return i.detail;
      case 'do-oceny':
        return 'Zadanie czeka na ocenę AI.';
    }
  })();
  return (
    <li className="issue">
      <div className="issue-head">
        {onJump ? (
          <button className="link-btn" onClick={() => onJump(i.task.number)}>Zadanie {i.task.number}</button>
        ) : (
          <strong>Zadanie {i.task.number}</strong>
        )}
        <span className={`pill ${KIND_CLASS[i.kind]}`}>{KIND_LABEL[i.kind]} · {i.got}/{i.max}</span>
      </div>
      {i.task.skill && <div className="muted issue-skill">{i.task.skill}</div>}
      {what && <Tex as="p">{what}</Tex>}
      {i.kind === 'pulapka' && <p className="muted" style={{ fontSize: 14 }}>Zaznaczone: {i.chosen}, poprawnie: {i.correct}.</p>}
      {i.kind !== 'do-oceny' && !demo && (
        <Link className="issue-link" to={`/cwicz/${sheetId}/${i.task.number}`}>Rozwiąż jeszcze raz →</Link>
      )}
    </li>
  );
}

const zBledem = (report: SheetReport) => report.issues.filter((i) => i.kind !== 'do-oceny');

/** Lista zadań, w których uciekły punkty: opis błędu i „Rozwiąż jeszcze raz”. */
export function SzczegolyZadan({ report, sheetId, who, onJump }: { report: SheetReport; sheetId: string; who: Audience; onJump?: (n: number) => void }) {
  const demo = useDemo();
  const issues = zBledem(report).filter((i) => i.kind !== 'brak');
  const blank = report.issues.filter((i) => i.kind === 'brak');
  return (
    <>
      {issues.length > 0 && (
        <ul className="issues">
          {issues.map((i) => <IssueRow key={i.task.number} i={i} sheetId={sheetId} who={who} onJump={onJump} />)}
        </ul>
      )}
      {blank.length > 0 && (
        <p style={{ fontSize: 15 }}>
          <strong>Bez odpowiedzi ({blank.reduce((s, i) => s + i.max, 0)} pkt): </strong>
          {blank.map((i, k) => (
            <span key={i.task.number}>
              {k > 0 && ', '}
              {onJump ? (
                <button className="link-btn" style={{ fontWeight: 600 }} onClick={() => onJump(i.task.number)}>zad. {i.task.number}</button>
              ) : demo ? `zad. ${i.task.number}` : (
                <Link to={`/cwicz/${sheetId}/${i.task.number}`}>zad. {i.task.number}</Link>
              )}
            </span>
          ))}
          {report.unansweredTail && <span className="muted"> · {who === 'uczen' ? 'zostaw na zamknięte zadania najwyżej 45 minut' : 'prawdopodobnie zabrakło czasu'}</span>}
        </p>
      )}
      {report.perfect.length > 0 && (
        <p className="muted" style={{ fontSize: 14 }}>Bez błędów: zad. {report.perfect.map((t) => t.number).join(', ')}.</p>
      )}
    </>
  );
}

/** „7 zadań z błędem wróci w Dzisiejszych 20 minutach od czwartku”: dziecko nie musi niczego planować. */
export function KiedyWroca({ report, sheetId }: { report: SheetReport; sheetId: string }) {
  const wrong = zBledem(report);
  const log = store.getTaskLog();
  const kiedy = kiedyPowtorki(wrong.map((i) => log[keyOf(sheetId, i.task.number)]?.due).filter((x): x is string => !!x));
  if (!wrong.length || !kiedy) return null;
  return (
    <p className="feedback info" style={{ margin: '14px 0 0' }}>
      {ileZadanWroci(wrong.length)} w „Dzisiejszych 20 minutach” {kiedy}. Nic nie musisz dodawać.
    </p>
  );
}

export function SheetReportView({
  report,
  sheetId,
  who,
  childName,
  extraTips = [],
  onJump,
}: {
  report: SheetReport;
  sheetId: string;
  who: Audience;
  childName?: string;
  /** Dodatkowe wskazówki dla rodzica (np. o regularności nauki). */
  extraTips?: string[];
  onJump?: (n: number) => void;
}) {
  const name = childName || 'dziecko';
  const issues = report.issues.filter((i) => i.kind !== 'do-oceny' && i.kind !== 'brak');
  const blank = report.issues.filter((i) => i.kind === 'brak');
  const pending = report.issues.filter((i) => i.kind === 'do-oceny');
  const wrong = [...issues, ...blank];
  // Zadanie do rozmowy: z działu, w którym uciekło najwięcej punktów (tak samo jak na stronie głównej panelu).
  const doRozmowy = wrong.find((i) => i.task.dzialy[0] === report.focus[0]?.dzial) ?? wrong[0];
  return (
    <section className="card report" aria-labelledby="report-h">
      <h2 id="report-h" style={{ fontSize: 22, margin: 0 }}>{who === 'uczen' ? 'Co poprawić' : 'Co poszło źle i jak pomóc'}</h2>
      <p style={{ fontSize: 17, lineHeight: 1.5 }}>{report.summary}</p>

      {who === 'rodzic' && issues.length + blank.length > 0 && (
        <div className="parent-tips">
          <h3 className="report-h3">Jak pomóc bez tłumaczenia matematyki</h3>
          <ul>
            <li>Poproś o wytłumaczenie Ci na głos zadania {doRozmowy.task.number}. Tłumaczenie komuś pokazuje, gdzie jest luka.</li>
            {extraTips.map((t) => <li key={t}>{t}</li>)}
            {report.lostOnTraps > 0 && <li>{report.lostOnTraps} pkt poszło na typowe błędy w zadaniach zamkniętych. Nawyk: przed zaznaczeniem odpowiedzi przeczytać polecenie jeszcze raz i sprawdzić wynik.</li>}
            {report.unansweredTail && <li>Ostatnie zadania zostały puste. Na następnym arkuszu: zamknięte zadania maks. 45 minut, potem otwarte.</li>}
            <li>Następny krok: codziennie „Dzisiejsze 20 minut”. Błędy z tego arkusza same wrócą w powtórkach. Kolejny pełny arkusz za 2–3 tygodnie.</li>
          </ul>
        </div>
      )}

      {report.focus.length > 0 && (
        <>
          <h3 className="report-h3">{who === 'uczen' ? 'Co ćwiczyć w tym tygodniu' : `Na czym ${name} traci najwięcej punktów`}</h3>
          <ol className="focus">
            {report.focus.map((f, nr) => (
              <li key={f.dzial}>
                <div className="focus-head">
                  <strong>{f.label}</strong>
                  <span className="pill badge-bad">−{f.lost} pkt · zad. {f.tasks.join(', ')}</span>
                </div>
                {who === 'uczen' && f.skills.length > 0 && (
                  <p className="muted" style={{ margin: '4px 0' }}>
                    {f.skills.slice(0, 3).join(' · ')}
                    {f.skills.length > 3 && ` i ${f.skills.length - 3} więcej`}
                  </p>
                )}
                <p style={{ margin: '6px 0' }}>{f.tip}</p>
                {who === 'uczen' && f.practice.length > 0 && (
                  <Link className={`btn ${nr === 0 ? 'btn-primary' : 'btn-ghost'}`} style={{ marginTop: 4 }} to={zestawUrl(f.practice.map((p) => keyOf(p.sheetId, p.number)))}>
                    Ćwicz teraz: {f.practice.length} podobnych zadań →
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </>
      )}

      {who === 'uczen' && <KiedyWroca report={report} sheetId={sheetId} />}

      {/* Zasada: najpierw tylko to, co trzeba zrobić. Szczegóły zadań na żądanie. */}
      {(issues.length > 0 || blank.length > 0) && (
        <details className="details-more">
          <summary>Szczegóły zadań ↓ ({issues.length + blank.length})</summary>
          <SzczegolyZadan report={report} sheetId={sheetId} who={who} onJump={onJump} />
        </details>
      )}
      {pending.length > 0 && (
        <p className="muted" style={{ fontSize: 14 }}>Czekają na ocenę AI: zad. {pending.map((p) => p.task.number).join(', ')}. Raport uzupełni się po ocenie.</p>
      )}
    </section>
  );
}
