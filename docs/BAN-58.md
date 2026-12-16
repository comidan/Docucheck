# BAN-58 – Evidenziazione dei documenti in attesa da oltre 2 giorni lavorativi

> **Jira:** [BAN-58](https://github.com/comidan/Docucheck/issues/36) · **Specifica:** `specs/BAN-58.feature` · **Test:** `tests/specs/BAN-58.spec.ts`

## Sommario

Nella lista Documenti, i record con esito **Da verificare** in attesa da più di 2 giorni lavorativi mostrano un alert ambra accessibile e il contatore dei giorni.
Il dato di permanenza è esplicito: la pagina non lo ricava dalla data di elaborazione né dall'orologio di sistema.

## Contesto e obiettivo

Gli operatori di Back Office devono individuare rapidamente i documenti ancora da verificare che superano la soglia di attesa concordata. Il motore rappresenta lo stato **Da verificare** con l'esito interno `warning`.

**Regola di business (fonte: story Jira BAN-58):** l'alert e il contatore sono mostrati solo per un documento in stato `warning` con una durata valida strettamente superiore a 2 giorni lavorativi.

## Comportamento

| Caso | Stato | `giorniInAttesa` | Risultato nella lista |
| --- | --- | --- | --- |
| Sotto soglia o sulla soglia | Da verificare | `0` – `2` | Nessun alert o contatore; stile standard |
| Oltre soglia | Da verificare | Valore numerico finito `> 2` | Evidenziazione ambra e contatore, per esempio `3 giorni` |
| Valore frazionario valido | Da verificare | `2.1` | Alert e contatore `2.1 giorni` |
| Dato mancante, non numerico, non finito o negativo | Da verificare | Non valido | Nessun alert o contatore |
| Altro stato | Approvato o Rifiutato | Qualsiasi valore | Nessun alert o contatore |

Il valore è fornito dal campo opzionale `giorniInAttesa` e deve già rappresentare giorni lavorativi. La pagina non calcola il tempo trascorso. L'alert comprende il testo **In attesa da oltre 2 giorni**, un'icona non ridondante per gli screen reader e il contatore; ha inoltre un bordo e uno sfondo ambra, quindi l'informazione non dipende dal colore del testo.

**Nota sui criteri:** gli esempi originali di SC-6 chiedono `0 giorni`, mentre SC-10 e la regola generale richiedono che sotto la soglia non compaiano né alert né contatore. Per coerenza con la soglia stretta e con SC-10, BAN-58 tratta anche `0` come assente. Se il contatore deve invece essere sempre visibile per valori validi, anche sotto soglia, il criterio va chiarito prima di cambiare il comportamento.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Documento nella lista"] --> B{"Esito Da verificare?"}
  B -- "no" --> E["Nessun alert"]
  B -- "sì" --> C{"giorniInAttesa numerico, finito e non negativo?"}
  C -- "no" --> E
  C -- "sì" --> D{"Giorni lavorativi > 2?"}
  D -- "no" --> E
  D -- "sì" --> F["Mostra alert accessibile e contatore"]
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Pagina Documenti"
  participant M as "Dati documento"
  participant A as "PendingDaysAlert"
  U->>P: apre la lista documenti
  P->>M: legge esito e giorniInAttesa
  M-->>P: warning e durata lavorativa
  P->>A: passa stato e durata
  A-->>P: alert oltre soglia oppure nessun elemento
  P-->>U: mostra la lista con i ritardi evidenziati
```

### Componenti coinvolti

```mermaid
flowchart LR
  seed["mock/seed.ts"] --> types["lib/types.ts"]
  types --> page["pages/Documents.tsx"]
  page --> alert["components/PendingDaysAlert.tsx"]
  feature["specs/BAN-58.feature"] --> test["tests/specs/BAN-58.spec.ts"]
  test --> alert
```

## Come si usa

1. Aprire **Documenti** dal menu.
2. Individuare nella colonna **Esito** l'alert ambra **In attesa da oltre 2 giorni** con il numero di giorni.
3. I documenti con un altro esito, un dato non valido oppure un'attesa fino a 2 giorni mantengono lo stile standard.

## Decisioni tecniche

- **Durata fornita esplicitamente.** *Contesto:* `dataElaborazione` indica quando il documento è stato elaborato, non da quando è in attesa di verifica. *Decisione:* usare `giorniInAttesa` opzionale nel record. *Alternativa scartata:* calcolare i giorni dalla data di elaborazione o dalla data corrente, perché non rappresenterebbe il tempo nello stato `Da verificare` e introdurrebbe una dipendenza dall'orologio. *Conseguenza:* il produttore dei dati deve valorizzare la durata in giorni lavorativi.
- **Un solo componente per validazione e presentazione.** *Contesto:* stato, soglia e controllo dei dati non validi devono restare coerenti. *Decisione:* `PendingDaysAlert` mostra l'alert solo quando stato e durata soddisfano la regola. *Alternativa scartata:* duplicare il confronto nella pagina. *Conseguenza:* il test del componente copre in un unico punto visibilità, soglia e attributi accessibili.
- **Confronto stretto.** *Contesto:* la soglia richiesta è strettamente superiore a 2 giorni. *Decisione:* i valori `2` o inferiori non producono alert; i valori non finiti, negativi e non numerici sono scartati. *Conseguenza:* la soglia è verificabile senza date di sistema.
- **Accessibilità oltre il colore.** *Contesto:* l'indicatore deve essere comprensibile anche con tecnologie assistive. *Decisione:* testo esplicito, `role="status"`, `aria-label` e icona decorativa nascosta allo screen reader. *Conseguenza:* il messaggio resta distinguibile senza affidarsi alla sola tinta ambra.

## Dati e interfacce

| Elemento | File | Note |
| --- | --- | --- |
| `DocumentRecord.giorniInAttesa?: number` | `src/lib/types.ts` | Durata in giorni lavorativi fornita dal dato sorgente |
| `SeedTemplate.giorniInAttesa?: number` | `src/mock/seed.ts` | Record `DOC-2025-000204` dimostrativo con 3 giorni |
| `PendingDaysAlert({ status, waitingDays })` | `src/components/PendingDaysAlert.tsx` | Valida stato, tipo e soglia; rende alert e contatore |
| Colonna Esito | `src/pages/Documents.tsx` | Passa esito e durata al componente; filtri e link non cambiano |

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-1 | Documento in verifica da 3 giorni: alert e contatore | `@felice` | `tests/specs/BAN-58.spec.ts` |
| SC-2 | Contatore per 2.1, 3 e 99 giorni | `@limite` | `tests/specs/BAN-58.spec.ts` |
| SC-3 | Nessun alert per valore vuoto, non numerico o negativo | `@negativo` | `tests/specs/BAN-58.spec.ts` |
| SC-4 | Evidenziazione distinguibile e valore `3 giorni` | `@accessibilita` | `tests/specs/BAN-58.spec.ts` |
| SC-5 | Soglia: 1 e 2 assenti, 3 presente | `@limite` | `tests/specs/BAN-58.spec.ts` |
| SC-6 | Valore zero escluso; 2.1 e 99 mostrati | `@limite` | `tests/specs/BAN-58.spec.ts` |
| SC-7 | Dati vuoti, non numerici, negativi, non finiti o mancanti esclusi | `@negativo` | `tests/specs/BAN-58.spec.ts` |
| SC-8 | Il contatore dipende anche dallo stato del documento | `@combinazioni` | `tests/specs/BAN-58.spec.ts` |
| SC-9 | Testo esplicito, ruolo `status` e `aria-label` | `@accessibilita` | `tests/specs/BAN-58.spec.ts` |
| SC-10 | Nessuna variazione sotto la soglia | `@regressione` | `tests/specs/BAN-58.spec.ts` |

Copertura di `src/components/PendingDaysAlert.tsx` (da `npm run test:coverage -- tests/specs/BAN-58.spec.ts`): righe 100%, rami 100%.

## Limiti, rischi e domande aperte

- La story fornisce il numero di giorni lavorativi ma non specifica il calcolo né la sorgente. Questa implementazione si aspetta il valore nel record; l'integrazione con un servizio che lo valorizzi non fa parte delle modifiche.
- La richiesta originale contiene il conflitto documentato sopra per il contatore a zero giorni. È stata scelta l'assenza del contatore sotto soglia, in linea con SC-10 e con la regola principale.
- Il record demo usa un valore statico di 3 giorni per mostrare l'indicatore; non rappresenta una misura aggiornata in tempo reale.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-12-16 | BAN-58 | Aggiunti alert accessibile, soglia e test di tracciabilità |
