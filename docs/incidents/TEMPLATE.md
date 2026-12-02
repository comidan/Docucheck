# <CHIAVE> – <titolo dell'incidente>

Story: <CHIAVE STORY>
Segnale: <link al run di prod-signal o al monitoraggio>

## Cosa è successo

Cosa ha visto l'utente o il monitoraggio, quando e in quale versione.

## Impatto

Chi è stato colpito, gravità (alta / media / bassa), per quanto tempo.

## Causa

La causa tecnica, in due o tre frasi. Indica file e funzione.

## Scenario di regressione

Lo scenario aggiunto in `specs/<CHIAVE STORY>.feature`, con tag `@regressione`: fallisce sul codice di prima e passa dopo la correzione.

| Scenario | Cosa verifica |
| --- | --- |
| SC-n | ... |

## Correzione

Cosa è stato cambiato e perché è la correzione minima.

## Cosa impariamo

La regola da ricordare per il futuro. Se è una regola generale, va anche in `.github/copilot-instructions.md`
o in una skill, con una PR approvata da una persona.
