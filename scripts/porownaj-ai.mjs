#!/usr/bin/env node
// Porównanie dostawców AI na prawdziwych zdjęciach rozwiązań.
//
// 1. Zdjęcia w jednym folderze, nazwy: <arkusz>_<zadanie>_p<punkty-od-człowieka>_<cokolwiek>.jpg
//    np. cke-2026-maj_19_p2_kasia.jpg  (zadanie 19, egzaminator/rodzic dał 2 pkt)
// 2. Wdrożenie testowe (preview) na Vercel z AI_COMPARE=1 i oboma kluczami.
// 3. node scripts/porownaj-ai.mjs <folder> <adres-wdrożenia> [anthropic,openai]
//
// Wynik: tabela w konsoli i plik porownanie-ai.csv. Cel z ustaleń: co najmniej 85% zgodności z oceną człowieka.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const [dir, base, list = 'anthropic,openai'] = process.argv.slice(2);
if (!dir || !base) {
  console.error('Użycie: node scripts/porownaj-ai.mjs <folder-ze-zdjęciami> <https://twoje-wdrozenie.vercel.app> [anthropic,openai]');
  process.exit(1);
}
const providers = list.split(',');
const files = (await readdir(dir)).filter((f) => ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(f).toLowerCase()));
const rows = [['plik', 'arkusz', 'zadanie', 'czlowiek', ...providers.map((p) => `pkt_${p}`), ...providers.map((p) => `czas_ms_${p}`)]];
const hits = Object.fromEntries(providers.map((p) => [p, { same: 0, total: 0, off1: 0 }]));

for (const f of files) {
  const m = /^(.+?)_(\d+)_p(\d)/.exec(f);
  if (!m) { console.warn('Pomijam (zła nazwa):', f); continue; }
  const [, sheetId, task, human] = m;
  const ext = extname(f).toLowerCase().replace('.', '').replace('jpg', 'jpeg');
  const image = `data:image/${ext};base64,${(await readFile(join(dir, f))).toString('base64')}`;
  const pts = [], times = [];
  for (const p of providers) {
    const t0 = Date.now();
    try {
      const res = await fetch(`${base.replace(/\/$/, '')}/api/ocena?provider=${encodeURIComponent(p)}`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sheetId, taskNumber: Number(task), image }),
      });
      const j = await res.json();
      if (j.demo) throw new Error('tryb demo: brak klucza albo AI_COMPARE');
      pts.push(res.ok ? (j.unreadable ? 'nieczytelne' : j.points) : `błąd ${res.status}`);
      if (res.ok && !j.unreadable) {
        hits[p].total++;
        if (j.points === Number(human)) hits[p].same++;
        else if (Math.abs(j.points - Number(human)) === 1) hits[p].off1++;
      }
    } catch (e) {
      pts.push(`błąd: ${e.message}`);
    }
    times.push(Date.now() - t0);
  }
  rows.push([f, sheetId, task, human, ...pts, ...times]);
  console.log(f, 'człowiek:', human, providers.map((p, i) => `${p}: ${pts[i]}`).join('  '));
}

await writeFile('porownanie-ai.csv', rows.map((r) => r.join(';')).join('\n'));
console.log('\nZgodność z oceną człowieka (bez zdjęć uznanych za nieczytelne):');
for (const p of providers) {
  const h = hits[p];
  const pct = h.total ? Math.round((h.same / h.total) * 100) : 0;
  console.log(`  ${p}: ${h.same}/${h.total} = ${pct}%  (różnica o 1 pkt: ${h.off1})  ${pct >= 85 ? 'OK' : 'poniżej progu 85%'}`);
}
console.log('Szczegóły: porownanie-ai.csv');
