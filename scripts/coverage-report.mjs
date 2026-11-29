// Riepilogo di copertura per la PR: tabella in Markdown dei file sorgente toccati.
// Uso in CI: node scripts/coverage-report.mjs --new <file nuovi...> --modified <file modificati...>
// Fallisce se un file NUOVO in src/lib o src/components resta sotto la soglia di righe;
// i file modificati e le pagine compaiono solo nel report (il codice esistente ha poca copertura storica).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const MIN_LINES = 80;
const summaryPath = path.join(process.cwd(), 'coverage', 'coverage-summary.json');
if (!existsSync(summaryPath)) {
  console.log('Nessun report di copertura trovato: esegui prima `npm run test:coverage`.');
  process.exit(0);
}

const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const isSource = (f) => /^src\/.*\.(ts|tsx)$/.test(f) && !f.startsWith('src/components/ui/');
const added = new Set();
const changed = [];
let mode = 'modified';
for (const arg of process.argv.slice(2)) {
  if (arg === '--new' || arg === '--modified') { mode = arg.slice(2); continue; }
  if (!isSource(arg)) continue;
  changed.push(arg);
  if (mode === 'new') added.add(arg);
}
const byFile = Object.fromEntries(
  Object.entries(summary)
    .filter(([k]) => k !== 'total')
    .map(([k, v]) => [path.relative(process.cwd(), k), v]),
);

const gated = (f) => added.has(f) && (f.startsWith('src/lib/') || f.startsWith('src/components/'));
const fail = [];
const rows = changed.map((f) => {
  const c = byFile[f];
  if (!c) return `| \`${f}\` | – | – | non misurato |`;
  const lines = c.lines.pct;
  const status = !gated(f) ? 'solo report' : lines >= MIN_LINES ? '✅' : '❌';
  if (gated(f) && lines < MIN_LINES) fail.push(`${f}: righe ${lines}% (minimo ${MIN_LINES}%)`);
  return `| \`${f}\` | ${lines}% | ${c.branches.pct}% | ${status} |`;
});

console.log('## Copertura dei file toccati dalla PR\n');
if (rows.length) {
  console.log('| File | Righe | Rami | Esito |\n| --- | --- | --- | --- |');
  console.log(rows.join('\n'));
} else {
  console.log('Nessun file sorgente modificato.');
}
console.log(`\nSoglia: ${MIN_LINES}% di righe sui file nuovi in \`src/lib\` e \`src/components\`; file modificati e pagine sono solo nel report.`);

if (fail.length) {
  console.error(`Copertura insufficiente:\n- ${fail.join('\n- ')}`);
  process.exit(1);
}
