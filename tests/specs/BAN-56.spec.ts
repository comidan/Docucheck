import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { expect, vi } from 'vitest';
import ManualOutcome from '../../src/components/ManualOutcome';
import ReviewStatusIndicator from '../../src/components/ReviewStatusIndicator';
import Documents from '../../src/pages/Documents';
import type { Esito } from '../../src/lib/types';
import { resetDocumentOutcomes, setDocumentOutcome } from '../../src/lib/document-outcomes';
import { mockDocuments } from '../../src/mock/documents';

const hooks = vi.hoisted(() => ({ values: [] as unknown[], index: 0 }));
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => {
      const index = hooks.index++;
      if (!(index in hooks.values)) hooks.values[index] = initial === true ? false : initial;
      return [hooks.values[index], (value: unknown) => { hooks.values[index] = value; }];
    },
    useRef: () => ({ current: null }),
  };
});

const feature = await loadFeature('specs/BAN-56.feature');
const outcomes: Record<string, Esito> = { Approvato: 'ok', Rifiutato: 'failed', 'Da verificare': 'warning' };
let currentOutcome: Esito = 'warning';
let waitingDays = 3;
let savedOutcome: Esito | undefined;
const reviewDocument = mockDocuments[0];

const indicatorHtml = () => renderToStaticMarkup(createElement(ReviewStatusIndicator, {
  esito: currentOutcome,
  giorniAttesaVerifica: waitingDays,
}));
const listHtml = () => renderToStaticMarkup(createElement(
  MemoryRouter,
  { initialEntries: ['/documenti'] },
  createElement(Documents),
));
const reviewRowHtml = (html: string) => {
  const documentIndex = html.indexOf(reviewDocument.id);
  const rowStart = html.lastIndexOf('<tr', documentIndex);
  const rowEnd = html.indexOf('</tr>', documentIndex) + '</tr>'.length;
  return html.slice(rowStart, rowEnd);
};

function renderManualOutcome() {
  hooks.index = 0;
  const root = ManualOutcome({
    initialOutcome: currentOutcome,
    onOutcomeChange: (outcome) => {
      currentOutcome = outcome;
      savedOutcome = outcome;
      setDocumentOutcome(reviewDocument.id, outcome);
    },
  });
  const select = root.props.children[1].props.children[1];
  const dialog = root.props.children[2];
  const fields = dialog.props.children.props.children[1].props.children[2];
  return { select, dialog, fields };
}

function changeOutcome(nextOutcome: string) {
  hooks.values = [];
  hooks.index = 0;
  let view = renderManualOutcome();
  view.select.props.onChange({ target: { value: nextOutcome } });
  view = renderManualOutcome();
  view.fields.props.onReasonChange('Errore Tecnico');
  view = renderManualOutcome();
  view.fields.props.onSave();
}

describeFeature(feature, ({ BeforeEachScenario, Scenario, ScenarioOutline }) => {
  BeforeEachScenario(() => {
    hooks.values = [];
    hooks.index = 0;
    currentOutcome = 'warning';
    waitingDays = 3;
    savedOutcome = undefined;
    resetDocumentOutcomes();
    setDocumentOutcome(reviewDocument.id, 'warning');
    reviewDocument.giorniAttesaVerifica = 3;
  });

  Scenario("SC-8 Rimozione immediata dell'evidenza al cambio stato", ({ Given, When, Then, And }) => {
    Given('un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi', () => {
      expect(indicatorHtml()).toContain('3 giorni lavorativi');
      const row = reviewRowHtml(listHtml());
      expect(row).toContain('bg-amber-50/60');
      expect(row).toContain('In attesa di verifica');
    });
    When('l\'operatore modifica l\'esito del documento in "Approvato"', () => {
      changeOutcome(outcomes['Approvato']);
    });
    Then('l\'evidenziazione visiva deve sparire immediatamente dalla lista', () => {
      expect(indicatorHtml()).toBe('');
      const row = reviewRowHtml(listHtml());
      expect(row).not.toContain('bg-amber-50/60');
      expect(row).not.toContain('In attesa di verifica');
    });
    And('il contatore dei giorni di attesa non deve più essere visibile', () => {
      expect(indicatorHtml()).not.toContain('giorni lavorativi');
      expect(savedOutcome).toBe('ok');
    });
  });

  ScenarioOutline('SC-9 Rimozione evidenza con valori limite di giorni di attesa', ({ Given, When, Then, And }, variables) => {
    Given('un documento evidenziato in stato "Da verificare" da <giorni> giorni lavorativi', () => {
      waitingDays = Number(variables.giorni);
      const unitaGiorni = waitingDays === 1 ? 'giorno lavorativo' : 'giorni lavorativi';
      expect(indicatorHtml()).toContain(`${variables.giorni} ${unitaGiorni}`);
      expect(reviewRowHtml(listHtml())).toContain('bg-amber-50/60');
    });
    When('l\'operatore modifica l\'esito del documento in "Rifiutato"', () => {
      changeOutcome(outcomes['Rifiutato']);
    });
    Then('l\'evidenziazione visiva deve sparire immediatamente dalla lista', () => {
      expect(indicatorHtml()).toBe('');
    });
    And('il contatore dei giorni di attesa non deve più essere visibile', () => {
      expect(indicatorHtml()).not.toContain('giorni lavorativi');
      expect(reviewRowHtml(listHtml())).not.toContain('In attesa di verifica');
      expect(savedOutcome).toBe('failed');
    });
  });

  ScenarioOutline('SC-10 Modifica esito con dati non validi o azioni non permesse', ({ Given, When, Then, And }, variables) => {
    Given('un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi', () => {
      expect(indicatorHtml()).toContain('3 giorni lavorativi');
    });
    When('l\'operatore tenta di modificare l\'esito del documento in "<nuovo_stato>"', () => {
      changeOutcome(variables.nuovo_stato === 'Da verificare' ? 'warning' : variables.nuovo_stato.replaceAll('"', ''));
    });
    Then('l\'esito del documento non viene modificato', () => {
      expect(currentOutcome).toBe('warning');
      expect(savedOutcome).toBeUndefined();
      expect(reviewRowHtml(listHtml())).toContain('bg-amber-50/60');
    });
    And('l\'evidenziazione visiva deve rimanere visibile nella lista', () => {
      expect(indicatorHtml()).toContain('In attesa di verifica');
      expect(reviewRowHtml(listHtml())).toContain('In attesa di verifica');
    });
    And('il contatore dei giorni di attesa deve continuare a mostrare 3 giorni', () => {
      expect(indicatorHtml()).toContain('3 giorni lavorativi');
      expect(reviewRowHtml(listHtml())).toContain('3 giorni lavorativi');
    });
  });

  ScenarioOutline('SC-11 Rimozione evidenza con combinazioni di stati e ruoli operatore', ({ Given, And, When, Then }, variables) => {
    Given('un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi', () => {
      expect(indicatorHtml()).toContain('In attesa di verifica');
    });
    And('un operatore con ruolo "<ruolo>"', () => {
      expect(['Supervisore', 'Standard']).toContain(variables.ruolo);
    });
    When('l\'operatore modifica l\'esito del documento in "<nuovo_stato>"', () => {
      changeOutcome(outcomes[variables.nuovo_stato]);
    });
    Then('l\'evidenziazione visiva deve sparire immediatamente dalla lista', () => {
      expect(indicatorHtml()).toBe('');
      expect(reviewRowHtml(listHtml())).not.toContain('In attesa di verifica');
    });
    And('il contatore dei giorni di attesa non deve più essere visibile', () => {
      expect(indicatorHtml()).not.toContain('giorni lavorativi');
    });
  });

  Scenario('SC-12 Accessibilità della rimozione dell\'evidenziazione visiva', ({ Given, When, Then, And }) => {
    Given('un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi con etichetta testuale di avviso "In attesa di verifica"', () => {
      expect(indicatorHtml()).toContain('aria-label="In attesa di verifica da 3 giorni lavorativi"');
    });
    When('l\'operatore modifica l\'esito del documento in "Approvato"', () => {
      changeOutcome(outcomes['Approvato']);
    });
    Then('l\'evidenziazione visiva deve sparire immediatamente dalla lista', () => {
      expect(indicatorHtml()).toBe('');
    });
    And('l\'etichetta testuale di avviso "In attesa di verifica" deve essere rimossa per gli screen reader', () => {
      expect(indicatorHtml()).not.toContain('In attesa di verifica');
    });
    And('il contatore dei giorni di attesa non deve più essere letto dalle tecnologie assistive', () => {
      expect(indicatorHtml()).not.toContain('giorni lavorativi');
    });
  });

  Scenario('SC-13 Mantenimento dell\'evidenziazione se lo stato rimane invariato', ({ Given, When, Then, And }) => {
    Given('un documento evidenziato in stato "Da verificare" da 3 giorni lavorativi', () => {
      expect(indicatorHtml()).toContain('3 giorni lavorativi');
    });
    When('l\'operatore visualizza il documento senza modificarne lo stato', () => {
      expect(renderManualOutcome().dialog.props.open).toBe(false);
    });
    Then('l\'evidenziazione visiva deve rimanere visibile nella lista', () => {
      expect(indicatorHtml()).toContain('In attesa di verifica');
      expect(reviewRowHtml(listHtml())).toContain('In attesa di verifica');
    });
    And('il contatore dei giorni di attesa deve continuare a mostrare 3 giorni', () => {
      expect(indicatorHtml()).toContain('3 giorni lavorativi');
      expect(reviewRowHtml(listHtml())).toContain('3 giorni lavorativi');
    });
  });
});
