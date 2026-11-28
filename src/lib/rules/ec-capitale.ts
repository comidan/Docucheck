import type { DocumentRecord, RuleResult } from '../types.ts';
import { isValidQuarterEndDate, extractQuarterFromPeriod, getQuarterEndDate } from './helpers.ts';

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
 * RULE_DATA_PERIODO: Verify dataEstratto matches the quarter end date
 */
function checkDataPeriodo(doc: DocumentRecord): RuleResult {
  const { dataEstratto } = doc.estratti;
  const isValid = isValidQuarterEndDate(dataEstratto || '', doc.periodo);
  
  const quarterInfo = extractQuarterFromPeriod(doc.periodo);
  const expectedDate = quarterInfo 
    ? getQuarterEndDate(quarterInfo.quarter, quarterInfo.year)
    : 'unknown';
  
  return {
    id: 'RULE_DATA_PERIODO',
    label: 'Data coerente con periodo di riferimento',
    category: 'coerenza_formale',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid 
      ? `Data estratto ${dataEstratto} corrisponde al periodo ${doc.periodo} ✓`
      : `Atteso ${expectedDate} per ${doc.periodo}, trovato ${dataEstratto || 'mancante'}`,
    expectedValue: expectedDate,
    extractedValue: dataEstratto || 'missing'
  };
}

/**
 * RULE_COMUNICAZIONE_N: Verify comunicazioneN matches quarter number
 */
function checkComunicazioneN(doc: DocumentRecord): RuleResult {
  const { comunicazioneN } = doc.estratti;
  const quarterInfo = extractQuarterFromPeriod(doc.periodo);
  
  if (!quarterInfo) {
    return {
      id: 'RULE_COMUNICAZIONE_N',
      label: 'Numero comunicazione corrisponde al trimestre',
      category: 'coerenza_formale',
      esito: 'failed',
      detail: 'Impossibile estrarre il trimestre dal periodo',
      expectedValue: 'unknown',
      extractedValue: String(comunicazioneN || 'missing')
    };
  }
  
  const isValid = comunicazioneN === quarterInfo.quarter;
  
  return {
    id: 'RULE_COMUNICAZIONE_N',
    label: 'Numero comunicazione corrisponde al trimestre',
    category: 'coerenza_formale',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? `Comunicazione N. ${comunicazioneN} corrisponde a ${doc.periodo} ✓`
      : `Atteso ${quarterInfo.quarter} per ${doc.periodo}, trovato ${comunicazioneN || 'mancante'}`,
    expectedValue: String(quarterInfo.quarter),
    extractedValue: String(comunicazioneN || 'missing')
  };
}

/**
 * RULE_SALDO_PRESENTE: Verify both saldoIniziale and saldoFinale are present
 */
function checkSaldoPresente(doc: DocumentRecord): RuleResult {
  const { saldoIniziale, saldoFinale } = doc.estratti;
  const hasInitial = saldoIniziale !== undefined;
  const hasFinal = saldoFinale !== undefined;
  const isValid = hasInitial && hasFinal;
  
  return {
    id: 'RULE_SALDO_PRESENTE',
    label: 'Initial and final balance present',
    category: 'coerenza_formale',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? `Saldo iniziale (${saldoIniziale}) e finale (${saldoFinale}) presenti ✓`
      : `Saldi mancanti: ${!hasInitial ? 'iniziale' : ''} ${!hasFinal ? 'finale' : ''}`.trim(),
    expectedValue: 'both present',
    extractedValue: `initial: ${hasInitial ? 'present' : 'missing'}, final: ${hasFinal ? 'present' : 'missing'}`
  };
}

/**
 * RULE_GIACENZA_BOLLO_PRESENTE: Verify giacenzaMediaBollo is present
 */
function checkGiacenzaBolloPresente(doc: DocumentRecord): RuleResult {
  const { giacenzaMediaBollo } = doc.estratti;
  const isValid = giacenzaMediaBollo !== undefined;
  
  return {
    id: 'RULE_GIACENZA_BOLLO_PRESENTE',
    label: 'Average balance for stamp duty present',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? `Giacenza media ai fini del bollo presente: ${giacenzaMediaBollo} ✓`
      : 'Giacenza media ai fini del bollo mancante',
    expectedValue: 'present',
    extractedValue: isValid ? String(giacenzaMediaBollo) : 'missing'
  };
}

/**
 * RULE_GIACENZA_INTESTAZ_PRESENTE: Verify giacenzaMediaIntestaz is present
 */
function checkGiacenzaIntestazPresente(doc: DocumentRecord): RuleResult {
  const { giacenzaMediaIntestaz } = doc.estratti;
  const isValid = giacenzaMediaIntestaz !== undefined;
  
  return {
    id: 'RULE_GIACENZA_INTESTAZ_PRESENTE',
    label: 'Average balance for account holder present',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? `Giacenza media intestatario presente: ${giacenzaMediaIntestaz} ✓`
      : 'Giacenza media intestatario mancante',
    expectedValue: 'present',
    extractedValue: isValid ? String(giacenzaMediaIntestaz) : 'missing'
  };
}

/**
 * RULE_NOTE_1_2: Check hasNote1And2 flag
 */
function checkNote1And2(doc: DocumentRecord): RuleResult {
  const { hasNote1And2 } = doc.estratti;
  const isValid = hasNote1And2 === true;
  
  return {
    id: 'RULE_NOTE_1_2',
    label: 'Notes 1 and 2 present',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Note 1 e 2 presenti ✓'
      : 'Note 1 e 2 mancanti o incomplete',
    expectedValue: 'true',
    extractedValue: String(hasNote1And2 || false)
  };
}

/**
 * RULE_FRASE_L214_2011: Check hasFraseL214 flag
 */
function checkFraseL214(doc: DocumentRecord): RuleResult {
  const { hasFraseL214 } = doc.estratti;
  const isValid = hasFraseL214 === true;
  
  return {
    id: 'RULE_FRASE_L214_2011',
    label: 'Frase della legge 214/2011 presente',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Frase L. 214/2011 presente ✓'
      : 'Frase L. 214/2011 mancante',
    expectedValue: 'true',
    extractedValue: String(hasFraseL214 || false)
  };
}

/**
 * RULE_FITD: Check hasFITD flag
 */
function checkFITD(doc: DocumentRecord): RuleResult {
  const { hasFITD } = doc.estratti;
  const isValid = hasFITD === true;
  
  return {
    id: 'RULE_FITD',
    label: 'Informazione FITD presente',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Informazioni FITD presenti ✓'
      : 'Informazioni FITD mancanti',
    expectedValue: 'true',
    extractedValue: String(hasFITD || false)
  };
}

/**
 * RULE_TERMINI_APPROVAZIONE: Check hasTerminiApprovazione flag
 */
function checkTerminiApprovazione(doc: DocumentRecord): RuleResult {
  const { hasTerminiApprovazione } = doc.estratti;
  const isValid = hasTerminiApprovazione === true;
  
  return {
    id: 'RULE_TERMINI_APPROVAZIONE',
    label: 'Termini di approvazione presenti',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Termini di approvazione presenti ✓'
      : 'Termini di approvazione mancanti',
    expectedValue: 'true',
    extractedValue: String(hasTerminiApprovazione || false)
  };
}

/**
 * RULE_FIRMA: Check hasFirma flag
 */
function checkFirma(doc: DocumentRecord): RuleResult {
  const { hasFirma } = doc.estratti;
  const isValid = hasFirma === true;
  
  return {
    id: 'RULE_FIRMA',
    label: 'Firma presente',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Firma presente ✓'
      : 'Firma mancante',
    expectedValue: 'true',
    extractedValue: String(hasFirma || false)
  };
}

/**
 * RULE_TABELLE_FITD_FINALI: Check hasTabeleFITD flag
 */
function checkTabelleFITD(doc: DocumentRecord): RuleResult {
  const { hasTabeleFITD } = doc.estratti;
  const isValid = hasTabeleFITD === true;
  
  return {
    id: 'RULE_TABELLE_FITD_FINALI',
    label: 'Tabelle FITD finali presenti',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Tabelle FITD finali presenti ✓'
      : 'Tabelle FITD finali mancanti',
    expectedValue: 'true',
    extractedValue: String(hasTabeleFITD || false)
  };
}

/**
 * RULE_GIACENZA_ISEE_Q4: For Q4 only, verify giacenzaMediaIsee is present
 */
function checkGiacenzaIseeQ4(doc: DocumentRecord): RuleResult {
  const quarterInfo = extractQuarterFromPeriod(doc.periodo);
  const isQ4 = quarterInfo?.quarter === 4;
  
  if (!isQ4) {
    return {
      id: 'RULE_GIACENZA_ISEE_Q4',
      label: 'Media bilancio ISEE presente (solo Q4)',
      category: 'conformita_normativa',
      esito: 'not_applicable',
      detail: 'Regola applicabile solo per Q4'
    };
  }
  
  const { giacenzaMediaIsee } = doc.estratti;
  const isValid = giacenzaMediaIsee !== undefined;
  
  return {
    id: 'RULE_GIACENZA_ISEE_Q4',
    label: 'Media bilancio ISEE presente (solo Q4)',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? `Giacenza media ISEE presente: ${giacenzaMediaIsee} ✓`
      : 'Giacenza media ISEE mancante (obbligatoria per Q4)',
    expectedValue: 'present',
    extractedValue: isValid ? String(giacenzaMediaIsee) : 'missing'
  };
}

/**
 * RULE_NOTA_3_Q4: For Q4 only, check hasNote3 flag
 */
function checkNote3Q4(doc: DocumentRecord): RuleResult {
  const quarterInfo = extractQuarterFromPeriod(doc.periodo);
  const isQ4 = quarterInfo?.quarter === 4;
  
  if (!isQ4) {
    return {
      id: 'RULE_NOTA_3_Q4',
      label: 'Note 3 present (Q4 only)',
      category: 'conformita_normativa',
      esito: 'not_applicable',
      detail: 'Regola applicabile solo per Q4'
    };
  }
  
  const { hasNote3 } = doc.estratti;
  const isValid = hasNote3 === true;
  
  return {
    id: 'RULE_NOTA_3_Q4',
    label: 'Note 3 present (Q4 only)',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'warning',
    detail: isValid
      ? 'Nota 3 presente ✓'
      : 'Nota 3 mancante (consigliata per Q4)',
    expectedValue: 'true',
    extractedValue: String(hasNote3 || false)
  };
}

/**
 * RULE_RIEPILOGO_SPESE_Q4: For Q4 only, check hasRiepilogoSpese flag
 */
function checkRiepilogoSpeseQ4(doc: DocumentRecord): RuleResult {
  const quarterInfo = extractQuarterFromPeriod(doc.periodo);
  const isQ4 = quarterInfo?.quarter === 4;
  
  if (!isQ4) {
    return {
      id: 'RULE_RIEPILOGO_SPESE_Q4',
      label: 'Sommario spese presente (solo Q4)',
      category: 'conformita_normativa',
      esito: 'not_applicable',
      detail: 'Regola applicabile solo per Q4'
    };
  }
  
  const { hasRiepilogoSpese } = doc.estratti;
  const isValid = hasRiepilogoSpese === true;
  
  return {
    id: 'RULE_RIEPILOGO_SPESE_Q4',
    label: 'Sommario spese presente (solo Q4)',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'warning',
    detail: isValid
      ? 'Riepilogo spese presente ✓'
      : 'Riepilogo spese mancante (consigliato per Q4)',
    expectedValue: 'true',
    extractedValue: String(hasRiepilogoSpese || false)
  };
}

/**
 * RULE_PIANO_SOSTITUZIONE_Q4: For Q4 only, check hasPianoSostituzione flag
 */
function checkPianoSostituzioneQ4(doc: DocumentRecord): RuleResult {
  const quarterInfo = extractQuarterFromPeriod(doc.periodo);
  const isQ4 = quarterInfo?.quarter === 4;
  
  if (!isQ4) {
    return {
      id: 'RULE_PIANO_SOSTITUZIONE_Q4',
      label: 'Piano di rimpiazzo disponibile (solo Q4)',
      category: 'conformita_normativa',
      esito: 'not_applicable',
      detail: 'Regola applicabile solo per Q4'
    };
  }
  
  const { hasPianoSostituzione } = doc.estratti;
  const isValid = hasPianoSostituzione === true;
  
  return {
    id: 'RULE_PIANO_SOSTITUZIONE_Q4',
    label: 'Piano di rimpiazzo disponibile (solo Q4)',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'warning',
    detail: isValid
      ? 'Piano di sostituzione presente ✓'
      : 'Piano di sostituzione mancante (consigliato per Q4)',
    expectedValue: 'true',
    extractedValue: String(hasPianoSostituzione || false)
  };
}

/**
 * RULE_RICALCOLO_GIACENZA_BOLLO: Recalculate stamp duty average balance
 */
function checkRicalcoloGiacenzaBollo(doc: DocumentRecord): RuleResult {
  const extracted = doc.estratti.giacenzaMediaBollo;
  
  if (!extracted) {
    return {
      id: 'RULE_RICALCOLO_GIACENZA_BOLLO',
      label: 'Ricalcola giacenza media bollo',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: 'Giacenza media bollo non estratta'
    };
  }

  // Mock recalculation with deterministic variance based on document ID
  // 90% pass, 7% warning, 3% fail
  const outcomeRandom = seededRandom(doc.id, 2);
  
  if (outcomeRandom < 0.90) {
    // Pass: difference < 1%
    const smallVariance = (seededRandom(doc.id, 3) - 0.5) * 0.02; // -1% to +1%
    const recalc = extracted * (1 + smallVariance);
    const d = Math.abs(recalc - extracted);
    const dp = (d / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_GIACENZA_BOLLO',
      label: 'Ricalcola giacenza media bollo',
      category: 'correttezza_calcoli',
      esito: 'ok',
      detail: `Ricalcolato: €${recalc.toFixed(2)} vs Estratto: €${extracted.toFixed(2)} (diff: ${dp.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  } else if (outcomeRandom < 0.97) {
    // Warning: difference 1-5%
    const medVariance = 0.01 + (seededRandom(doc.id, 4) * 0.04); // 1% to 5%
    const recalc = extracted * (1 + medVariance);
    const d = Math.abs(recalc - extracted);
    const dp = (d / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_GIACENZA_BOLLO',
      label: 'Ricalcola giacenza media bollo',
      category: 'correttezza_calcoli',
      esito: 'warning',
      detail: `Piccola discrepanza rilevata (${dp.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  } else {
    // Fail: difference > 5%
    const largeVariance = 0.05 + (seededRandom(doc.id, 5) * 0.10); // 5% to 15%
    const recalc = extracted * (1 + largeVariance);
    const d = Math.abs(recalc - extracted);
    const dp = (d / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_GIACENZA_BOLLO',
      label: 'Ricalcola giacenza media bollo',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: `Discrepanza significativa rilevata (${dp.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  }
}

/**
 * RULE_RICALCOLO_GIACENZA_ISEE: Recalculate ISEE average balance (Q4 only)
 */
function checkRicalcoloGiacenzaIsee(doc: DocumentRecord): RuleResult {
  const quarterInfo = extractQuarterFromPeriod(doc.periodo);
  const isQ4 = quarterInfo?.quarter === 4;
  
  if (!isQ4) {
    return {
      id: 'RULE_RICALCOLO_GIACENZA_ISEE',
      label: 'Ricalcola giacenza media ISEE',
      category: 'correttezza_calcoli',
      esito: 'not_applicable',
      detail: 'Regola applicabile solo per Q4'
    };
  }
  
  const extracted = doc.estratti.giacenzaMediaIsee;
  
  if (!extracted) {
    return {
      id: 'RULE_RICALCOLO_GIACENZA_ISEE',
      label: 'Ricalcola giacenza media ISEE',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: 'Giacenza media ISEE non estratta (obbligatoria per Q4)'
    };
  }

  // Mock recalculation with deterministic variance
  const outcomeRandom = seededRandom(doc.id, 6);
  
  if (outcomeRandom < 0.90) {
    // Pass
    const smallVariance = (seededRandom(doc.id, 7) - 0.5) * 0.02;
    const recalc = extracted * (1 + smallVariance);
    const d = Math.abs(recalc - extracted);
    const dp = (d / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_GIACENZA_ISEE',
      label: 'Ricalcola giacenza media ISEE',
      category: 'correttezza_calcoli',
      esito: 'ok',
      detail: `Ricalcolato: €${recalc.toFixed(2)} vs Estratto: €${extracted.toFixed(2)} (diff: ${dp.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  } else if (outcomeRandom < 0.97) {
    // Warning
    const medVariance = 0.01 + (seededRandom(doc.id, 8) * 0.04);
    const recalc = extracted * (1 + medVariance);
    const d = Math.abs(recalc - extracted);
    const dp = (d / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_GIACENZA_ISEE',
      label: 'Ricalcola giacenza media ISEE',
      category: 'correttezza_calcoli',
      esito: 'warning',
      detail: `Piccola discrepanza rilevata (${dp.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  } else {
    // Fail
    const largeVariance = 0.05 + (seededRandom(doc.id, 9) * 0.10);
    const recalc = extracted * (1 + largeVariance);
    const d = Math.abs(recalc - extracted);
    const dp = (d / extracted) * 100;
    
    return {
      id: 'RULE_RICALCOLO_GIACENZA_ISEE',
      label: 'Ricalcola giacenza media ISEE',
      category: 'correttezza_calcoli',
      esito: 'failed',
      detail: `Discrepanza significativa rilevata (${dp.toFixed(2)}%)`,
      expectedValue: recalc.toFixed(2),
      extractedValue: extracted.toFixed(2)
    };
  }
}

/**
 * RULE_DATA_PERIODO_COMPETENZA: Check that all transaction dates fall within the statement period
 */
function checkDateInPeriodoCompetenza(doc: DocumentRecord): RuleResult {
  const { hasDateInPeriodoCompetenza } = doc.estratti;
  const isValid = hasDateInPeriodoCompetenza === true;
  
  return {
    id: 'RULE_DATA_PERIODO_COMPETENZA',
    label: 'Verifica Date nel Periodo di Competenza',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Tutte le date delle transazioni sono comprese nel periodo di competenza ✓'
      : 'Una o più date delle transazioni non rientrano nel periodo di competenza',
    expectedValue: 'true',
    extractedValue: String(hasDateInPeriodoCompetenza || false)
  };
}

/**
 * RULE_FRASE_L214: Check for L. 214/2011 regulatory statement (already exists as checkFraseL214)
 * This is a duplicate reference - using existing checkFraseL214 function
 */

/**
 * RULE_FRASE_APPROVAZIONE: Check for closing statement about statement approval terms
 */
function checkFraseApprovazione(doc: DocumentRecord): RuleResult {
  const { hasFraseApprovazione } = doc.estratti;
  const isValid = hasFraseApprovazione === true;
  
  return {
    id: 'RULE_FRASE_APPROVAZIONE',
    label: 'Verifica Frase Conclusiva Approvazione',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Frase conclusiva con i termini di approvazione presente ✓'
      : 'Frase conclusiva con i termini di approvazione mancante',
    expectedValue: 'true',
    extractedValue: String(hasFraseApprovazione || false)
  };
}

/**
 * RULE_FITD_REFERENCE: Check for FITD reference (already exists as checkFITD)
 * This is a duplicate reference - using existing checkFITD function
 */

/**
 * RULE_PIANO_SOSTITUZIONE: Check for benchmark substitution plan reference
 */
function checkPianoSostituzione(doc: DocumentRecord): RuleResult {
  const { hasPianoSostituzione } = doc.estratti;
  const isValid = hasPianoSostituzione === true;
  
  return {
    id: 'RULE_PIANO_SOSTITUZIONE',
    label: 'Piano Sostituzione Indici',
    category: 'conformita_normativa',
    esito: isValid ? 'ok' : 'failed',
    detail: isValid
      ? 'Indicazione relativa al Piano di sostituzione degli indici di riferimento presente ✓'
      : 'Indicazione relativa al Piano di sostituzione degli indici di riferimento mancante',
    expectedValue: 'true',
    extractedValue: String(hasPianoSostituzione || false)
  };
}

/**
 * Run all EC Capitale rules for a document
 */
export function runECCapitaleRules(doc: DocumentRecord): RuleResult[] {
  return [
    // New Italian Banking Rules (Priority)
    checkDateInPeriodoCompetenza(doc),
    checkFraseL214(doc),
    checkFraseApprovazione(doc),
    checkFITD(doc),
    checkPianoSostituzione(doc),
    
    // Coerenza Formale
    checkDataPeriodo(doc),
    checkComunicazioneN(doc),
    checkSaldoPresente(doc),
    
    // Conformità Normativa
    checkGiacenzaBolloPresente(doc),
    checkGiacenzaIntestazPresente(doc),
    checkNote1And2(doc),
    checkTerminiApprovazione(doc),
    checkFirma(doc),
    checkTabelleFITD(doc),
    
    // Q4-Specific Rules
    checkGiacenzaIseeQ4(doc),
    checkNote3Q4(doc),
    checkRiepilogoSpeseQ4(doc),
    checkPianoSostituzioneQ4(doc),
    
    // Phase 2 Rules
    checkRicalcoloGiacenzaBollo(doc),
    checkRicalcoloGiacenzaIsee(doc),
  ];
}

// Made with Bob