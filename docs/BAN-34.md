# BAN-34 – Evidenziazione dei documenti con confidenza bassa

> **Jira:** BAN-34 · **PR:** #4 · **Specifica:** `specs/BAN-34.feature` · **Test:** `tests/specs/BAN-34.spec.ts`

## Sommario

Nell'elenco **Documenti** un'icona arancione con il messaggio "Confidenza di estrazione bassa (< 80%)" segnala i
documenti la cui estrazione automatica è poco affidabile. L'operatore li riconosce senza aprire il dettaglio e li
verifica per primi.

## Contesto e obiettivo

Docucheck legge gli estratti conto con un motore di estrazione (Docuflow) che restituisce, per ogni documento, una
**confidenza**: quanto il motore è sicuro dei dati letti, da 0 a 1. Se la confidenza è bassa, i controlli automatici
possono basarsi su dati sbagliati, quindi il documento va guardato da una persona.

Prima di BAN-34 l'informazione era solo nella barra colorata della colonna Confidenza: difficile da leggere in un
elenco lungo e non accessibile a chi non distingue i colori. Obiettivo: rendere esplicito, nell'elenco, quali
documenti sono sotto la soglia di affidabilità concordata.

**Regola di business (fonte: story BAN-34):** un documento ha confidenza bassa quando è **strettamente inferiore
all'80%**.

## Comportamento

| Caso | Confidenza (`docuflowConfidence`) | Risultato nell'elenco |
| --- | --- | --- |
| Sotto soglia | `0` – `0.7999` | Icona arancione e testo "Confidenza di estrazione bassa (< 80%)" |
| Esattamente sulla soglia | `0.8` | Nessun alert |
| Sopra soglia | `0.8001` – `1` | Nessun alert |
| Valore non numerico | `NaN` | Nessun alert (vedi *Limiti, rischi e domande aperte*) |

L'alert si aggiunge sotto la barra di confidenza esistente, che mantiene i suoi colori: rossa sotto il 70%, ambra
tra 70% e 90%, verde dal 90%. Quindi un documento all'85% ha la barra ambra ma nessun alert.

## Diagrammi

### Flusso della logica

```mermaid
flowchart TD
  A["Documento nell'elenco"] --> B["Legge docuflowConfidence"]
  B --> C{"Valore minore di 0.8?"}
  C -- "sì" --> D["Mostra icona arancione e testo esplicito"]
  C -- "no, oppure valore non numerico" --> E["Nessun alert"]
  D --> F["Barra di confidenza invariata"]
  E --> F
```

### Interazione

```mermaid
sequenceDiagram
  participant U as "Operatore"
  participant P as "Pagina Documenti"
  participant S as "Dati documenti e filtri"
  participant B as "ConfidenceBar"
  participant L as "LowConfidenceAlert"
  U->>P: apre Documenti
  P->>S: legge i documenti e applica i filtri
  S-->>P: elenco con docuflowConfidence
  loop per ogni riga
    P->>B: confidence
    B-->>P: barra colorata
    P->>L: confidence
    L-->>P: alert oppure niente
  end
  P-->>U: elenco con i documenti a rischio evidenziati
```

### Componenti coinvolti

```mermaid
flowchart LR
  docs["pages/Documents.tsx (modificato)"] --> bar["components/ConfidenceBar.tsx"]
  docs --> alert["components/LowConfidenceAlert.tsx (nuovo)"]
  alert --> icon["lucide-react AlertTriangle"]
  docs --> types["lib/types.ts: docuflowConfidence"]
  spec["specs/BAN-34.feature"] --> test["tests/specs/BAN-34.spec.ts"]
  test --> alert
```

## Come si usa

1. Aprire **Documenti** dal menu laterale.
2. Nella colonna **Confidenza**, i documenti sotto l'80% mostrano l'icona arancione e il messaggio.
3. Aprire quei documenti per primi e verificare i dati estratti nel dettaglio.

## Decisioni tecniche

- **Soglia come frazione, confronto stretto.** *Contesto:* `docuflowConfidence` è un numero tra 0 e 1.
  *Decisione:* costante `0.8` e confronto `<`. *Alternative scartate:* confronto `<=`, che segnalerebbe anche
  l'80% esatto, contro la story. *Conseguenze:* 0.8 non genera alert ed è coperto da un test dedicato.
- **Componente separato.** *Contesto:* la barra è usata anche nella Dashboard. *Decisione:* nuovo
  componente `LowConfidenceAlert` accanto alla barra, senza toccare `ConfidenceBar`. *Alternative scartate:*
  aggiungere il testo dentro la barra, che avrebbe cambiato anche le altre pagine. *Conseguenze:* riusabile e
  testabile da solo.
- **Accessibilità.** Il messaggio è testo esplicito con `role="status"`; l'icona è `aria-hidden`. L'informazione
  non dipende solo dal colore.
- **Valori non numerici.** Il controllo è scritto come `!(confidence < 0.8)`, quindi `NaN` non mostra l'alert.

## Dati e interfacce

| Elemento | File | Note |
| --- | --- | --- |
| `docuflowConfidence: number` | `src/lib/types.ts` | Confidenza 0–1, non modificata |
| `LowConfidenceAlert({ confidence })` | `src/components/LowConfidenceAlert.tsx` | Nuovo; restituisce `null` sopra soglia |
| Colonna Confidenza | `src/pages/Documents.tsx` | Aggiunto l'alert sotto la barra |

## Test e tracciabilità

| Scenario | Criterio coperto | Tipo | Test |
| --- | --- | --- | --- |
| SC-1 | Solo i documenti sotto l'80% mostrano alert e motivo | `@felice` | `tests/specs/BAN-34.spec.ts` |
| SC-2 | Soglia su 0, 0.5, 0.7999, 0.8, 0.8001, 1 | `@limite` | `tests/specs/BAN-34.spec.ts` |
| SC-3 | Confidenza non disponibile: nessun alert | `@negativo` | `tests/specs/BAN-34.spec.ts` |
| SC-4 | Testo esplicito, ruolo `status`, icona nascosta agli screen reader | `@accessibilita` | `tests/specs/BAN-34.spec.ts` |

Copertura di `src/components/LowConfidenceAlert.tsx` (da `npm run test:coverage`): righe 100%, rami 100%.

## Limiti, rischi e domande aperte

- **Confidenza mancante:** oggi un valore non numerico non mostra l'alert. Da confermare con il business se un dato
  mancante debba essere trattato come confidenza bassa.
- **Soglia fissa nel codice:** se la banca vuole cambiarla, conviene spostarla nelle **Impostazioni** (nuova story).
- **Due soglie diverse:** la barra cambia colore al 70% e al 90%, l'alert all'80%. Coerente con la story, ma va
  spiegato agli operatori.

## Storico modifiche

| Data | Story | Modifica |
| --- | --- | --- |
| 2026-11-29 | BAN-34 | Prima versione, scritta da GitHub Copilot |
| 2026-11-29 | BAN-34 | Documentazione e test portati al nuovo standard (skill docs-writer e test-engineer) |
