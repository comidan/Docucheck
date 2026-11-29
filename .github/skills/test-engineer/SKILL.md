---
name: test-engineer
description: Progetta e scrive la specifica Gherkin e i test di una story Jira di Docucheck (specs/<CHIAVE>.feature e tests/specs/<CHIAVE>.spec.ts). Da usare ogni volta che implementi o modifichi una story, prima di scrivere il codice.
---

# Test engineer — Docucheck

Obiettivo: ogni criterio di accettazione della story diventa uno o più scenari eseguibili, e i casi che rompono
il software (limiti, valori mancanti, combinazioni) sono coperti prima che il codice esista.

## 1. La specifica: `specs/<CHIAVE>.feature`

Parti dai criteri di accettazione e dagli scenari di test scritti nella story Jira. Poi completa la copertura con
queste categorie, ognuna marcata con un tag sulla riga sopra lo scenario:

| Tag | Cosa copre | Obbligatorio |
| --- | --- | --- |
| `@felice` | il percorso normale descritto dalla story | sì, almeno uno |
| `@limite` | soglie e valori al bordo: esattamente sulla soglia, appena sotto, appena sopra, 0, massimo | sì, se la story ha numeri, date, soglie o liste |
| `@negativo` | dati mancanti, non numerici, vuoti, fuori dominio; azioni non permesse | sì, almeno uno |
| `@combinazioni` | più condizioni insieme (es. più regole, più documenti, filtri combinati) | se la story ne ha |
| `@accessibilita` | testo esplicito e ruoli ARIA, informazione non affidata solo al colore | se la story tocca la UI |
| `@regressione` | comportamento esistente che non deve cambiare | se tocchi codice esistente |

Regole di scrittura:

- Almeno **3 scenari**, e almeno uno `@limite` o `@negativo`.
- Ogni scenario ha un ID nel titolo: `Scenario: SC-1 ...`, numerazione continua e unica nel file.
- Per i valori limite usa `Scenario Outline` con una tabella `Examples`: una riga per valore, colonne con
  input ed esito atteso (es. `0.7999 | visibile`, `0.8 | assente`).
- Testi dei passi in italiano, concreti e verificabili: niente "funziona correttamente".
- Una frase descrittiva sotto `Feature:` riporta la regola di business con la sua fonte (story, normativa, ADR).

## 2. Il test: `tests/specs/<CHIAVE>.spec.ts`

- Usa `@amiceli/vitest-cucumber` sul modello di `tests/specs/BAN-34.spec.ts` (esempio completo) e
  `tests/specs/ESEMPIO-0.spec.ts`. Ogni scenario del `.feature` deve avere il suo blocco: se manca, `npm test` fallisce.
- `Scenario Outline`: usa `ScenarioOutline('SC-n ...', ({ Given, When, Then }, variables) => { ... })` e leggi i
  valori da `variables`; i testi dei passi restano con i segnaposto `<nome>`.
- Logica pura (`src/lib/**`): chiama direttamente le funzioni. Componenti React: `renderToStaticMarkup` di
  `react-dom/server`, poi verifica testo, classi e attributi ARIA nell'HTML.
- Verifica sempre anche l'assenza (es. `toBe('')` quando l'elemento non deve comparire), non solo la presenza.
- Niente dipendenze da data e ora di sistema, rete o ordine di esecuzione: dati di prova costruiti nel test.

## 3. Prima di aprire la PR

```bash
npm test               # tutti gli scenari passano
npm run test:coverage  # copertura: almeno 80% di righe sui file nuovi (la CI lo blocca), punta al 90%; test per ogni riga che cambi
npm run check:quality  # controlla specifiche, test e documentazione (fallisce se manca qualcosa)
```

Nella descrizione della PR aggiungi la tabella di tracciabilità:

| Criterio di accettazione | Scenario | Test | Esito |
| --- | --- | --- | --- |
| testo breve del criterio | SC-1 | `tests/specs/<CHIAVE>.spec.ts` | ✅ |

Se un test fallisce, correggi il codice. Cambia un test solo se è sbagliato rispetto alla story, e scrivi il perché nella PR.
