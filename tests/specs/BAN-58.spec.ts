import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect } from 'vitest';
import PendingDaysAlert from '../../src/components/PendingDaysAlert';
import type { Esito } from '../../src/lib/types';

const feature = await loadFeature('specs/BAN-58.feature');
const render = (status: Esito | undefined, waitingDays: unknown) =>
  renderToStaticMarkup(createElement(PendingDaysAlert, { status, waitingDays }));
const isVisible = (html: string) => html.includes('In attesa da oltre 2 giorni');

describeFeature(feature, ({ BeforeEachScenario, Scenario, ScenarioOutline }) => {
  let status: Esito | undefined;
  let waitingDays: unknown;
  let html: string;

  BeforeEachScenario(() => {
    status = undefined;
    waitingDays = undefined;
    html = '';
  });

  Scenario('SC-1 Evidenziazione di un documento in attesa da tre giorni', ({ Given, When, Then }) => {
    Given('un documento in stato "Da verificare" da 3 giorni lavorativi', () => {
      status = 'warning';
      waitingDays = 3;
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('il documento mostra l\'evidenziazione e il contatore "3 giorni"', () => {
      expect(html).toContain('bg-amber-50');
      expect(html).toContain('3 giorni');
    });
  });

  ScenarioOutline('SC-2 Contatore per durate superiori alla soglia', ({ Given, When, Then }, variables) => {
    Given('un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi', () => {
      status = 'warning';
      waitingDays = Number(variables.giorni_attesa);
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('il contatore visibile mostra "<valore_contatore>"', () => {
      expect(html).toContain(variables.valore_contatore);
    });
  });

  ScenarioOutline('SC-3 Nessun alert per valori di permanenza non validi', ({ Given, When, Then }, variables) => {
    Given('un documento in stato "Da verificare" con un valore di permanenza pari a <valore_invalido>', () => {
      status = 'warning';
      waitingDays = variables.valore_invalido === '""' ? '' : variables.valore_invalido === '-1' ? -1 : variables.valore_invalido;
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('l\'evidenziazione e il contatore non sono visibili', () => { expect(html).toBe(''); });
  });

  Scenario("SC-4 Visualizzazione dell'alert visivo e del contatore", ({ Given, When, Then, And }) => {
    Given('un documento in stato "Da verificare" da 3 giorni lavorativi', () => {
      status = 'warning';
      waitingDays = 3;
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('il documento mostra un\'evidenziazione visiva chiaramente distinguibile', () => {
      expect(html).toContain('border-amber-300');
      expect(html).toContain('bg-amber-50');
    });
    And('è visibile il contatore con il valore "3 giorni"', () => { expect(html).toContain('3 giorni'); });
  });

  ScenarioOutline('SC-5 Verifica della soglia limite per l\'evidenziazione', ({ Given, When, Then }, variables) => {
    Given('un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi', () => {
      status = 'warning';
      waitingDays = Number(variables.giorni_attesa);
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('l\'evidenziazione visiva deve essere <stato_evidenza>', () => {
      expect(isVisible(html)).toBe(variables.stato_evidenza === 'PRESENTE');
    });
  });

  ScenarioOutline('SC-6 Verifica dei valori limite esatti e dei casi estremi', ({ Given, When, Then, And }, variables) => {
    Given('un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi', () => {
      status = 'warning';
      waitingDays = Number(variables.giorni_attesa);
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('l\'evidenziazione visiva deve essere <stato_evidenza>', () => {
      expect(isVisible(html)).toBe(variables.stato_evidenza === 'PRESENTE');
    });
    And('il contatore deve essere <stato_contatore>', () => {
      if (variables.stato_contatore === 'ASSENTE') expect(html).toBe('');
      else expect(html).toContain(variables.stato_contatore.replaceAll('"', ''));
    });
  });

  ScenarioOutline('SC-7 Gestione di dati non validi o mancanti per il calcolo dei giorni', ({ Given, When, Then, And }, variables) => {
    Given('un documento in stato "Da verificare" con un valore di permanenza pari a <valore_invalido>', () => {
      status = 'warning';
      waitingDays = variables.valore_invalido === '""' ? ''
        : variables.valore_invalido === '-1' ? -1
          : variables.valore_invalido === 'mancante' ? undefined
            : variables.valore_invalido === 'NaN' ? Number.NaN
              : variables.valore_invalido === 'Infinity' ? Number.POSITIVE_INFINITY
                : variables.valore_invalido;
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('l\'evidenziazione visiva è assente', () => { expect(isVisible(html)).toBe(false); });
    And('il contatore non è visibile', () => { expect(html).toBe(''); });
  });

  ScenarioOutline('SC-8 Combinazione di stato del documento e giorni di permanenza', ({ Given, When, Then, And }, variables) => {
    Given('un documento in stato <stato_documento> da <giorni_attesa> giorni lavorativi', () => {
      status = variables.stato_documento === '"Da verificare"' ? 'warning' : variables.stato_documento === '"Approvato"' ? 'ok' : 'failed';
      waitingDays = Number(variables.giorni_attesa);
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('l\'evidenziazione visiva deve essere <stato_evidenza>', () => {
      expect(isVisible(html)).toBe(variables.stato_evidenza === 'PRESENTE');
    });
    And('il contatore deve essere <stato_contatore>', () => {
      if (variables.stato_contatore === 'ASSENTE') expect(html).toBe('');
      else expect(html).toContain('3 giorni');
    });
  });

  Scenario("SC-9 Accessibilità dell'evidenziazione visiva per utenti con disabilità visive", ({ Given, When, Then, And }) => {
    Given('un documento in stato "Da verificare" da 3 giorni lavorativi', () => {
      status = 'warning';
      waitingDays = 3;
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('l\'evidenziazione include il testo "In attesa da oltre 2 giorni"', () => {
      expect(html).toContain('In attesa da oltre 2 giorni');
    });
    And("l'elemento è identificabile tramite screen reader con l'attributo aria-label appropriato", () => {
      expect(html).toContain('role="status"');
      expect(html).toContain('aria-label="In attesa da oltre 2 giorni"');
    });
  });

  ScenarioOutline('SC-10 Verifica del comportamento dei documenti sotto la soglia dei 2 giorni', ({ Given, When, Then, And }, variables) => {
    Given('un documento in stato "Da verificare" da <giorni_attesa> giorni lavorativi', () => {
      status = 'warning';
      waitingDays = Number(variables.giorni_attesa);
    });
    When("l'operatore visualizza la lista documenti", () => { html = render(status, waitingDays); });
    Then('il documento non subisce variazioni di stile rispetto al design standard', () => {
      expect(html).toBe('');
    });
    And('il contatore non è mostrato', () => { expect(html).not.toContain('giorni'); });
  });
});
