# Specifiche eseguibili

Una specifica per story Jira: `specs/<CHIAVE>.feature`, con i criteri di accettazione Gherkin della story.
Ogni scenario ha un ID nel titolo (`Scenario: SC-1 ...`).

Il test che la esegue sta in `tests/specs/<CHIAVE>.spec.ts` e usa `@amiceli/vitest-cucumber`:
se uno scenario del `.feature` non ha il suo test, o un passo è scritto diversamente, `npm test` fallisce.
Così la specifica e il test non possono divergere.

`ESEMPIO-0.feature` è l'esempio di riferimento sulla regola dell'esito globale (`src/lib/rules/helpers.ts`).
