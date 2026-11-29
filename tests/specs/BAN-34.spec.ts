import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect } from 'vitest';
import LowConfidenceAlert from '../../src/components/LowConfidenceAlert.tsx';

// Esempio completo di test per una story: percorso felice, valori limite (Scenario Outline),
// caso negativo e accessibilità. Ogni scenario SC-n di specs/BAN-34.feature ha il suo blocco.
const feature = await loadFeature('specs/BAN-34.feature');

const ALERT_TEXT = 'Confidenza di estrazione bassa (&lt; 80%)';
const render = (confidence: number) => renderToStaticMarkup(createElement(LowConfidenceAlert, { confidence }));

describeFeature(feature, ({ Scenario, ScenarioOutline }) => {
  Scenario('SC-1 Visualizzazione alert in elenco', ({ Given, When, Then }) => {
    let confidences: number[] = [];
    let alerts: string[] = [];

    Given('documenti con confidenza di estrazione al 75%, 80% e 79.9%', () => {
      confidences = [0.75, 0.8, 0.799];
    });

    When("l'operatore visualizza l'elenco documenti", () => {
      alerts = confidences.map(render);
    });

    Then("solo i documenti sotto l'80% mostrano l'alert arancione e il motivo", () => {
      for (const index of [0, 2]) {
        expect(alerts[index]).toContain('<svg');
        expect(alerts[index]).toContain('text-orange-600');
        expect(alerts[index]).toContain(ALERT_TEXT);
      }
      expect(alerts[1]).toBe('');
    });
  });

  ScenarioOutline("SC-2 Soglia dell'80% sui valori limite", ({ Given, When, Then }, variables) => {
    let confidence = Number.NaN;
    let html = '';

    Given('un documento con confidenza di estrazione <confidenza>', () => {
      confidence = Number(variables.confidenza);
    });

    When("l'operatore visualizza l'elenco documenti", () => {
      html = render(confidence);
    });

    Then("l'alert di confidenza bassa è <alert>", () => {
      if (variables.alert === 'visibile') {
        expect(html).toContain(ALERT_TEXT);
        expect(html).toContain('text-orange-600');
      } else {
        expect(html).toBe('');
      }
    });
  });

  Scenario('SC-3 Confidenza non disponibile', ({ Given, When, Then }) => {
    let html = 'non ancora calcolato';

    Given('un documento senza un valore numerico di confidenza', () => {
      // Il dato può arrivare vuoto dall'estrazione: in quel caso il valore non è un numero.
    });

    When("l'operatore visualizza l'elenco documenti", () => {
      html = render(Number.NaN);
    });

    Then("l'alert di confidenza bassa non compare", () => {
      expect(html).toBe('');
    });
  });

  Scenario("SC-4 L'alert non dipende solo dal colore", ({ Given, When, Then, And }) => {
    let confidence = 0;
    let html = '';

    Given('un documento con confidenza di estrazione al 50%', () => {
      confidence = 0.5;
    });

    When("l'operatore visualizza l'elenco documenti", () => {
      html = render(confidence);
    });

    Then('l\'alert ha un testo esplicito e il ruolo "status"', () => {
      expect(html).toContain('role="status"');
      expect(html).toContain(ALERT_TEXT);
    });

    And("l'icona è nascosta agli screen reader", () => {
      expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    });
  });
});
