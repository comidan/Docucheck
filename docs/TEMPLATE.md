# <CHIAVE> – <titolo della story>

> **Jira:** <CHIAVE> · **PR:** #<numero> · **Specifica:** `specs/<CHIAVE>.feature` · **Test:** `tests/specs/<CHIAVE>.spec.ts`

## Sommario

Tre righe al massimo: cosa cambia per l'utente e perché conta.

## Contesto e obiettivo

Il problema che la story risolve, per chi (ruolo), e la regola di business con la sua fonte
(story Jira, normativa, procedura interna, ADR).

## Comportamento

Le regole esatte: soglie, confronti (`<` o `<=`), casi particolari, valori di default, messaggi mostrati.
Una tabella aiuta quando ci sono più casi:

| Caso | Input | Risultato atteso |
| --- | --- | --- |
| ... | ... | ... |

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Input"] --> B{"Condizione?"}
  B -- "sì" --> C["Risultato 1"]
  B -- "no" --> D["Risultato 2"]
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Pagina"
  U->>P: azione
  P-->>U: risultato
```

### Componenti coinvolti

```mermaid
flowchart LR
  page["Pagina"] --> comp["Componente nuovo"]
  comp --> types["types.ts"]
```

## Come si usa

I passi dell'utente nell'interfaccia, dal menu al risultato.

## Decisioni tecniche

Per ogni decisione: **contesto**, **decisione**, **alternative scartate** e **conseguenze**.

## Dati e interfacce

Tipi, campi e componenti creati o modificati, con il percorso del file.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-1 | ... | `@felice` | `tests/specs/<CHIAVE>.spec.ts` |

Copertura dei file toccati (da `npm run test:coverage`): righe ...%, rami ...%.

## Limiti, rischi e domande aperte

Cosa non copre, cosa potrebbe rompersi, cosa va confermato con il business.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| AAAA-MM-GG | <CHIAVE> | Prima versione |
