# BAN-55 – Giorni lavorativi di attesa

> **Jira:** BAN-55 · **PR:** [#38](https://github.com/comidan/Docucheck/pull/38) · **Specifica:** `specs/BAN-55.feature` · **Test:** `tests/specs/BAN-55.spec.ts`

## Sommario

Il calcolo misura la permanenza in «Da verificare» in giorni lavorativi completi, escludendo sabato e domenica. Serve a preparare il monitoraggio della giacenza.

## Contesto e obiettivo

La story BAN-55 richiede all'operatore di Back Office un conteggio coerente del tempo trascorso nello stato «Da verificare». Le festività infrasettimanali non sono escluse.

## Comportamento

Il tempo feriale è la somma delle durate dell'intervallo tra ingresso e calcolo che cadono dal lunedì al venerdì, arrotondata per difetto a multipli di 24 ore. Gli estremi sono interpretati nel calendario UTC. Il calcolo non modifica gli input.

| Caso | Input | Risultato atteso |
| --- | --- | --- |
| Settimana | lunedì 09:00 → mercoledì 09:00 UTC | 2 |
| Weekend | venerdì 10:00 → lunedì 10:00 UTC | 1 |
| Weekend | venerdì 18:00 → sabato 18:00 UTC | 0 |
| Soglia | lunedì 09:00 → martedì 08:59 UTC | 0 |
| Ordine inverso o stesso istante | fine ≤ ingresso | 0 |
| Altro stato, data assente o non valida | stato diverso da `warning`, oppure `Date` assente o non valida | `null` |

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Stato e date esplicite"] --> B{"Warning e date valide?"}
  B -- "no" --> C["Nessun contatore"]
  B -- "sì" --> D{"Fine dopo ingresso?"}
  D -- "no" --> E["Zero"]
  D -- "sì" --> F["Somma il tempo feriale UTC"]
  F --> G["Arrotonda ai giorni completi"]
```

### Componenti coinvolti

```mermaid
flowchart LR
  client["Chiamante futuro"] --> calc["waiting-business-days.ts"]
  calc --> types["types.ts: Esito"]
  tests["BAN-55.spec.ts"] --> calc
  spec["BAN-55.feature"] --> tests
```

## Come si usa

Un chiamante può invocare `calculateWaitingBusinessDays(esito, ingresso, calcolo)` passando `Date` esplicite. Per esempio, con `warning`, `2026-12-18T10:00:00Z` e `2026-12-21T10:00:00Z` il risultato è `1`. La funzionalità non aggiunge una visualizzazione: l'interfaccia attuale non dispone della data di ingresso nello stato.

## Decisioni tecniche

- **Contesto:** la durata può attraversare più weekend e avere frazioni di giorno. **Decisione:** sommare millisecondi feriali e dividere per 24 ore. **Alternativa:** contare soltanto le date attraversate. **Conseguenza:** le frazioni si accumulano e non superano prematuramente una soglia.
- **Contesto:** il risultato non deve dipendere dal fuso del browser o dall'orologio di sistema. **Decisione:** usare il calendario UTC e ricevere entrambe le date. **Alternativa:** usare date locali implicite. **Conseguenza:** chi integra il calcolo deve concordare il fuso con il business.
- **Contesto:** non è memorizzato l'istante di ingresso nello stato corrente. **Decisione:** richiederlo al chiamante. **Alternativa:** usare `dataElaborazione` o una modifica manuale non pertinente. **Conseguenza:** occorre una fonte affidabile prima di esporre il conteggio sui documenti.

## Dati e interfacce

`src/lib/waiting-business-days.ts` esporta `calculateWaitingBusinessDays(esito: Esito | undefined, enteredAt: Date | null | undefined, calculatedAt: Date | null | undefined): number | null`. Il valore `warning` di `src/lib/types.ts` corrisponde a «Da verificare». Per più passaggi di stato, il chiamante deve fornire l'istante dell'ultimo ingresso nello stato corrente.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-1 | Giorni in settimana | `@felice` | `tests/specs/BAN-55.spec.ts` |
| SC-2 | Attraversamento weekend | `@limite` | `tests/specs/BAN-55.spec.ts` |
| SC-3 | Stato diverso da Da verificare | `@negativo` | `tests/specs/BAN-55.spec.ts` |
| SC-4 | Soglie e intervalli parziali | `@limite` | `tests/specs/BAN-55.spec.ts` |
| SC-5 | Date assenti o non valide | `@negativo` | `tests/specs/BAN-55.spec.ts` |
| SC-6 | Permanenza su più settimane | `@combinazioni` | `tests/specs/BAN-55.spec.ts` |
| SC-7 | Festività non escluse | `@regressione` | `tests/specs/BAN-55.spec.ts` |

Copertura di `src/lib/waiting-business-days.ts`: righe 100%, rami 100% (`npm run test:coverage`).

## Limiti, rischi e domande aperte

Le festività non sono gestite. Il fuso UTC è una convenzione tecnica da confermare per l'operatività italiana, soprattutto nei cambi d'ora. Il modello attuale non conserva l'ingresso in «Da verificare» né uno storico affidabile delle sue transizioni: senza questa informazione non è possibile calcolare o mostrare la giacenza reale. La visualizzazione e il recupero del timestamp sono fuori da questa modifica.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-12-16 | BAN-55 | Prima versione |
