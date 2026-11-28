import type { DocumentRecord, RuleResult } from '../types.ts';
import { runECCapitaleRules } from './ec-capitale.ts';
import { runECScalareRules } from './ec-scalare.ts';
import { deriveGlobalOutcome } from './helpers.ts';

/**
 * Run all applicable rules for a document and return results
 */
export function runRules(doc: DocumentRecord): RuleResult[] {
  const rules = doc.tipo === 'ec_capitale' 
    ? runECCapitaleRules(doc)
    : runECScalareRules(doc);
  
  return rules;
}

/**
 * Run rules and update document with results
 */
export function processDocument(doc: DocumentRecord): DocumentRecord {
  const rules = runRules(doc);
  const esitoGlobale = deriveGlobalOutcome(rules);
  
  return {
    ...doc,
    rules,
    esitoGlobale
  };
}

// Re-export helper functions for convenience
export { deriveGlobalOutcome } from './helpers.ts';
export { runECCapitaleRules } from './ec-capitale.ts';
export { runECScalareRules } from './ec-scalare.ts';

// Made with Bob