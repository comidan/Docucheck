# Specifiche eseguibili

Una specifica per story Jira: `specs/<CHIAVE>.feature`, con i criteri di accettazione Gherkin della story.
Ogni scenario ha un ID nel titolo (`Scenario: SC-1 ...`).

Il test che la esegue sta in `tests/specs/<CHIAVE>.spec.ts` e usa `@amiceli/vitest-cucumber`:
se uno scenario del `.feature` non ha il suo test, o un passo è scritto diversamente, `npm test` fallisce.
Così la specifica e il test non possono divergere.

Ogni scenario ha un tag di categoria: `@felice`, `@limite`, `@negativo`, `@combinazioni`, `@accessibilita`, `@regressione`.
Servono almeno 3 scenari e almeno uno `@limite` o `@negativo`; i valori limite si scrivono con `Scenario Outline` ed `Examples`.

`npm run check:quality` controlla queste regole e la documentazione in `docs/<CHIAVE>.md` (sezioni, diagrammi
Mermaid, tracciabilità). Le regole complete sono nelle skill `.github/skills/test-engineer` e `.github/skills/docs-writer`.

Esempi di riferimento:
- `BAN-34.feature`: esempio completo di una story (felice, limite con `Scenario Outline`, negativo, accessibilità),
  con test in `tests/specs/BAN-34.spec.ts` e documentazione in `docs/BAN-34.md`.
- `ESEMPIO-0.feature`: esempio minimo sulla regola dell'esito globale (`src/lib/rules/helpers.ts`).
