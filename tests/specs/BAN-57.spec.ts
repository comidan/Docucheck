import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { expect, vi } from 'vitest';
import { filterDocuments, isPriorityDocument } from '../../src/lib/document-filters';
import { processDocument } from '../../src/lib/rules';
import type { DocumentRecord } from '../../src/lib/types';
import Documents from '../../src/pages/Documents';

const page = vi.hoisted(() => ({ documents: [] as import('../../src/lib/types').DocumentRecord[] }));
vi.mock('../../src/mock/documents', () => ({ mockDocuments: page.documents }));
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return { ...react, useState: (initial: unknown) => initial === true ? [false, vi.fn()] : react.useState(initial) };
});

const feature = await loadFeature('specs/BAN-57.feature');
const base: DocumentRecord = {
  id: 'base', filename: 'base.pdf', tipo: 'ec_capitale', periodo: 'Q1 2026',
  dataElaborazione: '2026-01-01', pagine: 1, docuflowConfidence: 1,
  estrattoCount: 0, estratti: {}, esitoGlobale: 'ok',
};
const doc = (id: string, giorniAttesa: unknown, extra: Partial<DocumentRecord> = {}): DocumentRecord =>
  ({ ...base, id, filename: `${id}.pdf`, giorniAttesa, ...extra } as DocumentRecord);
const filters = { tipo: null, periodo: null, esito: null, searchQuery: '' };
const renderPage = () => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Documents)));

describeFeature(feature, ({ BeforeEachScenario, Scenario, ScenarioOutline }) => {
  let documents: DocumentRecord[];
  let result: DocumentRecord[];
  BeforeEachScenario(() => { documents = []; result = []; page.documents.length = 0; });

  Scenario('SC-6 Ordinamento prioritario dei documenti scaduti', ({ Given, When, Then }) => {
    Given('documenti in attesa da 1, 2, 3 e 4 giorni lavorativi', () => {
      documents = [doc('uno', 1), doc('due', 2), doc('tre', 3), doc('quattro', 4)];
    });
    When("l'operatore accede alla lista documenti", () => { result = filterDocuments(documents, filters).documents; });
    Then('i documenti da 3 e 4 giorni precedono quelli da 1 e 2 giorni', () => {
      expect(result.map((item) => item.id)).toEqual(['tre', 'quattro', 'uno', 'due']);
      expect(documents.map((item) => item.id)).toEqual(['uno', 'due', 'tre', 'quattro']);
    });
  });

  Scenario("SC-7 Coesistenza dell'ordinamento con i filtri attivi", ({ Given, When, Then }) => {
    Given('documenti di diversi tipi con attese di 1 e 3 giorni', () => {
      documents = [doc('standard', 1), doc('altro', 4, { tipo: 'ec_scalare' }), doc('prioritario', 3)];
    });
    When("l'operatore filtra per tipo documento", () => {
      result = filterDocuments(documents, { ...filters, tipo: 'ec_capitale' }).documents;
    });
    Then('compaiono solo i documenti del tipo scelto con il prioritario per primo', () => {
      expect(result.map((item) => item.id)).toEqual(['prioritario', 'standard']);
    });
  });

  ScenarioOutline('SC-8 Verifica dei valori limite per il tempo di attesa dei documenti', ({ Given, When, Then }, variables) => {
    Given('un documento con attesa di <giorni_attesa> giorni lavorativi', () => {
      documents = [doc('test', Number(variables.giorni_attesa))];
    });
    When("l'operatore accede alla lista documenti", () => { result = filterDocuments(documents, filters).documents; });
    Then('il documento appartiene alla sezione <posizione>', () => {
      expect(isPriorityDocument(result[0])).toBe(variables.posizione === 'prioritaria');
      expect(filterDocuments([doc('standard', 1), ...documents], filters).documents[0].id)
        .toBe(variables.posizione === 'prioritaria' ? 'test' : 'standard');
    });
  });

  Scenario('SC-9 Gestione di dati di attesa non validi o mancanti', ({ Given, When, Then }) => {
    Given('documenti con attesa mancante, non numerica o fuori dominio e documenti validi', () => {
      documents = [doc('mancante', undefined), doc('testo', '3'), doc('nan', NaN), doc('infinito', Infinity), doc('negativo', -1), doc('standard', 1), doc('prioritario', 3)];
    });
    When("l'operatore accede alla lista documenti", () => {
      result = filterDocuments(documents, filters).documents;
      page.documents.push(...documents);
    });
    Then('i documenti con attesa non valida seguono quelli standard senza errori', () => {
      expect(result.map((item) => item.id)).toEqual(['prioritario', 'standard', 'mancante', 'testo', 'nan', 'infinito', 'negativo']);
      expect(() => renderPage()).not.toThrow();
    });
  });

  Scenario('SC-10 Coesistenza di ordinamento prioritario con filtri multipli e ricerca testuale', ({ Given, When, Then }) => {
    Given('documenti con diversi esiti, tipi e nomi', () => {
      documents = [doc('Contratto Quadro', 1), doc('Contratto Standard', 3), doc('Fattura', 4), doc('Contratto Bozza', 5, { esitoGlobale: 'failed' }), doc('Contratto Altro', 6, { tipo: 'ec_scalare' })];
    });
    When("l'operatore combina filtri e ricerca testuale", () => {
      result = filterDocuments(documents, { ...filters, tipo: 'ec_capitale', esito: 'ok', searchQuery: 'Contratto' }).documents;
    });
    Then('compaiono solo i documenti corrispondenti con il prioritario per primo', () => {
      expect(result.map((item) => item.id)).toEqual(['Contratto Standard', 'Contratto Quadro']);
    });
  });

  Scenario('SC-11 Evidenza visiva accessibile per i documenti in attesa prioritaria', ({ Given, When, Then }) => {
    let html = '';
    Given('documenti in attesa prioritaria e standard', () => {
      page.documents.push(doc('standard', 1), doc('prioritario', 3));
    });
    When("l'operatore visualizza la lista documenti", () => { html = renderPage(); });
    Then("solo il documento prioritario mostra l'etichetta testuale Prioritario", () => {
      const rows = html.match(/<tr[^>]*>.*?<\/tr>/g) ?? [];
      expect(rows.find((row) => row.includes('prioritario.pdf'))).toContain('Prioritario');
      expect(rows.find((row) => row.includes('standard.pdf'))).not.toContain('Prioritario');
      expect(html.indexOf('prioritario.pdf')).toBeLessThan(html.indexOf('standard.pdf'));
    });
  });

  Scenario('SC-12 Integrità delle logiche di assegnazione automatica esistenti', ({ Given, When, Then }) => {
    let processed: DocumentRecord;
    Given('un documento in attesa da 3 giorni lavorativi', () => { documents = [doc('test', 3)]; });
    When('il documento viene elaborato e visualizzato nella lista', () => {
      processed = processDocument(documents[0]);
      result = filterDocuments([processed], filters).documents;
    });
    Then("le regole e l'esito restano invariati e i dati originali non cambiano", () => {
      const withoutWaiting = { ...documents[0], giorniAttesa: undefined };
      expect(processed.rules).toEqual(processDocument(withoutWaiting).rules);
      expect(processed.esitoGlobale).toBe(processDocument(withoutWaiting).esitoGlobale);
      expect(result[0]).toEqual(processed);
      expect(documents[0]).toEqual(doc('test', 3));
    });
  });
});
