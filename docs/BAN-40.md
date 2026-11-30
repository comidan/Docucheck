# BAN-40 – Come Operatore di Back Office voglio visualizzare un filtro per esito nell'elenco documenti per poter selezionare le opzioni OK, KO e Da verificare

> **Jira:** BAN-40 · **Issue:** [#7](https://github.com/comidan/Docucheck/issues/7) · **Specifica:** `specs/BAN-40.feature` · **Test:** `tests/specs/BAN-40.spec.ts`

## Sommario

L'elenco documenti presenta un menu «Esito» accanto alla ricerca testuale.
Le opzioni sono Tutti, OK, KO e Da verificare. La selezione è soltanto visiva e locale alla pagina.

## Contesto e obiettivo

La story Jira BAN-40 permette all'operatore di back office di selezionare un esito nell'interfaccia.
Un esito rappresenta il risultato dei controlli di un estratto conto.
La fonte dei criteri è la descrizione della story riportata nell'issue #7.
Il precedente controllo esito usava etichette diverse e stato condiviso con l'URL.

## Comportamento

| Caso | Input | Risultato atteso |
| --- | --- | --- |
| Apertura della pagina | Nessuna selezione | Tutti |
| Selezione valida | Tutti, OK, KO o Da verificare | Testo selezionato aggiornato |
| Selezione non valida | Valore vuoto o fuori elenco | Ultima selezione valida conservata |
| Ricerca testuale | ID o nome file | Comportamento e debounce esistenti invariati |
| Riapertura della pagina | Selezione precedente | Tutti, senza persistenza |

Il menu è immediatamente dopo la ricerca nella barra dei filtri e nell'ordine di navigazione.
Sui display stretti i controlli si dispongono verticalmente.
L'etichetta «Esito» è associata al menu per gli screen reader.
Il testo dell'opzione selezionata e il controllo nativo non richiedono il colore per distinguere lo stato.
La selezione non modifica l'elenco, lo stato condiviso, l'URL o i filtri per tipo e periodo.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Apertura elenco"] --> B["Stato locale: Tutti"]
  B --> C["Selezione nel menu Esito"]
  C --> D{"Valore tra le quattro opzioni?"}
  D -- "sì" --> E["Aggiorna il testo selezionato"]
  D -- "no" --> F["Mantieni l'ultimo valore valido"]
  E --> C
  F --> C
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Documents"
  participant F as "OutcomeFilter"
  P->>F: valore locale Tutti
  U->>F: seleziona un'opzione
  F->>F: verifica il valore ammesso
  F->>P: comunica solo un valore valido
  P->>F: aggiorna la selezione visiva
  U->>P: inserisce testo nella ricerca
  P->>P: conserva il debounce esistente
```

### Componenti coinvolti

```mermaid
flowchart LR
  P["src/pages/Documents.tsx"] --> F["src/components/OutcomeFilter.tsx"]
  P --> I["Input: ricerca esistente"]
  P --> S["Store e URL: logica esistente"]
  F --> N["Menu select HTML nativo"]
```

## Come si usa

1. Aprire Documenti.
2. Accanto alla ricerca, aprire il menu Esito con mouse o tastiera.
3. Selezionare Tutti, OK, KO oppure Da verificare.
4. Il menu mostra il testo scelto; la ricerca resta utilizzabile.

## Decisioni tecniche

- **Contesto:** la story riguarda solo l'elemento visivo, senza persistenza.
  **Decisione:** stato React locale in `Documents`, separato dallo store.
  **Alternativa scartata:** collegare il nuovo menu a `setEsito`, che modificherebbe URL e risultati.
  **Conseguenza:** nessuna nuova chiamata API o persistenza; la selezione riparte da Tutti al rimontaggio.
- **Contesto:** sono necessarie opzioni esatte, accessibilità e test server senza nuove dipendenze.
  **Decisione:** piccolo componente controllato con `select` nativo, etichetta associata e validazione.
  **Alternativa scartata:** riutilizzare il menu Radix precedente, le cui opzioni non sono visibili nel rendering server quando è chiuso.
  **Conseguenza:** tastiera e indicazione testuale sono gestite dal browser; lo stile resta coerente con gli input.

## Dati e interfacce

- `src/components/OutcomeFilter.tsx`: `OutcomeFilterValue` ammette solo le quattro etichette richieste.
  Le proprietà `value` e `onValueChange` controllano la selezione; valori estranei non attivano il callback.
- `src/pages/Documents.tsx`: ospita `outcomeInput`, inizializzato a Tutti, e sostituisce il precedente menu esito.
- Nessuna modifica a tipi di dominio, regole bancarie, dati mock, store o contratti backend.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-1 | Menu accanto alla ricerca e default Tutti | `@accessibilita` | `tests/specs/BAN-40.spec.ts` |
| SC-2 | Esattamente quattro opzioni richieste | `@felice` | `tests/specs/BAN-40.spec.ts` |
| SC-3 | Valore non valido rifiutato, stato conservato | `@negativo` | `tests/specs/BAN-40.spec.ts` |
| SC-4 | Selezione di ciascuna delle quattro opzioni | `@limite` | `tests/specs/BAN-40.spec.ts` |
| SC-5 | Etichetta associata e testo selezionato leggibile | `@accessibilita` | `tests/specs/BAN-40.spec.ts` |
| SC-6 | Inserimento nella ricerca indipendente dall'esito | `@regressione` | `tests/specs/BAN-40.spec.ts` |

I test verificano markup server e callback reali dei controlli; la pagina viene resa senza timer di caricamento.
La verifica nel browser copre selezione, tastiera, ricerca e assenza di persistenza.
Copertura da `npm run test:coverage`: `OutcomeFilter.tsx` 100% di righe e rami;
`Documents.tsx` 59,34% di righe e 39,7% di rami. Le righe aggiunte sono esercitate.
`npm run check:quality` verifica questa tracciabilità.

## Limiti, rischi e domande aperte

- Il filtro è visivo: non riduce i documenti mostrati. L'integrazione con backend e la persistenza sono fuori perimetro.
- La compatibilità con i parametri URL esistenti, incluso `esito`, resta invariata.
  Il nuovo menu locale non rappresenta né modifica un eventuale esito nell'URL.
- La futura integrazione dovrà definire la corrispondenza tra le etichette UI e gli esiti di dominio.
- Il pulsante di ripristino continua ad agire sui filtri preesistenti, non sulla selezione visiva locale.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-11-30 | BAN-40 | Menu esito locale, specifica, test e documentazione |
