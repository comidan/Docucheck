import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import FilterSummary from '../../src/components/FilterSummary';
import { detailUrl, filterDocuments, listUrl, readFilters, updateFilters } from '../../src/lib/document-filters';
import type { DocumentRecord, Esito } from '../../src/lib/types';

const feature = await loadFeature('specs/BAN-41.feature');

describeFeature(feature, ({ Scenario, ScenarioOutline }) => {
  let params: URLSearchParams;
  let returned: URLSearchParams;

  const setFilters = (esito: string, search: string) => {
    params = updateFilters(new URLSearchParams(), {
      esito: esito === 'Tutti' ? null : esito as Esito,
      search,
    });
  };
  const roundTrip = () => {
    const detail = new URL(detailUrl('doc-1', params), 'https://example.test');
    returned = new URL(listUrl(detail.search), 'https://example.test').searchParams;
  };
  const checkFilters = (esito: string, search: string) => {
    expect(readFilters(returned)).toMatchObject({
      esito: esito === 'Tutti' ? null : esito,
      search,
    });
  };
  const checkResults = () => {
    const filters = readFilters(returned);
    const matched = {
      id: 'doc-1', filename: filters.search || 'documento',
      esitoGlobale: filters.esito || 'ok', tipo: 'ec_capitale', periodo: 'Q1 2026',
    } as DocumentRecord;
    const other = { ...matched, id: 'zzz', filename: 'zzz', esitoGlobale: 'warning' } as DocumentRecord;
    const result = filterDocuments([matched, other], { ...filters, searchQuery: filters.search }).documents;
    expect(result).toContain(matched);
    if (filters.search.trim().length >= 2 || (filters.esito && filters.esito !== 'warning')) expect(result).not.toContain(other);
    else expect(result).toContain(other);
  };

  Scenario('SC-10 Persistenza dei filtri al ritorno dal dettaglio', ({ Given, When, Then, And }) => {
    Given('il filtro esito "failed" e la ricerca "documento_test"', () => setFilters('failed', 'documento_test'));
    When("apro un dettaglio e torno direttamente all'elenco", roundTrip);
    Then('i filtri ripristinati sono "failed" e "documento_test"', () => checkFilters('failed', 'documento_test'));
    And('i risultati rispettano entrambi i filtri', checkResults);
  });

  it('preserva tipo, periodo e ricerca esatta e gestisce parametri non validi', () => {
    const params = updateFilters(new URLSearchParams(), {
      tipo: 'ec_scalare', periodo: 'Q1 2026', esito: 'ok', search: ' <script> ',
    });
    const detail = new URL(detailUrl('doc / 1', params), 'https://example.test');
    expect(detail.pathname).toBe('/documenti/doc%20%2F%201');
    expect(readFilters(new URL(listUrl(detail.search), 'https://example.test').searchParams)).toEqual({
      tipo: 'ec_scalare', periodo: 'Q1 2026', esito: 'ok', search: ' <script> ',
    });
    expect(readFilters(new URLSearchParams('tipo=unknown&esito=unknown'))).toEqual({
      tipo: null, periodo: null, esito: null, search: '',
    });
    expect(readFilters(new URLSearchParams('esito=not_applicable')).esito).toBe('not_applicable');
    expect(renderToStaticMarkup(createElement(FilterSummary, { filters: readFilters(params) })))
      .toContain('&lt;script&gt;');
    expect(renderToStaticMarkup(createElement(FilterSummary, { filters: readFilters(new URLSearchParams()) })))
      .toContain('Esito: Tutti; ricerca: vuota');
    expect(updateFilters(params, { search: '', esito: null }).has('search')).toBe(false);
    const document = { id: 'DOC-1', filename: 'file.pdf', tipo: 'ec_scalare', periodo: 'Q1 2026', esitoGlobale: 'ok' } as DocumentRecord;
    expect(filterDocuments([document], { ...readFilters(params), searchQuery: 'FILE' }).documents).toEqual([document]);
    expect(filterDocuments([document], { ...readFilters(params), searchQuery: '', tipo: 'ec_capitale' }).documents).toEqual([]);
    expect(filterDocuments([document], { ...readFilters(params), searchQuery: '', periodo: 'Q2 2025' }).documents).toEqual([]);
    expect(filterDocuments([document], { ...readFilters(params), searchQuery: '  doc-1  ' }).documents).toEqual([document]);
  });

  Scenario('SC-11 Ritorno senza filtri', ({ Given, When, Then, And }) => {
    Given('il filtro esito "Tutti" e la ricerca ""', () => setFilters('Tutti', ''));
    When("apro un dettaglio e torno direttamente all'elenco", roundTrip);
    Then('i filtri ripristinati sono "Tutti" e ""', () => checkFilters('Tutti', ''));
    And('i risultati rispettano entrambi i filtri', checkResults);
  });

  Scenario('SC-12 Nuovo accesso senza stato di sessione', ({ Given, When, Then }) => {
    Given('il filtro esito "ok" e la ricerca ""', () => setFilters('ok', ''));
    When('apro un nuovo elenco senza parametri', () => { returned = new URLSearchParams(); });
    Then('i filtri ripristinati sono "Tutti" e ""', () => checkFilters('Tutti', ''));
  });

  ScenarioOutline('SC-13 Valori limite della ricerca', ({ Given, When, Then, And }, variables) => {
    Given('il filtro esito "Tutti" e la ricerca "<ricerca>"', () => setFilters('Tutti', variables.ricerca));
    When("apro un dettaglio e torno direttamente all'elenco", roundTrip);
    Then('i filtri ripristinati sono "Tutti" e "<ricerca>"', () => checkFilters('Tutti', variables.ricerca));
    And('i risultati rispettano entrambi i filtri', checkResults);
  });

  ScenarioOutline('SC-14 Caratteri speciali nella ricerca', ({ Given, When, Then, And }, variables) => {
    Given('il filtro esito "Tutti" e la ricerca "<ricerca>"', () => setFilters('Tutti', variables.ricerca));
    When("apro un dettaglio e torno direttamente all'elenco", roundTrip);
    Then('i filtri ripristinati sono "Tutti" e "<ricerca>"', () => checkFilters('Tutti', variables.ricerca));
    And('i risultati rispettano entrambi i filtri', checkResults);
  });

  ScenarioOutline('SC-15 Combinazioni di esito e ricerca', ({ Given, When, Then, And }, variables) => {
    Given('il filtro esito "<esito>" e la ricerca "<ricerca>"', () => setFilters(variables.esito, variables.ricerca));
    When("apro un dettaglio e torno direttamente all'elenco", roundTrip);
    Then('i filtri ripristinati sono "<esito>" e "<ricerca>"', () => checkFilters(variables.esito, variables.ricerca));
    And('i risultati rispettano entrambi i filtri', checkResults);
  });

  Scenario('SC-16 Annuncio testuale dei filtri', ({ Given, When, Then }) => {
    Given('il filtro esito "failed" e la ricerca "documento_test"', () => setFilters('failed', 'documento_test'));
    When("apro un dettaglio e torno direttamente all'elenco", roundTrip);
    Then('il riepilogo accessibile indica esito e ricerca', () => {
      const html = renderToStaticMarkup(createElement(FilterSummary, { filters: readFilters(returned) }));
      expect(html).toContain('aria-live="polite"');
      expect(html).toContain('Non Conforme');
      expect(html).toContain('documento_test');
    });
  });

  Scenario('SC-17 Ritorno dal menu senza filtri', ({ Given, When, Then, And }) => {
    Given('il filtro esito "ok" e la ricerca "contratto"', () => setFilters('ok', 'contratto'));
    When("apro un dettaglio e torno direttamente all'elenco", roundTrip);
    And("navigo alla dashboard e apro l'elenco dal menu", () => { returned = new URL('/documenti', 'https://example.test').searchParams; });
    Then('i filtri ripristinati sono "Tutti" e ""', () => checkFilters('Tutti', ''));
  });
});
