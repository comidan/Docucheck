# BAN-43 – Reset dei filtri dell'elenco documenti

> **Jira:** BAN-43 · **Specifica:** `specs/BAN-43.feature` · **Test:** `tests/specs/BAN-43.spec.ts`

## Sommario

L'operatore può usare **Pulisci Filtri** per tornare all'elenco completo senza cancellare i filtri uno per uno.
Il pulsante resta disponibile anche quando non è applicato alcun filtro.

## Contesto e obiettivo

La story BAN-43 richiede un'azione rapida per azzerare insieme l'esito e la ricerca testuale nell'elenco documenti.
La pagina dispone anche di filtri per tipo e periodo, già inclusi nell'azione di ripristino esistente.

## Comportamento

| Caso | Risultato |
| --- | --- |
| Filtri attivi | Esito, tipo e periodo tornano a tutti; la ricerca viene svuotata e la pagina torna alla prima. |
| Ricerca in attesa del debounce | Il testo è cancellato subito e non viene riapplicato dopo 300 ms. |
| Filtri già vuoti | Il pulsante rimane abilitato; l'elenco completo non cambia e non sono effettuate richieste al backend. |
| Nessun risultato | Anche il pulsante nello stato vuoto ripristina i filtri. |

I parametri dei filtri sono rimossi dall'URL. I documenti provengono dai dati mock locali e conservano il loro ordine
originale; l'elenco è paginato a 20 righe. Gli esiti disponibili sono **OK**, **Warning** e **Non Conforme**.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Pulisci Filtri"] --> B["Azzera filtri e ricerca"]
  B --> C["Torna alla prima pagina"]
  C --> D["Aggiorna URL ed elenco locale"]
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Pagina Documenti"
  participant S as "Store filtri"
  U->>P: Attiva Pulisci Filtri
  P->>S: Reset di tutti i filtri
  P->>P: Svuota ricerca e aggiorna URL
  P-->>U: Mostra elenco completo
```

### Componenti coinvolti

```mermaid
flowchart LR
  P["Documents.tsx"] --> S["store/filters.ts"]
  P --> D["mock/documents.ts"]
  P --> B["Pulsante nativo"]
```

## Come si usa

1. Aprire **Documenti** e applicare eventualmente ricerca, esito, tipo o periodo.
2. Selezionare **Pulisci Filtri** con il mouse oppure raggiungerlo con Tab e attivarlo con Invio o Spazio.
3. Consultare l'elenco completo a partire dalla prima pagina.

## Decisioni tecniche

- **Contesto:** la ricerca locale è ritardata di 300 ms. **Decisione:** il reset svuota sia lo store sia il testo
  del campo. **Alternativa:** attendere il debounce. **Conseguenza:** il testo scompare subito e il timer precedente
  viene annullato.
- **Contesto:** URL e store possono entrambi aggiornare i filtri. **Decisione:** distinguere gli aggiornamenti
  scritti dalla pagina da quelli letti dall'URL. **Alternativa:** sincronizzarli senza distinguere l'origine.
  **Conseguenza:** i parametri vecchi non riattivano i filtri dopo il reset.
- **Contesto:** il reset deve essere accessibile anche senza filtri. **Decisione:** usare un pulsante nativo
  sempre abilitato e con testo esplicito. **Alternativa:** nasconderlo o disabilitarlo. **Conseguenza:** è
  raggiungibile da tastiera e attivabile anche a filtri vuoti.

## Dati e interfacce

- `src/pages/Documents.tsx`: pulsanti, campo ricerca, sincronizzazione URL e paginazione.
- `src/store/filters.ts`: stato condiviso e azione `reset` per esito, tipo, periodo e ricerca.
- `src/mock/documents.ts`: elenco locale filtrato senza chiamate di rete.

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-13 | Pulsante visibile e abilitato con filtro attivo | `@accessibilita` | `tests/specs/BAN-43.spec.ts` |
| SC-14 | Reset contemporaneo e ripristino elenco | `@felice` | `tests/specs/BAN-43.spec.ts` |
| SC-15 | Reset a filtri vuoti senza chiamate | `@limite` | `tests/specs/BAN-43.spec.ts` |
| SC-16 | Ricerca di 1 e 255 caratteri | `@limite` | `tests/specs/BAN-43.spec.ts` |
| SC-17 | Ricerca vuota, spazi e caratteri speciali | `@negativo` | `tests/specs/BAN-43.spec.ts` |
| SC-18 | Combinazioni di esito, ricerca, tipo e periodo | `@combinazioni` | `tests/specs/BAN-43.spec.ts` |
| SC-19 | Pulsante nativo, abilitato e con etichetta | `@accessibilita` | `tests/specs/BAN-43.spec.ts` |
| SC-20 | Conservazione dell'ordine originale | `@regressione` | `tests/specs/BAN-43.spec.ts` |

I test renderizzano la pagina staticamente e verificano l'azione dello store; le interazioni, il debounce e la
sincronizzazione dell'URL sono verificati anche nel browser.
La copertura automatica di `Documents.tsx` è 54,36% delle righe e 37,83% dei rami; gli effetti React non sono
eseguiti dal rendering statico.

## Limiti, rischi e domande aperte

La story cita gli esiti «Approvato», «Rifiutato» e «Da verificare», ma l'app espone altri valori: non si assume
un'equivalenza di dominio. La pagina non offre ordinamento né un campo «Data Creazione»: SC-20 verifica
soltanto la conservazione dell'ordine originale, non l'ordinamento decrescente richiesto. Una futura integrazione
backend dovrà verificare nuovamente l'assenza di richieste superflue.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-11-30 | BAN-43 | Reset accessibile e sincronizzazione dei filtri. |
