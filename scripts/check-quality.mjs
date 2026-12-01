// Controlla che ogni story abbia specifica, test e documentazione completi.
// Uso: npm run check:quality  (gira anche in CI: se fallisce, la PR non passa)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const ok = [];

const REQUIRED_DOC_SECTIONS = [
  '## Sommario',
  '## Contesto e obiettivo',
  '## Comportamento',
  '## Diagrammi',
  '## Come si usa',
  '## Decisioni tecniche',
  '## Test e tracciabilità',
  '## Limiti, rischi e domande aperte',
];
const MIN_SCENARIOS = 3;
const MIN_MERMAID = 2;

const features = readdirSync(path.join(root, 'specs')).filter((f) => f.endsWith('.feature'));
const regressionByKey = {};

for (const file of features) {
  const errorsBefore = errors.length;
  const key = file.replace(/\.feature$/, '');
  const feature = readFileSync(path.join(root, 'specs', file), 'utf8');
  const lines = feature.split('\n').map((l) => l.trim());
  const where = `specs/${file}`;

  // Scenari, ID e tag
  const scenarios = [];
  lines.forEach((line, i) => {
    const m = line.match(/^Scenario(?: Outline)?:\s*(SC-\d+)?/);
    if (!m) return;
    let j = i - 1;
    const tags = [];
    while (j >= 0 && lines[j].startsWith('@')) tags.push(...lines[j--].split(/\s+/));
    scenarios.push({ id: m[1], tags, title: line });
  });

  if (scenarios.length < MIN_SCENARIOS) {
    errors.push(`${where}: ${scenarios.length} scenari, ne servono almeno ${MIN_SCENARIOS} (felice, limite, negativo).`);
  }
  const missingId = scenarios.filter((s) => !s.id);
  if (missingId.length) errors.push(`${where}: scenari senza ID SC-n nel titolo: ${missingId.map((s) => `"${s.title}"`).join(', ')}.`);
  const ids = scenarios.map((s) => s.id).filter(Boolean);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) errors.push(`${where}: ID scenario duplicati: ${[...new Set(dup)].join(', ')}.`);
  if (!scenarios.some((s) => s.tags.includes('@limite') || s.tags.includes('@negativo'))) {
    errors.push(`${where}: serve almeno uno scenario con tag @limite o @negativo.`);
  }

  regressionByKey[key] = scenarios.filter((s) => s.id && s.tags.includes('@regressione')).map((s) => s.id);

  // Test
  const spec = `tests/specs/${key}.spec.ts`;
  if (!existsSync(path.join(root, spec))) errors.push(`${where}: manca il test ${spec}.`);

  // Documentazione (non per gli esempi)
  if (key.startsWith('ESEMPIO')) continue;
  const docPath = `docs/${key}.md`;
  if (!existsSync(path.join(root, docPath))) {
    errors.push(`${where}: manca la documentazione ${docPath} (parti da docs/TEMPLATE.md).`);
    continue;
  }
  const doc = readFileSync(path.join(root, docPath), 'utf8');
  for (const section of REQUIRED_DOC_SECTIONS) {
    if (!doc.includes(section)) errors.push(`${docPath}: manca la sezione "${section}".`);
  }
  const mermaid = (doc.match(/```mermaid/g) || []).length;
  if (mermaid < MIN_MERMAID) errors.push(`${docPath}: ${mermaid} diagrammi Mermaid, ne servono almeno ${MIN_MERMAID}.`);
  const trace = doc.split('## Test e tracciabilità')[1]?.split('\n## ')[0] ?? '';
  const untraced = ids.filter((id) => !new RegExp(`\\b${id}\\b`).test(trace));
  if (untraced.length) errors.push(`${docPath}: scenari non presenti in "Test e tracciabilità": ${untraced.join(', ')}.`);
  if (/<CHIAVE>|<titolo/.test(doc)) errors.push(`${docPath}: contiene ancora segnaposto del template.`);

  if (errors.length === errorsBefore) ok.push(`${key}: ${scenarios.length} scenari, ${mermaid} diagrammi`);
}

// Note di incidente: docs/incidents/<BUG>.md (vedi .github/skills/incident-fix)
const INCIDENT_SECTIONS = [
  '## Cosa è successo',
  '## Impatto',
  '## Causa',
  '## Scenario di regressione',
  '## Correzione',
  '## Cosa impariamo',
];
const incidentsDir = path.join(root, 'docs', 'incidents');
const incidents = existsSync(incidentsDir)
  ? readdirSync(incidentsDir).filter((f) => f.endsWith('.md') && f !== 'TEMPLATE.md')
  : [];
for (const file of incidents) {
  const errorsBefore = errors.length;
  const where = `docs/incidents/${file}`;
  const doc = readFileSync(path.join(incidentsDir, file), 'utf8');
  for (const section of INCIDENT_SECTIONS) {
    if (!doc.includes(section)) errors.push(`${where}: manca la sezione "${section}".`);
  }
  if (/<CHIAVE|<titolo|<link/.test(doc)) errors.push(`${where}: contiene ancora segnaposto del template.`);
  const story = doc.match(/^Story:\s*([A-Z][A-Z0-9]+-\d+)/m)?.[1];
  if (!story) {
    errors.push(`${where}: manca la riga "Story: <CHIAVE STORY>".`);
  } else if (!regressionByKey[story]) {
    errors.push(`${where}: la story ${story} non ha una specifica in specs/${story}.feature.`);
  } else {
    const section = doc.split('## Scenario di regressione')[1]?.split('\n## ')[0] ?? '';
    const cited = [...new Set(section.match(/\bSC-\d+\b/g) || [])];
    const valid = cited.filter((id) => regressionByKey[story].includes(id));
    if (!valid.length) {
      errors.push(`${where}: in "Scenario di regressione" serve uno scenario SC-n con tag @regressione di specs/${story}.feature.`);
    }
  }
  if (errors.length === errorsBefore) ok.push(`incidente ${file.replace(/\.md$/, '')}: regressione tracciata`);
}

for (const line of ok) console.log(`✔ ${line}`);
if (errors.length) {
  console.error(`\n✖ Controllo qualità fallito (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  console.error('\nVedi .github/skills/test-engineer e .github/skills/docs-writer.');
  process.exit(1);
}
console.log(`\nControllo qualità superato: ${features.length} specifiche, ${incidents.length} note di incidente.`);
