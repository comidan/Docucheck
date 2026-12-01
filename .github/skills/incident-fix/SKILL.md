---
name: incident-fix
description: Corregge un incidente arrivato dalla produzione (Bug Jira con label "incidente") su Docucheck. Da usare quando il lavoro è un Bug e non una nuova story - prima lo scenario di regressione che riproduce il problema, poi la correzione, poi la nota di incidente in docs/incidents.
---

# Incident fix — Docucheck

Obiettivo: correggere il problema con la modifica minima e lasciare una traccia che resta nel contesto.
Dopo il merge Context Studio riacquisisce il repository: la nota di incidente e lo scenario di regressione
diventano conoscenza per tutti gli agenti successivi.

Il Bug Jira contiene il triage dell'agente: story colpita, scenari coinvolti, causa probabile e uno scenario
di regressione proposto. Usalo come punto di partenza, ma verifica tutto sul codice.

## Passi

1. **Riproduci.** Aggiungi lo scenario di regressione in `specs/<STORY>.feature` (la story colpita, non il Bug):
   tag `@regressione`, ID `SC-n` successivo all'ultimo del file. Aggiungi il test corrispondente in
   `tests/specs/<STORY>.spec.ts`. Esegui `npm run test`: il nuovo test deve **fallire** sul codice attuale.
   Se passa, lo scenario non riproduce il problema: rivedilo prima di andare avanti.
2. **Correggi.** La modifica minima che fa passare il nuovo test senza rompere gli altri.
3. **Aggiorna la documentazione della story.** In `docs/<STORY>.md` aggiungi il nuovo SC-n nella tabella
   "Test e tracciabilità" e, se il comportamento è cambiato, nella sezione "Comportamento".
4. **Scrivi la nota di incidente.** `docs/incidents/<BUG>.md` partendo da `docs/incidents/TEMPLATE.md`:
   tutte le sezioni, la riga `Story: <STORY>` e lo scenario `SC-n` nella sezione "Scenario di regressione".
5. **Verifica.** `npm run build`, `npm run test:coverage` e `npm run check:quality` devono passare.

## PR

- Titolo: `<BUG> – <titolo del Bug>` (la chiave del Bug, così Jira lo chiude al merge).
- Descrizione: link al Bug e alla story, causa in una frase, scenario di regressione, file cambiati.
- Non modificare test esistenti per far passare la correzione, salvo che siano sbagliati rispetto alla specifica:
  in quel caso spiegalo nella PR.
