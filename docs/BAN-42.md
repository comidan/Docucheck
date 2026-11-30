# BAN-42 – Combinare filtro per esito e ricerca testuale

> **Jira:** BAN-42 · **PR:** #15 · **Specifica:** `specs/BAN-42.feature` · **Test:** `tests/specs/BAN-42.spec.ts`

## Sommario

L'operatore restringe l'elenco per esito e testo contemporaneamente, con un riepilogo accessibile dei criteri applicati.

## Contesto e obiettivo

La story BAN-42 richiede all'operatore di Back Office di trovare documenti per esito e per ID o nome file, applicando i criteri in AND.

## Comportamento

| Caso | Input | Risultato atteso |
| --- | --- | --- |
| Senza filtri | esito assente, ricerca vuota | tutti i documenti |
| Ricerca breve | 0 o 1 carattere significativo | nessun filtro testuale; gli altri filtri restano attivi |
| Ricerca valida | 2–255 caratteri significativi | confronto senza distinzione tra maiuscole e minuscole su ID o nome file |
| Ricerca lunga | oltre 255 caratteri | troncata a 255, anche se proviene dall'URL |
| Testo non vuoto di soli spazi | qualunque esito valido | errore «Inserire una stringa di ricerca valida» |
| Esito non valido o parametro esito vuoto | esito diverso dai valori supportati | errore «Valore filtro esito non consentito» |
| Nessuna corrispondenza | filtri validi | «Nessun documento corrisponde ai criteri inseriti» |

Gli spazi iniziali e finali sono rimossi prima del confronto; i caratteri speciali sono letterali. Il testo viene salvato subito nell'URL e applicato dopo 300 ms. I collegamenti al dettaglio conservano i parametri, secondo BAN-41. Tipo e periodo continuano a combinarsi in AND con gli altri criteri. I valori interni `failed` e `warning` corrispondono rispettivamente a KO (Non Conforme) e Da verificare (Warning); `ok` indica OK. Gli URL esistenti con `not_applicable` restano supportati come N/A.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Esito e testo"] --> B{"Input valido?"}
  B -- "no" --> C["Mostra errore"]
  B -- "sì" --> D["Applica esito e altri filtri"]
  D --> E{"Almeno 2 caratteri?"}
  E -- "sì" --> F["Confronta ID o nome file"]
  E -- "no" --> G["Non applica filtro testuale"]
  F --> H["Mostra risultati o messaggio vuoto"]
  G --> H
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Pagina documenti"
  participant F as "Filtro documenti"
  U->>P: Seleziona esito e inserisce testo
  P->>F: Applica criteri dopo il debounce
  F-->>P: Documenti, errore e riepilogo
  P-->>U: Elenco e criteri leggibili
```

### Componenti coinvolti

```mermaid
flowchart LR
  P["Documents.tsx"] --> F["document-filters.ts"]
  P --> S["FilterSummary.tsx"]
  F --> T["types.ts"]
  P --> M["mock documents"]
```

## Come si usa

Aprire Documenti, selezionare un esito e inserire almeno due caratteri dell'ID o del nome file. Il riepilogo testuale, annunciato come stato, indica i filtri applicati; Ripristina Filtri rimuove i criteri.

## Decisioni tecniche

- **Contesto:** la pagina dispone già di parametri URL e di un debounce. **Decisione:** l'URL è l'unica fonte dei filtri applicati, evitando aggiornamenti concorrenti con lo store. **Alternativa:** due sincronizzazioni bidirezionali. **Conseguenza:** URL condivisibili e nessuna nuova persistenza.
- **Contesto:** gli esiti di dominio usano nomi diversi da quelli della story. **Decisione:** associare KO a `failed` e Da verificare a `warning`, spiegando la corrispondenza nell'interfaccia. **Alternativa:** cambiare i valori di dominio. **Conseguenza:** restano compatibili dati e URL precedenti.
- **Contesto:** l'input può provenire anche da un URL. **Decisione:** validare esito e lunghezza anche nella funzione pura. **Alternativa:** affidarsi solo ai controlli del browser. **Conseguenza:** input esterni non validi non producono risultati fuorvianti.

## Dati e interfacce

`src/lib/document-filters.ts` riceve `DocumentRecord[]` e i criteri e restituisce documenti, errore, ricerca applicata, riepilogo e messaggio vuoto. `src/pages/Documents.tsx` gestisce input, URL e paginazione. `src/components/FilterSummary.tsx` rende il riepilogo con `role="status"`.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-7 | esito e nome in AND | `@felice` | `tests/specs/BAN-42.spec.ts` |
| SC-8 | soglie 0, 1, 2 | `@limite` | `tests/specs/BAN-42.spec.ts` |
| SC-9 | nessuna corrispondenza | `@negativo` | `tests/specs/BAN-42.spec.ts` |
| SC-10 | 255, 256 e caratteri speciali | `@limite` | `tests/specs/BAN-42.spec.ts` |
| SC-11 | esito errato e soli spazi | `@negativo` | `tests/specs/BAN-42.spec.ts` |
| SC-12 | combinazioni e ricerca per ID o nome | `@combinazioni` | `tests/specs/BAN-42.spec.ts` |
| SC-13 | riepilogo accessibile | `@accessibilita` | `tests/specs/BAN-42.spec.ts` |
| SC-14 | elenco senza restrizioni | `@regressione` | `tests/specs/BAN-42.spec.ts` |

Il rendering della pagina è verificato anche da `tests/specs/BAN-42-page.spec.ts`. Copertura: `document-filters.ts` e `FilterSummary.tsx` 100% righe e rami; `Documents.tsx` 63,75% righe e 62,5% rami. Le interazioni sono verificate anche nel browser.

## Limiti, rischi e domande aperte

Non viene introdotta persistenza dello stato. I documenti sono dati mock; un'eventuale ricerca lato server dovrà mantenere le stesse regole. Le etichette delle altre schermate rimangono invariate.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-11-30 | BAN-42 | Prima versione |
