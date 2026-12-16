# BAN-57 – Ordinamento prioritario dei documenti

> **Jira:** BAN-57 · **Specifica:** `specs/BAN-57.feature` · **Test:** `tests/specs/BAN-57.spec.ts`

## Sommario

La lista mostra prima i documenti in attesa da oltre due giorni lavorativi, con l'etichetta «Prioritario».
I filtri e la ricerca continuano a limitare i risultati prima dell'ordinamento.

## Contesto e obiettivo

La story BAN-57 richiede agli operatori di back office di individuare prima i documenti che attendono più a lungo. L'ordinamento è una presentazione della lista, non una modifica dell'assegnazione automatica.

## Comportamento

| Attesa in giorni lavorativi | Posizione | Etichetta |
| --- | --- | --- |
| Numero finito maggiore di 2 | Prima | Prioritario |
| Numero finito da 0 a 2 inclusi | Dopo i prioritari | Nessuna |
| Mancante, non numerica, infinita o negativa | Dopo gli standard validi | Nessuna |

L'ordine originario resta invariato all'interno di ogni gruppo. L'ordinamento segue i filtri e precede la paginazione; non modifica l'array originale.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Documenti"] --> B["Applica filtri e ricerca"]
  B --> C{"Attesa valida?"}
  C -- "no" --> D["In fondo"]
  C -- "sì" --> E{"Oltre 2 giorni?"}
  E -- "sì" --> F["Prioritario"]
  E -- "no" --> G["Standard"]
  D --> H["Paginazione"]
  F --> H
  G --> H
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Lista documenti"
  participant F as "Filtri e ordinamento"
  U->>P: Applica filtri
  P->>F: Filtra e ordina documenti
  F-->>P: Risultati ordinati
  P-->>U: Pagina con etichetta Prioritario
```

### Componenti coinvolti

```mermaid
flowchart LR
  P["Documents.tsx"] --> F["document-filters.ts"]
  P --> M["Dati mock"]
  F --> T["types.ts"]
  M --> T
```

## Come si usa

Aprire «Documenti» e, se necessario, applicare i filtri disponibili o cercare per nome file o ID. I risultati prioritari sono in cima e riportano «Prioritario» accanto al nome.

## Decisioni tecniche

- **Contesto:** la data di elaborazione non rappresenta necessariamente l'inizio dell'attesa. **Decisione:** usare un numero esplicito di giorni lavorativi. **Alternativa:** calcolare la differenza dalla data di elaborazione. **Conseguenza:** la sorgente dei dati deve fornire il valore corretto.
- **Contesto:** la story non specifica l'ordine tra documenti dello stesso gruppo. **Decisione:** mantenere l'ordine originario. **Alternativa:** ordinare per durata decrescente. **Conseguenza:** non cambia inutilmente l'ordine preesistente.

## Dati e interfacce

`DocumentRecord.giorniAttesa` in `src/lib/types.ts` è opzionale e rappresenta giorni lavorativi già calcolati, anche frazionari. `src/lib/document-filters.ts` classifica e ordina; `src/pages/Documents.tsx` visualizza l'etichetta; `src/mock/seed.ts` contiene due valori dimostrativi.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-6 | Prioritari prima degli standard, ordine stabile | `@felice` | `tests/specs/BAN-57.spec.ts` |
| SC-7 | Filtro per tipo e priorità | `@limite` | `tests/specs/BAN-57.spec.ts` |
| SC-8 | Soglia e valori frazionari | `@limite` | `tests/specs/BAN-57.spec.ts` |
| SC-9 | Valori assenti e non validi | `@negativo` | `tests/specs/BAN-57.spec.ts` |
| SC-10 | Filtri multipli e ricerca | `@combinazioni` | `tests/specs/BAN-57.spec.ts` |
| SC-11 | Etichetta testuale nella riga corretta | `@accessibilita` | `tests/specs/BAN-57.spec.ts` |
| SC-12 | Elaborazione e dati originali invariati | `@regressione` | `tests/specs/BAN-57.spec.ts` |

Copertura: `document-filters.ts` 100% righe e rami; `Documents.tsx` 78,78% righe e 78,26% rami.

## Limiti, rischi e domande aperte

La sorgente attuale è dimostrativa: non calcola giorni lavorativi, festività o avanzamento dell'attesa nel tempo. Serve una sorgente affidabile che fornisca `giorniAttesa`. L'app gestisce solo estratti conto e filtri per tipo, periodo, esito e ricerca: Carta d'Identità, stato «In approvazione» e routine di assegnazione automatica non sono implementati; i test usano i filtri e il motore disponibili, senza simulare una routine inesistente.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-12-16 | BAN-57 | Prima versione |
