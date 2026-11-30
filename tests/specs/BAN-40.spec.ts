import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement, type ChangeEvent, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { expect, vi } from 'vitest';
import type { OutcomeFilterValue } from '../../src/components/OutcomeFilter';
import Documents from '../../src/pages/Documents';
import useFilterStore from '../../src/store/filters';

const pageState = vi.hoisted(() => ({
  query: '',
  outcome: 'Tutti',
  onSearchChange: undefined as InputHTMLAttributes<HTMLInputElement>['onChange'],
  onOutcomeChange: undefined as SelectHTMLAttributes<HTMLSelectElement>['onChange'],
}));

// Il rendering server non esegue timer o effetti: mostriamo la pagina già caricata.
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => {
      if (initial === true) return [false, vi.fn()];
      if (initial === 'Tutti') return [pageState.outcome, (value: string) => { pageState.outcome = value; }];
      return react.useState(initial);
    },
  };
});

vi.mock('react-router-dom', async (importOriginal) => {
  const router = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...router,
    useSearchParams: () => [
      new URLSearchParams(pageState.query),
      (params: URLSearchParams) => { pageState.query = params.toString(); },
    ],
  };
});

vi.mock('../../src/components/ui/input', async (importOriginal) => {
  const { Input } = await importOriginal<typeof import('../../src/components/ui/input')>();
  return {
    Input: (props: InputHTMLAttributes<HTMLInputElement>) => {
      pageState.onSearchChange = props.onChange;
      return createElement(Input, props);
    },
  };
});

vi.mock('../../src/components/OutcomeFilter', async (importOriginal) => {
  const { default: OutcomeFilter } = await importOriginal<typeof import('../../src/components/OutcomeFilter')>();
  return {
    default: (props: Parameters<typeof OutcomeFilter>[0]) => {
      const element = OutcomeFilter(props);
      pageState.onOutcomeChange = element.props.children[1].props.onChange;
      return element;
    },
  };
});

const { default: OutcomeFilter } = await vi.importActual<typeof import('../../src/components/OutcomeFilter')>(
  '../../src/components/OutcomeFilter',
);
const feature = await loadFeature('specs/BAN-40.feature');
const renderPage = () => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Documents)));
const renderFilter = (value: OutcomeFilterValue = 'Tutti') =>
  renderToStaticMarkup(createElement(OutcomeFilter, { value, onValueChange: vi.fn() }));

const selection = (initial: OutcomeFilterValue = 'Tutti') => {
  let value = initial;
  const onValueChange = vi.fn((next: OutcomeFilterValue) => { value = next; });
  const currentTarget = { value: initial as string };
  return {
    change: (next: string) => {
      const element = OutcomeFilter({ value, onValueChange });
      const select = element.props.children[1] as { props: SelectHTMLAttributes<HTMLSelectElement> };
      currentTarget.value = next;
      select.props.onChange?.({
        target: { value: next },
        currentTarget,
      } as ChangeEvent<HTMLSelectElement>);
    },
    displayedValue: () => currentTarget.value,
    html: () => renderFilter(value),
    onValueChange,
  };
};

describeFeature(feature, ({ BeforeEachScenario, Scenario, ScenarioOutline }) => {
  BeforeEachScenario(() => {
    useFilterStore.getState().reset();
    pageState.query = '';
    pageState.outcome = 'Tutti';
    pageState.onSearchChange = undefined;
    pageState.onOutcomeChange = undefined;
  });
  Scenario("SC-1 Visualizzazione del filtro per esito nell'interfaccia", ({ Given, When, Then, And }) => {
    let html = '';
    Given("l'operatore di back office si trova nella schermata dell'elenco documenti", () => {
      html = renderPage();
    });
    When('visualizza la barra dei filtri', () => {
      expect(html).toContain('Cerca per ID o nome file...');
    });
    Then("deve essere visibile un menu a discesa per l'esito posizionato accanto alla barra di ricerca testuale", () => {
      expect(html).toMatch(/<input[^>]*placeholder="Cerca per ID o nome file\.\.\."[^>]*\/><\/div><div[^>]*><label[^>]*>Esito<\/label><select/);
    });
    And('l\'opzione selezionata di default deve essere "Tutti"', () => {
      expect(html).toContain('<option value="Tutti" selected="">Tutti</option>');
      expect(html.match(/<option[^>]*selected=""/g)).toHaveLength(1);
    });
  });

  Scenario('SC-2 Opzioni disponibili nel filtro esito', ({ Given, When, Then }) => {
    let html = '';
    Given("l'operatore apre il menu a discesa del filtro per esito", () => { html = renderFilter(); });
    When('consulta le opzioni disponibili', () => { expect(html).toContain('<select'); });
    Then('le opzioni selezionabili devono essere esattamente "Tutti", "OK", "KO" e "Da verificare"', () => {
      const options = [...html.matchAll(/<option value="([^"]+)"[^>]*>([^<]+)<\/option>/g)];
      expect(options.map((match) => [match[1], match[2]])).toEqual(
        ['Tutti', 'OK', 'KO', 'Da verificare'].map((value) => [value, value]),
      );
      expect(html).not.toContain('Warning');
      expect(html).not.toContain('Non Conforme');
    });
  });

  Scenario('SC-3 Selezione di un valore non valido', ({ Given, When, Then }) => {
    let filter: ReturnType<typeof selection>;
    Given("l'operatore interagisce con il filtro per esito", () => {
      filter = selection();
      filter.change('KO');
      filter.onValueChange.mockClear();
    });
    When('tenta di inviare un valore non presente tra quelli previsti', () => {
      for (const invalid of ['inesistente', '', 'ok', 'all', ' KO ']) {
        filter.change(invalid);
        expect(filter.displayedValue()).toBe('KO');
      }
      expect(filter.onValueChange).not.toHaveBeenCalled();
    });
    Then("il sistema impedisce la selezione e mantiene l'ultimo stato valido selezionato", () => {
      expect(filter.onValueChange).not.toHaveBeenCalled();
      expect(filter.html()).toContain('<option value="KO" selected="">KO</option>');
      expect(filter.html()).not.toContain('value="inesistente"');
    });
  });

  ScenarioOutline('SC-4 Selezione di ciascuna opzione valida del filtro', ({ Given, When, Then }, variables) => {
    let filter: ReturnType<typeof selection>;
    Given("l'operatore apre il menu a discesa del filtro per esito", () => { filter = selection('KO'); });
    When('seleziona l\'opzione "<opzione>"', () => {
      filter.change(variables.opzione);
      expect(filter.onValueChange).toHaveBeenCalledExactlyOnceWith(variables.opzione);
    });
    Then('il filtro deve mostrare l\'opzione "<opzione>" come selezionata', () => {
      expect(filter.html()).toContain(`<option value="${variables.opzione}" selected="">${variables.opzione}</option>`);
      expect(filter.html().match(/selected=""/g)).toHaveLength(1);
    });
  });

  Scenario('SC-5 Accessibilità e leggibilità del filtro per esito', ({ Given, When, Then, And }) => {
    let html = '';
    Given("l'operatore si trova nella schermata dell'elenco documenti", () => { html = renderFilter('Da verificare'); });
    When('visualizza il menu a discesa del filtro per esito', () => { expect(html).toContain('<select'); });
    Then("il filtro deve avere un'etichetta testuale esplicita associata per gli screen reader", () => {
      expect(html).toContain('<label for="outcome-filter"');
      expect(html).toContain('>Esito</label>');
      expect(html).toContain('<select id="outcome-filter"');
    });
    And('la distinzione visiva dello stato selezionato non deve basarsi esclusivamente sul colore ma includere un indicatore testuale o grafico', () => {
      expect(html).toContain('<option value="Da verificare" selected="">Da verificare</option>');
    });
  });

  Scenario('SC-6 Mantenimento del comportamento della barra di ricerca testuale', ({ Given, When, Then }) => {
    Given("l'operatore si trova nella schermata dell'elenco documenti con il filtro per esito visibile", () => {
      expect(renderPage()).toContain('<select id="outcome-filter"');
    });
    When('inserisce del testo nella barra di ricerca testuale', () => {
      pageState.onSearchChange?.({ target: { value: 'EC-001' } } as ChangeEvent<HTMLInputElement>);
    });
    Then("la barra di ricerca deve consentire l'inserimento del testo senza che l'interazione con il nuovo filtro ne alteri il comportamento esistente", () => {
      expect(renderPage()).toContain('value="EC-001"');
      pageState.onOutcomeChange?.({ target: { value: 'OK' } } as ChangeEvent<HTMLSelectElement>);
      const html = renderPage();
      expect(html).toContain('value="EC-001"');
      expect(html).toContain('<option value="OK" selected="">OK</option>');
      expect(new URLSearchParams(pageState.query).get('search')).toBe('EC-001');
      expect(new URLSearchParams(pageState.query).has('esito')).toBe(false);
      expect(useFilterStore.getState().esito).toBeNull();
    });
  });
});
