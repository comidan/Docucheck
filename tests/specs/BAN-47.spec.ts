import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, vi } from 'vitest';
import { MotivationFields } from '../../src/components/ManualOutcome';
import { validateMotivation } from '../../src/lib/motivation';

const feature = await loadFeature('specs/BAN-47.feature');
const renderFields = () => renderToStaticMarkup(createElement(MotivationFields, {
  reason: '', text: '', errors: {}, onReasonChange: vi.fn(), onTextChange: vi.fn(),
  onSave: vi.fn(), onCancel: vi.fn(),
}));
const result = (reason: string, text: string) => {
  const errors = validateMotivation(reason, text);
  return errors.reason || errors.text ? `Errore: ${errors.reason || errors.text}` : 'Successo';
};

describeFeature(feature, ({ Scenario, ScenarioOutline }) => {
  Scenario("SC-1 Apertura del pop-up alla modifica dell'esito", ({ Given, When, Then, And }) => {
    let html = '';
    Given("l'operatore è sulla schermata di dettaglio di un documento", () => { html = renderFields(); });
    When('modifica l\'esito da "KO" a "OK"', () => { expect(html).toContain('Motivo predefinito'); });
    Then("viene richiesto l'inserimento della motivazione", () => { expect(html).toContain('Testo libero'); });
    And('il primo controllo del pop-up è il motivo predefinito', () => {
      expect(html.indexOf('<select')).toBeLessThan(html.indexOf('<textarea'));
    });
  });

  Scenario('SC-2 Salvataggio senza motivo predefinito', ({ Given, When, Then }) => {
    let error = '';
    Given('il pop-up di motivazione è aperto', () => { expect(renderFields()).toContain('<select'); });
    When("l'operatore salva senza selezionare un motivo", () => { error = validateMotivation('', '').reason || ''; });
    Then('appare l\'errore "Selezionare un motivo predefinito"', () => { expect(error).toBe('Selezionare un motivo predefinito'); });
  });

  const lengthScenario = (steps: Parameters<Parameters<typeof ScenarioOutline>[1]>[0], variables: Record<string, string>) => {
    let actual = '';
    steps.Given('il pop-up di motivazione è aperto', () => { expect(renderFields()).toContain('<textarea'); });
    steps.When("l'operatore salva con motivo selezionato e testo di <lunghezza> caratteri", () => {
      actual = result('Errore Tecnico', 'a'.repeat(Number(variables.lunghezza)));
    });
    steps.Then('il risultato della validazione è "<esito>"', () => { expect(actual).toBe(variables.esito); });
  };
  ScenarioOutline('SC-3 Validazione lunghezza del testo libero', lengthScenario);
  ScenarioOutline('SC-4 Ulteriori valori limite del testo libero', lengthScenario);

  Scenario('SC-5 Testo composto solo da spazi', ({ Given, When, Then }) => {
    let error = '';
    Given('il pop-up di motivazione è aperto', () => { expect(renderFields()).toContain('<textarea'); });
    When("l'operatore salva con motivo selezionato e solo spazi nel testo", () => {
      error = validateMotivation('Errore Tecnico', ' \t\n ').text || '';
    });
    Then('appare l\'errore "Il testo libero non può contenere solo spazi vuoti"', () => {
      expect(error).toBe('Il testo libero non può contenere solo spazi vuoti');
    });
  });

  ScenarioOutline('SC-6 Combinazione di motivo e testo', ({ Given, When, Then }, variables) => {
    let actual = '';
    Given('il pop-up di motivazione è aperto', () => { expect(renderFields()).toContain('<select'); });
    When('l\'operatore salva con motivo "<motivo>" e testo "<testo>"', () => { actual = result(variables.motivo, variables.testo); });
    Then('il risultato della validazione è "<esito>"', () => { expect(actual).toBe(variables.esito); });
  });

  Scenario('SC-7 Ordine di navigazione ed etichette del pop-up', ({ Given, When, Then }) => {
    let html = '';
    Given('il pop-up di motivazione è aperto', () => { html = renderFields(); });
    When("l'operatore naviga con la tastiera", () => { expect(html).toContain('for="motivation-reason"'); });
    Then('motivo, testo, Salva e Annulla hanno etichette esplicite e ordine logico', () => {
      expect(html).toContain('for="motivation-text"');
      expect(html.indexOf('<select')).toBeLessThan(html.indexOf('<textarea'));
      expect(html.indexOf('<textarea')).toBeLessThan(html.indexOf('>Salva</button>'));
      expect(html.indexOf('>Salva</button>')).toBeLessThan(html.indexOf('>Annulla</button>'));
    });
  });

  Scenario('SC-8 Annullamento della modifica', ({ Given, When, Then }) => {
    let cancelled = false;
    let outcome = 'failed';
    Given('l\'operatore ha richiesto la modifica da "KO" a "OK"', () => { expect(outcome).toBe('failed'); });
    When('annulla il pop-up', () => {
      const fields = MotivationFields({ reason: '', text: '', errors: {}, onReasonChange: vi.fn(), onTextChange: vi.fn(), onSave: () => { outcome = 'ok'; }, onCancel: () => { cancelled = true; } });
      const children = fields.props.children as Array<{ props: { onClick?: () => void } }>;
      const buttons = children[2].props.children as Array<{ props: { onClick?: () => void } }>;
      buttons[1].props.onClick?.();
    });
    Then('l\'esito originale resta "KO"', () => { expect(cancelled).toBe(true); expect(outcome).toBe('failed'); });
  });
});
