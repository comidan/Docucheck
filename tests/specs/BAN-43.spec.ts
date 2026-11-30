import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { expect, vi } from 'vitest';
import type { Esito } from '../../src/lib/types';
import { mockDocuments } from '../../src/mock/documents';
import Documents from '../../src/pages/Documents';

const state = vi.hoisted(() => ({
  params: new URLSearchParams(),
  onReset: undefined as (() => void) | undefined,
}));

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => react.useState(initial === true ? false : initial),
  };
});

vi.mock('react-router-dom', async (importOriginal) => {
  const router = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...router,
    useSearchParams: () => [
      state.params,
      (params: URLSearchParams) => { state.params = params; },
    ],
  };
});

vi.mock('@/components/ui/button', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/components/ui/button')>();
  return {
    ...actual,
    Button: (props: React.ComponentProps<typeof actual.Button>) => {
      if (Array.isArray(props.children) && props.children.includes('Pulisci Filtri')) {
        state.onReset = () => props.onClick?.({} as React.MouseEvent<HTMLButtonElement>);
      }
      return createElement(actual.Button, props);
    },
  };
});

const feature = await loadFeature('specs/BAN-43.feature');
const render = () => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Documents)));
const resetButton = (html: string) => html.match(/<button\b[^>]*>(?:(?!<\/button>)[\s\S])*?Pulisci Filtri<\/button>/)?.[0] ?? '';
const reset = () => {
  state.onReset = undefined;
  render();
  expect(state.onReset).toBeDefined();
  state.onReset!();
};
const setFilters = (esito: Esito | null, searchQuery: string) => {
  state.params = new URLSearchParams();
  if (esito) state.params.set('esito', esito);
  if (searchQuery) state.params.set('search', searchQuery);
};
const expectEmptyFilters = () => {
  expect(state.params.toString()).toBe('');
};
const expectFullList = () => {
  const html = render();
  expect(html).toContain(`Mostrando ${mockDocuments.length} di ${mockDocuments.length} documenti`);
  expect(html).toContain(mockDocuments[0].id);
  expect(html).not.toContain('Nessun documento trovato');
};

describeFeature(feature, ({ Scenario, ScenarioOutline, BeforeEachScenario }) => {
  BeforeEachScenario(() => { state.params = new URLSearchParams(); });
  Scenario('SC-13 Presenza del pulsante di reset', ({ Given, When, Then }) => {
    let html = '';
    Given('un filtro esito è attivo', () => setFilters('warning', ''));
    When("l'operatore visualizza i filtri", () => { html = render(); });
    Then('il pulsante Pulisci Filtri è visibile e abilitato', () => {
      expect(resetButton(html)).not.toBe('');
      expect(resetButton(html)).not.toMatch(/\sdisabled(?:=|\s|>)/);
    });
  });

  Scenario('SC-14 Reset dei filtri attivi', ({ Given, When, Then, And }) => {
    Given('il filtro esito è Warning e la ricerca è "2026"', () => setFilters('warning', '2026'));
    When("l'operatore pulisce i filtri", reset);
    Then('tutti i filtri e la ricerca sono vuoti', expectEmptyFilters);
    And("l'elenco completo è ripristinato", expectFullList);
  });

  Scenario('SC-15 Reset con filtri già vuoti', ({ Given, When, Then }) => {
    let before = '';
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    Given('tutti i filtri e la ricerca sono vuoti', () => { before = render(); });
    When("l'operatore pulisce i filtri", reset);
    Then("l'elenco completo rimane invariato senza chiamate di rete", () => {
      expect(render()).toBe(before);
      expect(fetchSpy).not.toHaveBeenCalled();
      fetchSpy.mockRestore();
    });
  });

  ScenarioOutline('SC-16 Reset con ricerca testuale a lunghezza limite', ({ Given, When, Then, And }, variables) => {
    Given('una ricerca di <lunghezza> caratteri', () => setFilters(null, 'x'.repeat(Number(variables.lunghezza))));
    When("l'operatore pulisce i filtri", reset);
    Then('tutti i filtri e la ricerca sono vuoti', expectEmptyFilters);
    And("l'elenco completo è ripristinato", expectFullList);
  });

  ScenarioOutline('SC-17 Reset con ricerca vuota o fuori dominio', ({ Given, When, Then, And }, variables) => {
    Given('la ricerca contiene <valore>', () => setFilters(null, variables.valore === 'vuoto' ? '' : variables.valore === 'spazi' ? '   ' : variables.valore));
    When("l'operatore pulisce i filtri", reset);
    Then('tutti i filtri e la ricerca sono vuoti', expectEmptyFilters);
    And("l'elenco completo è ripristinato", expectFullList);
  });

  ScenarioOutline('SC-18 Reset con diverse combinazioni di filtri', ({ Given, When, Then, And }, variables) => {
    Given('il filtro esito è <esito> e la ricerca è <ricerca>', () => {
      setFilters(variables.esito === 'tutti' ? null : variables.esito as Esito, variables.ricerca === 'vuoto' ? '' : variables.ricerca);
      state.params.set('tipo', 'ec_capitale');
      state.params.set('periodo', 'Q1 2026');
    });
    When("l'operatore pulisce i filtri", reset);
    Then('tutti i filtri e la ricerca sono vuoti', expectEmptyFilters);
    And("l'elenco completo è ripristinato", expectFullList);
  });

  Scenario('SC-19 Accessibilità del pulsante di reset', ({ Given, When, Then }) => {
    let html = '';
    Given('tutti i filtri e la ricerca sono vuoti', expectEmptyFilters);
    When("l'operatore visualizza i filtri", () => { html = render(); });
    Then('Pulisci Filtri è un pulsante nativo abilitato con etichetta esplicita', () => {
      const button = resetButton(html);
      expect(button).toContain('type="button"');
      expect(button).not.toMatch(/\sdisabled(?:=|\s|>)/);
      expect(button).toMatch(/<svg[^>]*aria-hidden="true"/);
    });
  });

  Scenario("SC-20 Mantenimento dell'ordine esistente dopo il reset", ({ Given, When, Then }) => {
    Given('un filtro esito è attivo', () => setFilters('ok', ''));
    When("l'operatore pulisce i filtri", reset);
    Then("l'elenco completo mantiene l'ordine originale dei documenti", () => {
      const html = render();
      const positions = mockDocuments.slice(0, 20).map((doc) => html.indexOf(`>${doc.id}</a>`));
      expect(positions.every((position) => position >= 0)).toBe(true);
      expect(positions).toEqual([...positions].sort((a, b) => a - b));
    });
  });
});
