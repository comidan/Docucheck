# Regole per GitHub Copilot — progetto Docucheck (space Jira Banking)

Docucheck è un'app React + TypeScript + Vite che mostra i controlli automatici sugli estratti conto
(estratto conto capitale ed estratto conto scalare). Il motore delle regole è in `src/lib/rules/`
(`ec-capitale.ts`, `ec-scalare.ts`, `helpers.ts`), i tipi in `src/lib/types.ts`, i dati di prova in `src/mock/`.

## Come lavori su una story Jira

1. **Prima la specifica.** Salva i criteri Gherkin e gli scenari di test della story in
   `specs/<CHIAVE>.feature` (es. `specs/BANK-12.feature`). Ogni scenario ha un ID nel titolo: `Scenario: SC-1 ...`.
2. **Poi i test.** Crea `tests/specs/<CHIAVE>.spec.ts` che lega ogni scenario con `@amiceli/vitest-cucumber`,
   sul modello di `tests/specs/ESEMPIO-0.spec.ts`. Ogni scenario del file `.feature` deve avere il suo test.
3. **Poi il codice.** Implementa il minimo necessario perché i test passino, seguendo lo stile dei file esistenti.
4. **Verifica in locale** prima di chiudere: `npm run build` e `npm test` devono passare.

## Regole

- Usa Context Studio (MCP), quando disponibile, per architettura, ADR, regole di dominio e standard prima di scrivere codice.
- Le regole di controllo restano pure e deterministiche: niente chiamate di rete o date di sistema dentro `src/lib/rules/`.
- Testi visibili all'utente in italiano; identificatori e commenti come nel codice esistente.
- Titolo della PR: `<CHIAVE> – <titolo della story>`. Nella descrizione: link al ticket Jira, elenco degli scenari coperti (SC-n), rischi.
- Se la CI fallisce, correggi il codice. Modifica un test solo se è sbagliato rispetto alla specifica, e spiega perché nella PR.
- Non fare mai merge: la PR la approva e la unisce una persona.
