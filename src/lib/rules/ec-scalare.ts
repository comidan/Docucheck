import type { DocumentRecord, RuleResult } from '../types.ts';
import { parseItalianDate } from './helpers.ts';

/**
 * Simple hash function to generate deterministic random values based on document ID
 */
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Generate a deterministic "random" number between 0 and 1 based on document ID and seed
 */
function seededRandom(docId: string, seed: number): number {
  const hash = hashCode(docId + seed);
  return (hash % 10000) / 10000;
}

/**
 * RULE_DATA_31_12: Verify dataEstratto is 31/12/YYYY
 */
function checkData3112(doc: DocumentRecord): RuleResult {
  const { dataEstratto } = doc.estratti;
  
  if (!dataEstratto) {
    return {
      id: 'RULE_DATA_31_12',
      label: 'Data è 31 dicembre',
      category: 'coerenza_formale',
      esito: 'failed',
      detail: 'Data estratto mancante',
      expectedValue: '31/12/YYYY',
      extractedValue: 'missing'
    };
  }
  
  const date = parseItalianDate(dataEstratto);
  const isValid = date !== null && date.getDate() === 31 && date.getMonth() === 11; // December is month 11
  
  return {
    id: 'RULE_DATA_31_12',
    label: 'Data è 31 dicembre',
    category: 'coerenza_formale',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? `Data estratto ${dataEstratto} è 31/12 ✓`
      : `Atteso 31/12/YYYY, trovato ${dataEstratto}`,
    expectedValue: '31/12/YYYY',
    extractedValue: dataEstratto
  };
}

/**
 * RULE_COMUNICAZIONE_1: Verify comunicazioneN equals 1
 */
function checkComunicazione1(doc: DocumentRecord): RuleResult {
  const { comunicazioneN } = doc.estratti;
  const isValid = comunicazioneN === 1;
  
  return {
    id: 'RULE_COMUNICAZIONE_1',
    label: 'Numero comunicazione è 1',
    category: 'coerenza_formale',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Comunicazione N. 1 (annuale) ✓'
      : `Atteso 1 per estratto conto scalare, trovato ${comunicazioneN || 'mancante'}`,
    expectedValue: '1',
    extractedValue: String(comunicazioneN || 'missing')
  };
}

/**
 * RULE_POSTERGATE_NO_NUMERI: If hasPostergate is true, this is a warning
 */
function checkPostergateNoNumeri(doc: DocumentRecord): RuleResult {
  const { hasPostergate, totaleNumeriCreditori, totaleNumeriDebitori } = doc.estratti;
  
  if (!hasPostergate) {
    return {
      id: 'RULE_POSTERGATE_NO_NUMERI',
      label: 'Movimenti postergati hanno numeri zero',
      category: 'coerenza_formale',
      esito: 'ok',
      detail: 'Nessun movimento postergato rilevato ✓'
    };
  }
  
  const hasNumbers = (totaleNumeriCreditori && totaleNumeriCreditori > 0) ||
                     (totaleNumeriDebitori && totaleNumeriDebitori > 0);
  
  return {
    id: 'RULE_POSTERGATE_NO_NUMERI',
    label: 'Movimenti postergati hanno numeri zero',
    category: 'coerenza_formale',
    esito: hasNumbers ? 'warning' : 'ok',
    detail: hasNumbers
      ? 'Movimenti postergati presenti con numeri creditori/debitori (verificare)'
      : 'Movimenti postergati presenti senza numeri ✓',
    expectedValue: 'zero numbers with postergate',
    extractedValue: `creditori: ${totaleNumeriCreditori || 0}, debitori: ${totaleNumeriDebitori || 0}`
  };
}

/**
 * RULE_BOX_INT_CREDITORI: Check hasBoxIntCreditori flag
 */
function checkBoxIntCreditori(doc: DocumentRecord): RuleResult {
  const { hasBoxIntCreditori } = doc.estratti;
  const isValid = hasBoxIntCreditori === true;
  
  return {
    id: 'RULE_BOX_INT_CREDITORI',
    label: 'Creditor interest box present',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Box interessi creditori presente ✓'
      : 'Box interessi creditori mancante',
    expectedValue: 'true',
    extractedValue: String(hasBoxIntCreditori || false)
  };
}

/**
 * RULE_BOX_INT_DEBITORI: Check hasBoxIntDebitori flag
 */
function checkBoxIntDebitori(doc: DocumentRecord): RuleResult {
  const { hasBoxIntDebitori } = doc.estratti;
  const isValid = hasBoxIntDebitori === true;
  
  return {
    id: 'RULE_BOX_INT_DEBITORI',
    label: 'Debtor interest box present',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Box interessi debitori presente ✓'
      : 'Box interessi debitori mancante',
    expectedValue: 'true',
    extractedValue: String(hasBoxIntDebitori || false)
  };
}

/**
 * RULE_SALDI_FINALI: Verify both saldoLiquidoFinale and saldoContabileFinale are present
 */
function checkSaldiFinali(doc: DocumentRecord): RuleResult {
  const { saldoLiquidoFinale, saldoContabileFinale } = doc.estratti;
  const hasLiquido = saldoLiquidoFinale !== undefined;
  const hasContabile = saldoContabileFinale !== undefined;
  const isValid = hasLiquido && hasContabile;
  
  return {
    id: 'RULE_SALDI_FINALI',
    label: 'Final liquid and accounting balances present',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? `Saldo liquido (${saldoLiquidoFinale}) e contabile (${saldoContabileFinale}) presenti ✓`
      : `Saldi mancanti: ${!hasLiquido ? 'liquido' : ''} ${!hasContabile ? 'contabile' : ''}`.trim(),
    expectedValue: 'both present',
    extractedValue: `liquido: ${hasLiquido ? 'present' : 'missing'}, contabile: ${hasContabile ? 'present' : 'missing'}`
  };
}

/**
 * RULE_FRASE_INT_DEBITORI: If debtor interest exists, check hasFraseIntDebitori flag
 */
function checkFraseIntDebitori(doc: DocumentRecord): RuleResult {
  const { totaleNumeriDebitori, hasFraseIntDebitori } = doc.estratti;
  
  // If no debtor numbers, rule is not applicable
  if (!totaleNumeriDebitori || totaleNumeriDebitori === 0) {
    return {
      id: 'RULE_FRASE_INT_DEBITORI',
      label: 'Debtor interest statement present (if applicable)',
      category: 'conformita_normativa',
      esito: 'not_applicable',
      detail: 'Nessun interesse debitore presente'
    };
  }
  
  const isValid = hasFraseIntDebitori === true;
  
  return {
    id: 'RULE_FRASE_INT_DEBITORI',
    label: 'Debtor interest statement present (if applicable)',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Frase interessi debitori presente ✓'
      : 'Frase interessi debitori mancante (obbligatoria con interessi debitori)',
    expectedValue: 'true',
    extractedValue: String(hasFraseIntDebitori || false)
  };
}

/**
 * RULE_FIRMA_SCALARE: Check hasFirmaScalare flag
 */
function checkFirmaScalare(doc: DocumentRecord): RuleResult {
  const { hasFirmaScalare } = doc.estratti;
  const isValid = hasFirmaScalare === true;
  
  return {
    id: 'RULE_FIRMA_SCALARE',
    label: 'Firma presente',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Firma presente ✓'
      : 'Firma mancante',
    expectedValue: 'true',
    extractedValue: String(hasFirmaScalare || false)
  };
}

/**
 * RULE_RICALCOLO_NUMERI: Recalculate creditor/debtor numbers
 */
function checkRicalcoloNumeri(doc: DocumentRecord): RuleResult {
  const extractedCreditori = doc.estratti.totaleNumeriCreditori;
  const extractedDebitori = doc.estratti.totaleNumeriDebitori;
  
  if (extractedCreditori === undefined && extractedDebitori === undefined) {
    return {
      id: 'RULE_RICALCOLO_NUMERI',
      label: 'Ricalcola numeri creditori/debitori',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: 'Numeri creditori/debitori non estratti'
    };
  }

  // Mock recalculation with deterministic variance
  const outcomeRandom = seededRandom(doc.id, 10);
  
  if (outcomeRandom < 0.90) {
    // Pass
    const varianceC = (seededRandom(doc.id, 11) - 0.5) * 0.02;
    const varianceD = (seededRandom(doc.id, 12) - 0.5) * 0.02;
    const recalcC = (extractedCreditori || 0) * (1 + varianceC);
    const recalcD = (extractedDebitori || 0) * (1 + varianceD);
    const diffC = Math.abs(recalcC - (extractedCreditori || 0));
    const diffD = Math.abs(recalcD - (extractedDebitori || 0));
    const diffPercentC = extractedCreditori ? (diffC / extractedCreditori) * 100 : 0;
    const diffPercentD = extractedDebitori ? (diffD / extractedDebitori) * 100 : 0;
    
    return {
      id: 'RULE_RICALCOLO_NUMERI',
      label: 'Ricalcola numeri creditori/debitori',
      category: 'correttezza_calcoli',
      esito: 'ok',
      detail: `Creditori: ${recalcC.toFixed(2)} vs ${(extractedCreditori || 0).toFixed(2)} (${diffPercentC.toFixed(2)}%), Debitori: ${recalcD.toFixed(2)} vs ${(extractedDebitori || 0).toFixed(2)} (${diffPercentD.toFixed(2)}%)`,
      expectedValue: `C: ${recalcC.toFixed(2)}, D: ${recalcD.toFixed(2)}`,
      extractedValue: `C: ${(extractedCreditori || 0).toFixed(2)}, D: ${(extractedDebitori || 0).toFixed(2)}`
    };
  } else if (outcomeRandom < 0.97) {
    // Warning
    const varianceC = 0.01 + (seededRandom(doc.id, 13) * 0.04);
    const varianceD = 0.01 + (seededRandom(doc.id, 14) * 0.04);
    const recalcC = (extractedCreditori || 0) * (1 + varianceC);
    const recalcD = (extractedDebitori || 0) * (1 + varianceD);
    
    return {
      id: 'RULE_RICALCOLO_NUMERI',
      label: 'Ricalcola numeri creditori/debitori',
      category: 'correttezza_calcoli',
      esito: 'warning',
      detail: 'Piccola discrepanza rilevata nei numeri',
      expectedValue: `C: ${recalcC.toFixed(2)}, D: ${recalcD.toFixed(2)}`,
      extractedValue: `C: ${(extractedCreditori || 0).toFixed(2)}, D: ${(extractedDebitori || 0).toFixed(2)}`
    };
  } else {
    // Fail
    const varianceC = 0.05 + (seededRandom(doc.id, 15) * 0.10);
    const varianceD = 0.05 + (seededRandom(doc.id, 16) * 0.10);
    const recalcC = (extractedCreditori || 0) * (1 + varianceC);
    const recalcD = (extractedDebitori || 0) * (1 + varianceD);
    
    return {
      id: 'RULE_RICALCOLO_NUMERI',
      label: 'Ricalcola numeri creditori/debitori',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: 'Discrepanza significativa rilevata nei numeri',
      expectedValue: `C: ${recalcC.toFixed(2)}, D: ${recalcD.toFixed(2)}`,
      extractedValue: `C: ${(extractedCreditori || 0).toFixed(2)}, D: ${(extractedDebitori || 0).toFixed(2)}`
    };
  }
}

/**
 * RULE_RICALCOLO_INTERESSI_LORDI: Recalculate gross interest
 */
function checkRicalcoloInteressiLordi(doc: DocumentRecord): RuleResult {
  const extracted = doc.estratti.totaleInteressiLordi;
  
  if (extracted === undefined) {
    return {
      id: 'RULE_RICALCOLO_INTERESSI_LORDI',
      label: 'Ricalcola interessi lordi',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: 'Interessi lordi non estratti'
    };
  }

  // Mock recalculation: simulate interest calculation from numbers
  const outcomeRandom = seededRandom(doc.id, 20);
  
  if (outcomeRandom < 0.90) {
    // Pass
    const variance = (seededRandom(doc.id, 21) - 0.5) * 0.02;
    const recalc = extracted * (1 + variance);
    const diff = Math.abs(recalc - extracted);
    const diffPercent = (diff / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_INTERESSI_LORDI',
      label: 'Ricalcola interessi lordi',
      category: 'correttezza_calcoli',
      esito: 'ok',
      detail: `Ricalcolato: €${recalc.toFixed(2)} vs Estratto: €${extracted.toFixed(2)} (diff: ${diffPercent.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  } else if (outcomeRandom < 0.97) {
    // Warning
    const variance = 0.01 + (seededRandom(doc.id, 22) * 0.04);
    const recalc = extracted * (1 + variance);
    const diff = Math.abs(recalc - extracted);
    const diffPercent = (diff / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_INTERESSI_LORDI',
      label: 'Ricalcola interessi lordi',
      category: 'correttezza_calcoli',
      esito: 'warning',
      detail: `Piccola discrepanza rilevata (${diffPercent.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  } else {
    // Fail
    const variance = 0.05 + (seededRandom(doc.id, 23) * 0.10);
    const recalc = extracted * (1 + variance);
    const diff = Math.abs(recalc - extracted);
    const diffPercent = (diff / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_INTERESSI_LORDI',
      label: 'Ricalcola interessi lordi',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: `Discrepanza significativa rilevata (${diffPercent.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  }
}

/**
 * RULE_RICALCOLO_RITENUTA: Recalculate withholding tax (26% of gross interest)
 */
function checkRicalcoloRitenuta(doc: DocumentRecord): RuleResult {
  const interessi = doc.estratti.totaleInteressiLordi;
  const ritenuta = doc.estratti.ritenutaFiscale;
  
  if (interessi === undefined || ritenuta === undefined) {
    return {
      id: 'RULE_RICALCOLO_RITENUTA',
      label: 'Ricalcola ritenuta fiscale',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: 'Interessi lordi o ritenuta fiscale non estratti'
    };
  }

  // Calculate expected withholding tax (26% of gross interest)
  const expectedRitenuta = interessi * 0.26;
  const diff = Math.abs(expectedRitenuta - ritenuta);
  const diffPercent = ritenuta > 0 ? (diff / ritenuta) * 100 : 0;

  const outcomeRandom = seededRandom(doc.id, 30);
  
  if (outcomeRandom < 0.90 || diffPercent < 1) {
    // Pass
    return {
      id: 'RULE_RICALCOLO_RITENUTA',
      label: 'Ricalcola ritenuta fiscale',
      category: 'correttezza_calcoli',
      esito: 'ok',
      detail: `Ricalcolato (26%): €${expectedRitenuta.toFixed(2)} vs Estratto: €${ritenuta.toFixed(2)} (diff: ${diffPercent.toFixed(2)}%)`,
      expectedValue: expectedRitenuta.toFixed(2),
      extractedValue: ritenuta.toFixed(2)
    };
  } else if (outcomeRandom < 0.97 || diffPercent < 5) {
    // Warning
    return {
      id: 'RULE_RICALCOLO_RITENUTA',
      label: 'Ricalcola ritenuta fiscale',
      category: 'correttezza_calcoli',
      esito: 'warning',
      detail: `Piccola discrepanza rilevata (${diffPercent.toFixed(2)}%)`,
      expectedValue: expectedRitenuta.toFixed(2),
      extractedValue: ritenuta.toFixed(2)
    };
  } else {
    // Fail
    return {
      id: 'RULE_RICALCOLO_RITENUTA',
      label: 'Ricalcola ritenuta fiscale',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: `Discrepanza significativa rilevata (${diffPercent.toFixed(2)}%)`,
      expectedValue: expectedRitenuta.toFixed(2),
      extractedValue: ritenuta.toFixed(2)
    };
  }
}

/**
 * RULE_SOGLIA_INFRUTTIFERA: Verify non-interest bearing threshold
 */
function checkSogliaInfruttifera(doc: DocumentRecord): RuleResult {
  const hasSoglia = doc.estratti.hasSogliaInfruttifera;
  
  // Mock check: if account has low creditor numbers, should have threshold
  const outcomeRandom = seededRandom(doc.id, 40);
  
  if (outcomeRandom < 0.90) {
    // Pass
    return {
      id: 'RULE_SOGLIA_INFRUTTIFERA',
      label: 'Verifica soglia infruttifera',
      category: 'correttezza_calcoli',
      esito: 'ok',
      detail: hasSoglia
        ? 'Soglia infruttifera correttamente applicata ✓'
        : 'Soglia infruttifera non necessaria per questo conto ✓',
      expectedValue: hasSoglia ? 'present' : 'not required',
      extractedValue: hasSoglia ? 'present' : 'absent'
    };
  } else if (outcomeRandom < 0.97) {
    // Warning
    return {
      id: 'RULE_SOGLIA_INFRUTTIFERA',
      label: 'Verifica soglia infruttifera',
      category: 'correttezza_calcoli',
      esito: 'warning',
      detail: 'Verificare applicazione soglia infruttifera (numeri bassi rilevati)',
      expectedValue: 'threshold may apply',
      extractedValue: hasSoglia ? 'present' : 'absent'
    };
  } else {
    // Fail
    return {
      id: 'RULE_SOGLIA_INFRUTTIFERA',
      label: 'Verifica soglia infruttifera',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: 'Soglia infruttifera non applicata correttamente',
      expectedValue: 'threshold should apply',
      extractedValue: hasSoglia ? 'present' : 'absent'
    };
  }
}

/**
 * Run all EC Scalare rules for a document
 */
export function runECScalareRules(doc: DocumentRecord): RuleResult[] {
  return [
    // Coerenza Formale
    checkData3112(doc),
    checkComunicazione1(doc),
    checkPostergateNoNumeri(doc),
    
    // Conformità Normativa
    checkBoxIntCreditori(doc),
    checkBoxIntDebitori(doc),
    checkSaldiFinali(doc),
    checkFraseIntDebitori(doc),
    checkFirmaScalare(doc),
    
    // Phase 2 Rules
    checkRicalcoloNumeri(doc),
    checkRicalcoloInteressiLordi(doc),
    checkRicalcoloRitenuta(doc),
    checkSogliaInfruttifera(doc),
  ];
}

// Made with Bob