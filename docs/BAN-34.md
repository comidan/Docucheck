# BAN-34 – Evidenziazione dei documenti con confidenza bassa

## Cosa fa

Nell'elenco documenti, una confidenza di estrazione inferiore all'80% mostra un'icona di alert arancione e il messaggio “Confidenza di estrazione bassa (< 80%)” nella colonna Confidenza. Una confidenza esattamente pari all'80% non genera l'avviso.

## Come si usa

Aprire **Documenti**: i documenti che richiedono attenzione sono identificabili direttamente nella colonna Confidenza, senza aprirne il dettaglio.

## Decisioni tecniche

- `docuflowConfidence` è una frazione tra 0 e 1, quindi la soglia è `0.8` e il confronto è strettamente `<`.
- L'avviso è un componente riutilizzabile accanto alla barra di confidenza e non modifica il valore o la colorazione della barra esistente.
- Icona e testo rendono l'indicazione visibile senza dipendere dal colore soltanto; l'icona è decorativa e il messaggio è esposto come stato.

## Test che la coprono

`tests/specs/BAN-34.spec.ts` collega lo scenario `SC-1` di `specs/BAN-34.feature` e verifica:

- **TC-1**: 75% mostra icona arancione e testo esplicito.
- **TC-2**: 80% non mostra l'avviso.
- **TC-3**: 79.9% mostra icona arancione e testo esplicito.
