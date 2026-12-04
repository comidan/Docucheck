# BAN-49 – Storico delle modifiche manuali nel dettaglio documento

> **Jira:** BAN-49 · **Specifica:** `specs/BAN-49.feature` · **Test:** `tests/specs/BAN-49.spec.ts`

## Sommario

L'auditor consulta nel dettaglio del documento le modifiche manuali registrate, dalla più recente.
Ogni riga conserva autore, data, esiti e motivazione completa.

## Contesto e obiettivo

La story BAN-49 richiede la visibilità delle azioni degli operatori senza alterare i dati del documento.
Lo storico è una vista di sola lettura dei dati disponibili sul documento.

## Comportamento

| Caso | Risultato |
| --- | --- |
| Modifiche presenti | Tabella con Data/Ora, Operatore, Esito Precedente, Esito Nuovo, Motivo Selezionato e Testo Libero. |
| Più modifiche | Ordine decrescente per istante, anche con fusi orari diversi; a parità di istante resta l'ordine originale. |
| Nessuna modifica | Messaggio «Nessuna modifica manuale apportata a questo documento». |
| Autore assente o vuoto | Operatore «N/D»; gli altri dati rimangono visibili. |
| Motivazione lunga o vuota | Il testo completo viene mostrato, senza troncamento; righe e spazi sono preservati. |
| Data non valida | Il valore originale rimane visibile dopo le date valide. |

Le date valide sono mostrate in UTC, con data e ora complete. Gli esiti sono mostrati come testo esplicito,
non attraverso il solo colore. La vista non ricalcola né aggiorna l'esito corrente.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Apri dettaglio documento"] --> B{"Modifiche presenti?"}
  B -- "No" --> C["Mostra messaggio di storico vuoto"]
  B -- "Sì" --> D["Ordina una copia per istante decrescente"]
  D --> E["Mostra righe e motivazioni complete"]
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Auditor"
  participant P as "Dettaglio documento"
  participant S as "Storico modifiche"
  U->>P: apre il documento
  P->>S: passa le modifiche del documento
  S-->>U: mostra storico ordinato o messaggio vuoto
```

### Componenti coinvolti

```mermaid
flowchart LR
  P["DocumentDetail.tsx"] --> S["ManualChangeHistory.tsx"]
  P --> D["mock/documents.ts"]
  S --> T["types.ts"]
```

## Come si usa

1. Aprire **Documenti** e selezionare un documento.
2. Nel dettaglio leggere la sezione **Storico Modifiche Manuali**.
3. Confrontare le colonne degli esiti e leggere la motivazione completa per ogni riga.

## Decisioni tecniche

- **Contesto:** il dettaglio usa documenti mock, senza registro di modifiche o backend.
  **Decisione:** aggiungere uno storico opzionale al documento, letto direttamente dalla pagina.
  **Alternative:** inventare eventi o introdurre una persistenza indipendente. **Conseguenze:** nessun dato
  storico viene simulato; l'integrazione con la fonte reale resta necessaria.
- **Contesto:** l'ordinamento non deve modificare il documento. **Decisione:** ordinare una copia per istante.
  **Alternative:** ordinare l'array originale. **Conseguenze:** dati e ordine della fonte restano invariati.
- **Contesto:** gli istanti possono avere fusi diversi. **Decisione:** visualizzarli in UTC esplicito.
  **Alternative:** usare il fuso implicito del browser. **Conseguenze:** rappresentazione coerente tra utenti.

## Dati e interfacce

`src/lib/types.ts` definisce `ManualChange`: `timestamp` (data ISO con fuso), `autore` opzionale,
`esitoPrecedente`, `esitoNuovo`, `motivo` e `testoLibero`. `DocumentRecord.modificheManuali` è opzionale.
`src/components/ManualChangeHistory.tsx` riceve tali modifiche e le visualizza in
`src/pages/DocumentDetail.tsx`. Il produttore dei dati deve indicare un autore assente per utenti non più attivi
e mantenere l'esito corrente coerente con l'ultima modifica.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-9 | Campi dello storico nel dettaglio | `@felice` | `tests/specs/BAN-49.spec.ts` |
| SC-10 | Ordine cronologico decrescente | `@limite` | `tests/specs/BAN-49.spec.ts` |
| SC-11 | Storico vuoto | `@negativo` | `tests/specs/BAN-49.spec.ts` |
| SC-12 | Lunghezze del testo libero | `@limite` | `tests/specs/BAN-49.spec.ts` |
| SC-13 | Autore mancante | `@negativo` | `tests/specs/BAN-49.spec.ts` |
| SC-14 | Transizioni di esito | `@combinazioni` | `tests/specs/BAN-49.spec.ts` |
| SC-15 | Intestazioni e testo accessibili | `@accessibilita` | `tests/specs/BAN-49.spec.ts` |
| SC-16 | Integrità dei dati del documento | `@regressione` | `tests/specs/BAN-49.spec.ts` |

Copertura `ManualChangeHistory.tsx`: righe 100%, rami 81,81% (`npm run test:coverage`).

## Limiti, rischi e domande aperte

Non esiste ancora una sorgente persistente né un flusso di registrazione delle modifiche manuali nel progetto:
i documenti mock attuali mostrano lo stato vuoto. La futura integrazione deve fornire dati storici affidabili,
identificare gli utenti non più attivi e garantire la coerenza con lo stato corrente; questa vista non li deduce.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-12-04 | BAN-49 | Prima versione. |
