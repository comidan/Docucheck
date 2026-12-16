# BAN-56 – Rimozione dell'evidenza dopo il cambio esito

> **Jira:** BAN-56 · **Issue:** [#35](https://github.com/comidan/Docucheck/issues/35) · **Specifica:** `specs/BAN-56.feature` · **Test:** `tests/specs/BAN-56.spec.ts`

## Sommario

L'elenco evidenzia i documenti ancora in attesa di verifica e mostra i giorni lavorativi trascorsi.
Quando l'operatore conferma un esito diverso da **Da verificare**, l'evidenza sparisce al ritorno all'elenco.

## Contesto e obiettivo

La story BAN-56 richiede che la lista non mostri più un documento come in attesa dopo che l'operatore ne ha
modificato l'esito. L'evidenza deve dipendere dallo stato corrente, non dalla presenza di una precedente attesa.
La fonte della regola è la story Jira BAN-56; non è prevista la storicizzazione in questa vista.

## Comportamento

| Stato corrente | Evidenza in lista | Etichetta e contatore |
| --- | --- | --- |
| `warning` (Da verificare) con giorni disponibili | Riga evidenziata | «In attesa di verifica» e numero di giorni lavorativi |
| `warning` senza giorni disponibili | Riga evidenziata | Etichetta testuale, senza contatore |
| Qualsiasi altro esito | Nessuna evidenziazione | Indicatore e contatore assenti |
| Esito manuale non valido o invariato | Nessun aggiornamento | Indicatore e contatore restano come prima |

Il valore dei giorni è fornito dal dato del documento e non viene calcolato con la data di sistema. I dati mock
assegnano tre giorni ai documenti che risultano in attesa. «Approvato» corrisponde a `ok` e «Rifiutato» a
`failed` nell'interfaccia attuale. Per un giorno il testo usa il singolare; zero, due, tre e 999 usano il plurale.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Esito del documento"] --> B{"È Da verificare?"}
  B -- "Sì" --> C["Evidenzia la riga"]
  C --> D["Mostra etichetta e giorni disponibili"]
  B -- "No" --> E["Rimuove evidenza, etichetta e contatore"]
  F["Esito manuale confermato"] --> G["Salva l'override in memoria"]
  G --> A
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant D as "Dettaglio documento"
  participant M as "Override esito in memoria"
  participant L as "Elenco documenti"
  U->>D: conferma un esito valido
  D->>M: aggiorna l'esito corrente
  U->>L: torna all'elenco
  L->>M: legge l'esito corrente
  L-->>U: non mostra più l'evidenza di attesa
```

### Componenti coinvolti

```mermaid
flowchart LR
  D["DocumentDetail.tsx"] --> M["ManualOutcome.tsx"]
  M --> R["Override esito in memoria"]
  R --> L["Documents.tsx"]
  L --> I["ReviewStatusIndicator.tsx"]
  I --> T["DocumentRecord in types.ts"]
```

## Come si usa

1. Aprire un documento in stato **Da verificare** dal relativo elenco.
2. Scegliere un esito valido e confermare la motivazione richiesta.
3. Tornare all'elenco: la riga non avrà più l'evidenza né il contatore dei giorni.
4. Annullare la modifica o mantenere lo stesso esito: l'evidenza rimane.

## Decisioni tecniche

- **Contesto:** dettaglio ed elenco usano documenti mock e non hanno un backend.
  **Decisione:** il callback salva l'esito confermato in una mappa in memoria indicizzata per documento;
  dettaglio ed elenco leggono l'override prima dell'esito mock iniziale.
  **Alternative:** mantenere l'esito solo nello stato locale del badge, mutare il mock o aggiungere persistenza/storico.
  **Conseguenze:** la lista legge subito lo stato aggiornato quando la rotta viene riaperta; un ricaricamento
  della pagina ripristina i dati mock.
- **Contesto:** non c'è una data di inizio attesa né una regola di calendario lavorativo.
  **Decisione:** usare il valore opzionale `giorniAttesaVerifica` come dato fornito, senza derivarlo dall'orologio.
  **Alternative:** calcolare la durata dalla data di elaborazione o dalla data corrente.
  **Conseguenze:** il conteggio resta deterministico; l'integrazione reale deve fornire il conteggio corretto.
- **Contesto:** colore e icone da soli non sono sufficienti per le tecnologie assistive.
  **Decisione:** mostrare un'etichetta testuale dentro un elemento `role="status"` e rimuoverlo insieme
  all'evidenza quando l'esito non è più `warning`.

## Dati e interfacce

- `src/lib/types.ts`: `DocumentRecord.giorniAttesaVerifica` è un numero opzionale fornito dal dato.
- `src/lib/document-outcomes.ts`: conserva in memoria gli override degli esiti manuali durante la sessione.
- `src/mock/documents.ts`: i documenti mock con esito `warning` ricevono il valore dimostrativo di tre giorni.
- `src/components/ReviewStatusIndicator.tsx`: presenta l'etichetta accessibile e il contatore solo per `warning`.
- `src/components/ManualOutcome.tsx`: valida l'esito prima di notificare il salvataggio.
- `src/pages/DocumentDetail.tsx`: registra l'override dell'esito dopo la conferma.
- `src/pages/Documents.tsx`: applica evidenza e indicatore in base all'esito corrente.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-8 | La conferma di un esito diverso rimuove subito evidenza e contatore dalla lista | `@felice` | `tests/specs/BAN-56.spec.ts` |
| SC-9 | L'evidenza scompare con contatori da 0 a 999 giorni | `@limite` | `tests/specs/BAN-56.spec.ts` |
| SC-10 | Esiti vuoti, non validi o invariati non cambiano la lista | `@negativo` | `tests/specs/BAN-56.spec.ts` |
| SC-11 | Le modifiche valide di supervisore e operatore standard rimuovono l'evidenza | `@combinazioni` | `tests/specs/BAN-56.spec.ts` |
| SC-12 | Etichetta e contatore accessibili scompaiono insieme all'evidenza | `@accessibilita` | `tests/specs/BAN-56.spec.ts` |
| SC-13 | Senza modifica l'evidenza e il conteggio restano visibili | `@regressione` | `tests/specs/BAN-56.spec.ts` |

Copertura `ReviewStatusIndicator.tsx`: righe 100%, rami 87,5%. Copertura `document-outcomes.ts`: righe 100%,
rami 100%. Copertura `ManualOutcome.tsx`: righe 100%, rami 100%. Copertura `Documents.tsx`: righe 79,1%,
rami 76,08%; `DocumentDetail.tsx`: righe 83,33%, rami 75%. Le pagine esistenti non sono nuove; le righe
modificate dalla story sono coperte dai test BAN-56.

## Limiti, rischi e domande aperte

La modifica è solo in memoria e non sopravvive al ricaricamento: la persistenza backend non rientra nella story.
I giorni nei mock sono un valore dimostrativo, non una durata calcolata; la sorgente reale deve definire data
iniziale e calendario dei giorni lavorativi. Il progetto non applica ancora autorizzazioni per ruolo, quindi gli
scenari verificano le azioni dei ruoli indicati senza introdurre nuove regole di accesso. Lo storico delle
modifiche resta fuori da questa vista.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-12-16 | BAN-56 | Evidenza accessibile in lista e rimozione al cambio esito. |
