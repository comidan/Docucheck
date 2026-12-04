# BAN-47 – Motivazione della modifica manuale dell'esito

> **Jira:** BAN-47 · **Specifica:** `specs/BAN-47.feature` · **Test:** `tests/specs/BAN-47.spec.ts`

## Sommario

L'operatore deve indicare un motivo prima di confermare una modifica manuale dell'esito del documento.
La modifica è solo locale alla schermata e non viene registrata sul database.

## Contesto e obiettivo

La story BAN-47 richiede che il back office giustifichi la modifica dell'esito di un documento.
Il pop-up intercetta la scelta prima che essa diventi visibile come nuovo esito.

## Comportamento

| Caso | Input | Risultato atteso |
| --- | --- | --- |
| Modifica | Esito diverso da quello corrente | Dialogo modale con focus sul motivo |
| Motivo mancante o non previsto | Nessuna scelta valida | «Selezionare un motivo predefinito» |
| Testo facoltativo | Vuoto o da 1 a 4000 unità UTF-16, non solo spazi | Conferma locale |
| Testo troppo lungo | Oltre 4000 unità UTF-16 | «superato il limite massimo di 4000 caratteri» |
| Solo spazi | Testo non vuoto composto solo da spazi | «Il testo libero non può contenere solo spazi vuoti» |
| Annullamento | Annulla, Escape o clic fuori | Esito precedente invariato |

Il motivo disponibile, «Errore Tecnico», è quello indicato nella story. Gli errori sono associati ai campi e annunciati come alert.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Scelta di un esito diverso"] --> B["Dialogo motivazione"]
  B --> C{"Annulla?"}
  C -- "sì" --> D["Mantieni esito precedente"]
  C -- "no" --> E{"Motivo e testo validi?"}
  E -- "no" --> F["Mostra errori"]
  F --> B
  E -- "sì" --> G["Aggiorna esito locale"]
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Dettaglio documento"
  participant D as "Dialogo motivazione"
  U->>P: Seleziona un nuovo esito
  P->>D: Richiede motivazione
  U->>D: Seleziona motivo e salva
  D->>P: Conferma solo se valido
  P-->>U: Mostra esito locale
```

### Componenti coinvolti

```mermaid
flowchart LR
  P["DocumentDetail.tsx"] --> M["ManualOutcome.tsx"]
  M --> V["motivation.ts"]
  M --> R["Radix Dialog"]
  M --> B["EsitoBadge.tsx"]
```

## Come si usa

1. Aprire il dettaglio di un documento e scegliere un esito diverso nel menu «Modifica esito documento».
2. Nel pop-up scegliere il motivo e, se necessario, inserire un testo libero.
3. Premere «Salva» per confermare localmente o «Annulla» per mantenere l'esito precedente.

## Decisioni tecniche

**Contesto:** la persistenza e lo storico sono esclusi dalla story. **Decisione:** conservare l'esito confermato nello stato del componente, con una scelta separata in attesa di conferma. **Alternativa:** mutare i dati mock o condividere lo stato tra schermate; scartata perché suggerirebbe un salvataggio persistente. **Conseguenza:** ricaricare o lasciare la schermata ripristina l'esito originale.

**Contesto:** il dialogo deve essere accessibile. **Decisione:** usare Radix Dialog e controlli nativi con etichette; il focus è confinato nel dialogo e restituito al selettore alla chiusura. **Alternativa:** un pop-up personalizzato senza gestione del focus. **Conseguenza:** la gestione di tastiera e modalità segue il componente Radix esistente.

## Dati e interfacce

- `src/pages/DocumentDetail.tsx`: integra il controllo per il documento corrente.
- `src/components/ManualOutcome.tsx`: stato locale, selettore esito e dialogo.
- `src/lib/motivation.ts`: validazione pura del motivo e del testo.
- `Esito` in `src/lib/types.ts`: valori esistenti, invariati.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-1 | Apertura e primo controllo | `@accessibilita` | `tests/specs/BAN-47.spec.ts` |
| SC-2 | Motivo obbligatorio | `@negativo` | `tests/specs/BAN-47.spec.ts` |
| SC-3 | Lunghezze 0, 4000, 4001 | `@limite`, `@felice` | `tests/specs/BAN-47.spec.ts` |
| SC-4 | Lunghezze 1 e 3999 | `@limite` | `tests/specs/BAN-47.spec.ts` |
| SC-5 | Solo spazi | `@negativo` | `tests/specs/BAN-47.spec.ts` |
| SC-6 | Combinazioni motivo e testo | `@combinazioni` | `tests/specs/BAN-47.spec.ts` |
| SC-7 | Ordine ed etichette | `@accessibilita` | `tests/specs/BAN-47.spec.ts` |
| SC-8 | Annullamento | `@regressione` | `tests/specs/BAN-47.spec.ts` |

`tests/specs/BAN-47-state.spec.ts` verifica il ciclo di conferma e annullamento;
`tests/specs/BAN-47-page.spec.ts` verifica l'integrazione nel dettaglio.
La navigazione e il focus nel dialogo sono verificati anche nel browser.
La copertura mirata dei nuovi file `ManualOutcome.tsx` e `motivation.ts` è del 100% di righe e rami.

## Limiti, rischi e domande aperte

Non vengono salvati motivazione, esito o storico; elenchi e dashboard mantengono i dati originali.
Il catalogo completo dei motivi predefiniti deve essere confermato dal business.
La lunghezza usa le unità UTF-16 di JavaScript, quindi alcuni caratteri Unicode occupano due unità.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-12-04 | BAN-47 | Prima versione |
