// Simple test script to verify rules engine
import { mockDocuments } from './src/mock/documents.ts';

console.log('Testing Rules Engine\n');
console.log('='.repeat(80));

// Test first EC Capitale document
const ecCapitale = mockDocuments.find(d => d.tipo === 'ec_capitale');
if (ecCapitale) {
  console.log('\n📄 EC CAPITALE Document:', ecCapitale.id);
  console.log('Period:', ecCapitale.periodo);
  console.log('Global Outcome:', ecCapitale.esitoGlobale);
  console.log('Total Rules:', ecCapitale.rules?.length || 0);
  
  const rulesByOutcome = {
    ok: 0,
    failed: 0,
    warning: 0,
    phase_2: 0,
    not_applicable: 0
  };
  
  ecCapitale.rules?.forEach(rule => {
    rulesByOutcome[rule.esito]++;
  });
  
  console.log('\nRules by Outcome:');
  Object.entries(rulesByOutcome).forEach(([outcome, count]) => {
    if (count > 0) {
      console.log(`  ${outcome}: ${count}`);
    }
  });
  
  console.log('\nSample Rules:');
  ecCapitale.rules?.slice(0, 5).forEach(rule => {
    console.log(`  - [${rule.esito}] ${rule.label}`);
    if (rule.detail) {
      console.log(`    ${rule.detail}`);
    }
  });
}

// Test first EC Scalare document
const ecScalare = mockDocuments.find(d => d.tipo === 'ec_scalare');
if (ecScalare) {
  console.log('\n' + '='.repeat(80));
  console.log('\n📄 EC SCALARE Document:', ecScalare.id);
  console.log('Period:', ecScalare.periodo);
  console.log('Global Outcome:', ecScalare.esitoGlobale);
  console.log('Total Rules:', ecScalare.rules?.length || 0);
  
  const rulesByOutcome = {
    ok: 0,
    failed: 0,
    warning: 0,
    phase_2: 0,
    not_applicable: 0
  };
  
  ecScalare.rules?.forEach(rule => {
    rulesByOutcome[rule.esito]++;
  });
  
  console.log('\nRules by Outcome:');
  Object.entries(rulesByOutcome).forEach(([outcome, count]) => {
    if (count > 0) {
      console.log(`  ${outcome}: ${count}`);
    }
  });
  
  console.log('\nSample Rules:');
  ecScalare.rules?.slice(0, 5).forEach(rule => {
    console.log(`  - [${rule.esito}] ${rule.label}`);
    if (rule.detail) {
      console.log(`    ${rule.detail}`);
    }
  });
}

// Summary
console.log('\n' + '='.repeat(80));
console.log('\n📊 SUMMARY');
console.log(`Total Documents: ${mockDocuments.length}`);
console.log(`EC Capitale: ${mockDocuments.filter(d => d.tipo === 'ec_capitale').length}`);
console.log(`EC Scalare: ${mockDocuments.filter(d => d.tipo === 'ec_scalare').length}`);

const globalOutcomes = {
  ok: 0,
  failed: 0,
  warning: 0,
  phase_2: 0,
  not_applicable: 0
};

mockDocuments.forEach(doc => {
  if (doc.esitoGlobale) {
    globalOutcomes[doc.esitoGlobale]++;
  }
});

console.log('\nGlobal Outcomes:');
Object.entries(globalOutcomes).forEach(([outcome, count]) => {
  if (count > 0) {
    console.log(`  ${outcome}: ${count}`);
  }
});

console.log('\n✅ Rules engine test complete!\n');

// Made with Bob
