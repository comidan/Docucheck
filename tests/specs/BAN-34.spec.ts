import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect } from 'vitest';
import LowConfidenceAlert from '../../src/components/LowConfidenceAlert.tsx';

const feature = await loadFeature('specs/BAN-34.feature');

describeFeature(feature, ({ Scenario }) => {
  Scenario('SC-1 Visualizzazione alert in elenco', ({ Given, When, Then }) => {
    let confidences: number[] = [];
    let alerts: string[] = [];

    Given('documenti con confidenza di estrazione al 75%, 80% e 79.9%', () => {
      confidences = [0.75, 0.8, 0.799];
    });

    When("l'operatore visualizza l'elenco documenti", () => {
      alerts = confidences.map((confidence) =>
        renderToStaticMarkup(createElement(LowConfidenceAlert, { confidence })),
      );
    });

    Then("solo i documenti sotto l'80% mostrano l'alert arancione e il motivo", () => {
      for (const index of [0, 2]) {
        expect(alerts[index]).toContain('<svg');
        expect(alerts[index]).toContain('text-orange-600');
        expect(alerts[index]).toContain('Confidenza di estrazione bassa (&lt; 80%)');
      }

      expect(alerts[1]).toBe('');
    });
  });
});
