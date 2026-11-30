import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { filterDocuments } from '../../src/lib/document-filters';
import FilterSummary from '../../src/components/FilterSummary';
import type { DocumentRecord } from '../../src/lib/types';

const feature = await loadFeature('specs/BAN-42.feature');
const labels: Record<string, string> = { OK: 'ok', KO: 'failed', 'Da verificare': 'warning' };
const doc = (id: string, filename: string, esitoGlobale: DocumentRecord['esitoGlobale']): DocumentRecord => ({
  id, filename, esitoGlobale, tipo: 'ec_capitale', periodo: 'Q1 2026',
  dataElaborazione: '2026-01-01', pagine: 1, docuflowConfidence: 1, estrattoCount: 1, estratti: {},
});

test('mantiene i filtri per tipo e periodo e normalizza gli spazi', () => {
  const result = filterDocuments(documents, { esito: 'ok', searchQuery: '  FAT  ', tipo: 'ec_capitale', periodo: 'Q1 2026' });
  expect(result.documents.map((d) => d.id)).toEqual(['ok-1']);
  expect(result.activeSearch).toBe('FAT');
  expect(filterDocuments(documents, { esito: null, searchQuery: '', tipo: 'ec_scalare', periodo: null }).documents).toEqual([]);
  expect(filterDocuments(documents, { esito: null, searchQuery: '', tipo: null, periodo: 'Q4 2025' }).documents).toEqual([]);
});

test('rifiuta esiti vuoti o ereditati e conserva N/A per gli URL esistenti', () => {
  expect(run(documents, '', '').error).toBe('Valore filtro esito non consentito');
  expect(run(documents, 'toString', '').error).toBe('Valore filtro esito non consentito');
  expect(run([doc('na', 'na.pdf', 'not_applicable')], 'not_applicable', '').documents).toHaveLength(1);
});
const documents = [
  doc('ok-1', 'fattura.pdf', 'ok'),
  doc('ok-2', 'altro.pdf', 'ok'),
  doc('ko-12345', 'estratto_conto_2026.pdf', 'failed'),
  doc('ko-2', 'altro.pdf', 'failed'),
  doc('warn-1', 'report.pdf', 'warning'),
  doc('warn-2', 'estratto_conto_2026.pdf', 'warning'),
];
const run = (docs: DocumentRecord[], esito: string | null, search: string) =>
  filterDocuments(docs, { esito, searchQuery: search, tipo: null, periodo: null });
const html = (summary: string) => renderToStaticMarkup(createElement(FilterSummary, { summary }));

describeFeature(feature, ({ Scenario, ScenarioOutline }) => {
  Scenario('SC-7 Combinazione filtro esito e ricerca testuale con risultati', ({ Given, When, Then }) => {
    let result = run([], null, '');
    Given('documenti con diversi esiti e nomi', () => {});
    When('seleziono "KO" e cerco "estratto_conto_2026"', () => { result = run(documents, 'failed', 'estratto_conto_2026'); });
    Then('vedo solo i documenti KO corrispondenti al testo', () => {
      expect(result.documents.map((d) => d.id)).toEqual(['ko-12345']);
    });
  });

  ScenarioOutline('SC-8 Ricerca combinata con stringhe di lunghezza limite', ({ Given, When, Then }, variables) => {
    let result = run([], null, '');
    Given('documenti con diversi esiti e nomi', () => {});
    When('seleziono "OK" e cerco una stringa lunga <lunghezza> caratteri', () => {
      result = run(documents, 'ok', 'fa'.slice(0, Number(variables.lunghezza)));
    });
    Then('ottengo <numero> documenti', () => {
      expect(result.documents).toHaveLength(Number(variables.numero));
      expect(result.error).toBe('');
    });
  });

  Scenario('SC-9 Nessuna corrispondenza per la combinazione dei filtri', ({ Given, When, Then }) => {
    let result = run([], null, '');
    Given('documenti con diversi esiti e nomi', () => {});
    When('seleziono "Da verificare" e cerco "inesistente"', () => { result = run(documents, 'warning', 'inesistente'); });
    Then('non vedo documenti e compare "Nessun documento corrisponde ai criteri inseriti"', () => {
      expect(result.documents).toEqual([]);
      expect(result.emptyMessage).toBe('Nessun documento corrisponde ai criteri inseriti');
    });
  });

  ScenarioOutline('SC-10 Ricerca combinata con stringhe massime e caratteri speciali', ({ Given, When, Then }, variables) => {
    const text = `${'a'.repeat(253)}.*`;
    let result = run([], null, '');
    Given('documenti con testo lungo e caratteri speciali', () => {});
    When('seleziono "OK" e cerco una stringa lunga <lunghezza> caratteri', () => {
      result = run([doc('long', text, 'ok')], 'ok', text + 'x'.repeat(Number(variables.lunghezza) - 255));
    });
    Then('la ricerca applicata ha lunghezza <applicata> e trova il documento', () => {
      expect(result.activeSearch).toHaveLength(Number(variables.applicata));
      expect(result.documents.map((d) => d.id)).toEqual(['long']);
    });
  });

  ScenarioOutline('SC-11 Input non validi o fuori dominio', ({ Given, When, Then }, variables) => {
    let result = run([], null, '');
    Given('documenti con diversi esiti e nomi', () => {});
    When("imposto l'esito <esito> e il testo <testo>", () => {
      result = run(documents, variables.esito, variables.testo === 'spazi' ? '   ' : variables.testo);
    });
    Then("compare l'errore <messaggio>", () => {
      expect(result.error).toBe(variables.messaggio);
      expect(result.documents).toEqual([]);
    });
  });

  ScenarioOutline('SC-12 Combinazioni multiple di esito e ricerca', ({ Given, When, Then }, variables) => {
    let result = run([], null, '');
    Given('documenti con diversi esiti e nomi', () => {});
    When('seleziono <esito> e cerco <testo>', () => { result = run(documents, labels[variables.esito], variables.testo.toUpperCase()); });
    Then('vedo soltanto il documento <id>', () => { expect(result.documents.map((d) => d.id)).toEqual([variables.id]); });
  });

  Scenario('SC-13 Accessibilità visiva dei filtri applicati', ({ Given, When, Then }) => {
    let summary = '';
    Given('documenti con diversi esiti e nomi', () => {});
    When('seleziono "KO" e cerco "estratto_conto_2026"', () => { summary = run(documents, 'failed', 'estratto_conto_2026').summary; });
    Then('il riepilogo testuale accessibile indica "Filtri attivi: Esito KO AND Ricerca \'estratto_conto_2026\'"', () => {
      expect(html(summary)).toContain('role="status"');
      expect(html(summary)).toContain('Filtri attivi: Esito KO AND Ricerca &#x27;estratto_conto_2026&#x27;');
    });
  });

  Scenario('SC-14 Mantenimento del comportamento standard senza filtri', ({ Given, When, Then }) => {
    let result = run([], null, '');
    Given('documenti con diversi esiti e nomi', () => {});
    When('non imposto esito o testo', () => { result = run(documents, null, ''); });
    Then('vedo tutti i documenti senza riepilogo dei filtri', () => {
      expect(result.documents).toEqual(documents);
      expect(html(result.summary)).toBe('');
    });
  });
});
