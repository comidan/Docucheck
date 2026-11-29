---
name: docs-writer
description: Scrive la documentazione tecnica e funzionale di una story Jira di Docucheck in docs/<CHIAVE>.md, con diagrammi Mermaid e tracciabilità verso specifiche e test. Da usare ogni volta che una story aggiunge o cambia comportamento.
---

# Docs writer — Docucheck

Obiettivo: chi apre `docs/<CHIAVE>.md` capisce in cinque minuti cosa fa la funzionalità, perché è fatta così,
come si usa, dove sta nel codice e quali test la proteggono, senza leggere il codice.

## Come procedere

1. Copia `docs/TEMPLATE.md` in `docs/<CHIAVE>.md` e compila **tutte** le sezioni. Esempio completo: `docs/BAN-34.md`.
2. Prendi contesto, regole e criteri dalla story Jira; architettura e dipendenze da Context Studio (MCP) e dal codice.
3. Scrivi in italiano, frasi brevi, termini bancari spiegati la prima volta che compaiono.

## Diagrammi (Mermaid, resi da GitHub)

Almeno **due** blocchi ```` ```mermaid ````, scelti fra questi:

| Diagramma | Quando | Tipo Mermaid |
| --- | --- | --- |
| Flusso della logica | sempre: decisioni, soglie, rami | `flowchart TD` |
| Interazione | se c'è un utente o più componenti che si parlano | `sequenceDiagram` |
| Componenti coinvolti | sempre: file creati o modificati e da cosa dipendono | `flowchart LR` |
| Stati | se un oggetto cambia stato (esito, lavorazione) | `stateDiagram-v2` |
| Dati | se aggiungi o cambi tipi in `src/lib/types.ts` | `classDiagram` |

Regole perché i diagrammi si vedano su GitHub:

- Etichette con spazi, simboli o parentesi tra virgolette: `A["Confidenza < 80%?"]`.
- Niente HTML, niente emoji, niente stili o temi personalizzati.
- ID dei nodi semplici (`A`, `B1`, `alert`), senza trattini né punti.
- Nei `sequenceDiagram` i partecipanti si dichiarano con `participant X as "Nome"`.
- Massimo 15 nodi per diagramma: se serve di più, dividi in due diagrammi.

## Tracciabilità

La sezione *Test e tracciabilità* elenca **ogni** scenario `SC-n` di `specs/<CHIAVE>.feature` con il criterio
che copre, il tipo (`@felice`, `@limite`, ...) e il file di test. `npm run check:quality` verifica che ci siano tutti.

## Controllo finale

```bash
npm run check:quality
```

Fallisce se mancano sezioni obbligatorie, diagrammi Mermaid o scenari nella tabella di tracciabilità.
