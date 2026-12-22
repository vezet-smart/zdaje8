// Krótki opis wyników arkuszy dla panelu rodzica (B-24).
import type { Attempt } from './store';

export interface OpisWynikow {
  tytul: string;
  /** Od najstarszego, najwyżej 4 ostatnie. */
  slupki: { id: string; label: string; data: string; pct: number }[];
  opis: string;
}

const data = (iso: string) => new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });

/** Arkusze mają 25 albo 30 pkt. Różnicę w punktach podajemy tylko przy tej samej skali, inaczej w procentach. */
export function opisWynikow(wyniki: Attempt[], ile = 4): OpisWynikow | undefined {
  const seq = [...wyniki].sort((a, b) => a.finishedAt.localeCompare(b.finishedAt)).slice(-ile);
  const last = seq[seq.length - 1];
  if (!last) return undefined;
  const pct = (a: Attempt) => Math.round((a.total / a.max) * 100);
  const taSama = seq.every((a) => a.max === last.max);
  const slupki = seq.map((a) => ({ id: a.id, label: taSama ? `${a.total}` : `${pct(a)}%`, data: data(a.finishedAt), pct: pct(a) }));
  const opis = taSama ? `Punkty z ${last.max} możliwych w kolejnych arkuszach` : `Procent punktów w kolejnych arkuszach. Ostatni: ${last.total} z ${last.max} pkt`;
  if (seq.length === 1) return { tytul: `Pierwszy wynik: ${last.total} z ${last.max} pkt`, slupki, opis: 'Po kolejnym arkuszu zobaczysz tu zmianę' };
  const vals = seq.map((a) => (taSama ? a.total : pct(a)));
  const diff = vals[vals.length - 1] - vals[0];
  const rosna = diff > 0 && vals.every((v, i) => i === 0 || v >= vals[i - 1]);
  const roznica = `${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)} ${taSama ? 'pkt' : 'pkt proc.'}`;
  const tytul = rosna ? `Wyniki rosną: ${roznica}` : diff === 0 ? 'Wynik taki sam jak na początku' : `Ostatni wynik: ${roznica} od ${data(seq[0].finishedAt)}`;
  return { tytul, slupki, opis };
}
