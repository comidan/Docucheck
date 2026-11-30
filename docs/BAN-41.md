# BAN-41 – Persistenza dei filtri al ritorno dal dettaglio

> **Jira:** BAN-41 · **PR:** #16 · **Specifica:** `specs/BAN-41.feature` · **Test:** `tests/specs/BAN-41.spec.ts`

## Sommario

Al ritorno diretto dal dettaglio, l'elenco ripristina esito e ricerca, oltre a tipo e periodo. Il menu apre invece l'elenco iniziale.

## Contesto e obiettivo

La story BAN-41 chiede all'operatore di back office di non perdere il contesto di ricerca durante la verifica di un documento.

## Comportamento

| Caso | Input | Risultato atteso |
| --- | --- | --- |
| Ritorno diretto | Filtri nell'URL del dettaglio | Ripristino di esito, ricerca, tipo e periodo |
| Menu o nuovo accesso a `/documenti` | Nessun parametro | Tutti gli esiti e ricerca vuota |
| Ricerca | Testo anche con caratteri speciali | Testo conservato; confronto senza distinzione di maiuscole e con spazi esterni ignorati |
| Nessuna corrispondenza | Filtri senza risultati | Messaggio di elenco vuoto e possibilità di ripristino |

Il riepilogo testuale indica esito e ricerca con `aria-live="polite"`. La ricerca è applicata dopo 300 ms, ma il testo è salvato immediatamente nell'URL. Come previsto da BAN-42, un solo carattere viene conservato senza restringere i risultati; oltre 255 caratteri vengono troncati. La paginazione riparte dalla prima pagina.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Elenco e filtri nell'URL"] --> B["Apri documento"]
  B --> C["Dettaglio con parametri"]
  C --> D{"Navigazione"}
  D -- "Ritorno diretto" --> E["Elenco con parametri"]
  D -- "Menu" --> F["Elenco senza parametri"]
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant L as "Elenco"
  participant D as "Dettaglio"
  U->>L: Imposta esito e ricerca
  U->>L: Apre un documento
  L->>D: Naviga con i parametri
  U->>D: Torna ai Documenti
  D->>L: Restituisce i parametri
  L-->>U: Mostra filtri e risultati
```

### Componenti coinvolti

```mermaid
flowchart LR
  L["Documents.tsx"] --> F["document-filters.ts"]
  L --> S["FilterSummary.tsx"]
  D["DocumentDetail.tsx"] --> F
```

## Come si usa

1. In Documenti scegliere l'esito e inserire il testo da cercare per ID o nome file.
2. Aprire un risultato tramite l'ID o «Apri».
3. Nel dettaglio premere «Torna ai Documenti» oppure usare il breadcrumb «Documenti».
4. Per azzerare i filtri usare «Ripristina Filtri» oppure accedere a Documenti dal menu principale.

## Decisioni tecniche

- **Contesto:** la pagina già espone filtri tramite query string. **Decisione:** l'URL è l'unica fonte dei filtri e viene trasmesso ai collegamenti diretti. **Alternativa:** sessionStorage e store globale; scartati per evitare stato duplicato e persistenza involontaria nel menu. **Conseguenza:** URL filtrati condivisi o ripristinati dal browser mantengono esplicitamente i loro parametri.
- **Contesto:** la ricerca ha un debounce. **Decisione:** aggiornare subito l'URL e ritardare solo il filtraggio. **Alternativa:** salvare dopo il debounce, con rischio di perdere l'ultimo testo quando si apre subito un dettaglio.

## Dati e interfacce

- `src/lib/document-filters.ts`: lettura e aggiornamento dei parametri `tipo`, `periodo`, `esito`, `search`, costruzione URL e filtro dei documenti.
- `src/pages/Documents.tsx` e `src/pages/DocumentDetail.tsx`: collegamenti e ritorno diretto.
- `src/components/FilterSummary.tsx`: riepilogo testuale accessibile.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-10 | Ritorno con esito e ricerca | `@felice` | `tests/specs/BAN-41.spec.ts` |
| SC-11 | Stato iniziale | `@limite` | `tests/specs/BAN-41.spec.ts` |
| SC-12 | Nuovo accesso senza parametri | `@negativo` | `tests/specs/BAN-41.spec.ts` |
| SC-13 | Ricerca di 1 e 100 caratteri | `@limite` | `tests/specs/BAN-41.spec.ts` |
| SC-14 | Caratteri speciali e escaping | `@negativo` | `tests/specs/BAN-41.spec.ts` |
| SC-15 | Combinazioni di esito e ricerca | `@combinazioni` | `tests/specs/BAN-41.spec.ts` |
| SC-16 | Riepilogo accessibile | `@accessibilita` | `tests/specs/BAN-41.spec.ts` |
| SC-17 | Ritorno dal menu | `@regressione` | `tests/specs/BAN-41.spec.ts` |

Copertura dei nuovi file: `document-filters.ts` 100% righe e rami; `FilterSummary.tsx` 100% righe.

## Limiti, rischi e domande aperte

- Il mock attuale usa `failed` («Non Conforme») per KO e `warning` («Warning»); non esiste lo stato «In Elaborazione». Confermare la mappatura con il business.
- Non esiste autenticazione o logout nel mock: un nuovo accesso a `/documenti` è pulito, ma il ripristino di una scheda con il suo URL completo, la cronologia o un link salvato ripropongono i filtri. Un futuro logout dovrà rimuovere i parametri dalla destinazione.
- La query è visibile nell'URL e può essere salvata nella cronologia: evitare di cercare dati sensibili. Se non ci sono risultati non è possibile aprire un dettaglio dall'elenco.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-11-30 | BAN-41 | Prima versione |
