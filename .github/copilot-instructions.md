# Regole per GitHub Copilot — progetto Docucheck (space Jira Banking)

Docucheck è un'app React + TypeScript + Vite che mostra i controlli automatici sugli estratti conto
(estratto conto capitale ed estratto conto scalare). Il motore delle regole è in `src/lib/rules/`
(`ec-capitale.ts`, `ec-scalare.ts`, `helpers.ts`), i tipi in `src/lib/types.ts`, i dati di prova in `src/mock/`.

## Come lavori su una story Jira

Usa le skill del repository: `.github/skills/test-engineer` per specifica e test, `.github/skills/docs-writer`
per la documentazione. Esempio completo da seguire: BAN-34 (`specs/`, `tests/specs/`, `docs/`).

1. **Prima la specifica.** Salva i criteri Gherkin e gli scenari di test della story in
   `specs/<CHIAVE>.feature` (es. `specs/BANK-12.feature`). Ogni scenario ha un ID nel titolo: `Scenario: SC-1 ...`
   e un tag di categoria (`@felice`, `@limite`, `@negativo`, ...). Almeno 3 scenari, almeno uno `@limite` o `@negativo`;
   per i valori limite usa `Scenario Outline` con `Examples`.
2. **Poi i test.** Crea `tests/specs/<CHIAVE>.spec.ts` che lega ogni scenario con `@amiceli/vitest-cucumber`,
   sul modello di `tests/specs/BAN-34.spec.ts`. Ogni scenario del file `.feature` deve avere il suo test.
3. **Poi il codice.** Implementa il minimo necessario perché i test passino, seguendo lo stile dei file esistenti.
4. **Poi la documentazione.** Scrivi `docs/<CHIAVE>.md` partendo da `docs/TEMPLATE.md`: tutte le sezioni,
   almeno due diagrammi Mermaid, tabella di tracciabilità con ogni scenario SC-n.
5. **Verifica in locale** prima di chiudere: `npm run build`, `npm run test:coverage` e `npm run check:quality`
   devono passare. I file nuovi in `src/lib` e `src/components` devono avere almeno l'80% di righe coperte; sui file modificati aggiungi test per le righe che cambi.

## Se il lavoro è un incidente (Bug Jira con label `incidente`)

Arriva dalla produzione tramite il workflow `prod-signal` e il triage dell'agente in Jira. Segui la skill
`.github/skills/incident-fix`: prima lo scenario `@regressione` nella specifica della story colpita (deve fallire
sul codice attuale), poi la correzione minima, poi `docs/incidents/<BUG>.md` da `docs/incidents/TEMPLATE.md`.
Titolo della PR con la chiave del Bug.

## Regole

- **Non lasciare processi aperti.** Se avvii `npm run dev` o `vite preview` per verificare la UI con Playwright, avvialo in background e fermalo (`kill`) appena hai finito, prima del commit finale. Un server lasciato acceso tiene aperta la sessione fino al timeout di 59 minuti.
- Usa Context Studio (MCP), quando disponibile, per architettura, ADR, regole di dominio e standard prima di scrivere codice.
- Le regole di controllo restano pure e deterministiche: niente chiamate di rete o date di sistema dentro `src/lib/rules/`.
- Testi visibili all'utente in italiano; identificatori e commenti come nel codice esistente.
- Titolo della PR: `<CHIAVE> – <titolo della story>`. Nella descrizione: link al ticket Jira, tabella di tracciabilità (criterio → scenario SC-n → test), rischi.
- Se la CI fallisce, correggi il codice. Modifica un test solo se è sbagliato rispetto alla specifica, e spiega perché nella PR.
- Non fare mai merge: la PR la approva e la unisce una persona.
