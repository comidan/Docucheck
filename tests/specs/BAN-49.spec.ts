import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, vi } from 'vitest';
import type { ManualChange } from '../../src/lib/types';
import { mockDocuments } from '../../src/mock/documents';
import ManualChangeHistory from '../../src/components/ManualChangeHistory';
import EsitoBadge from '../../src/components/EsitoBadge';
import DocumentDetail from '../../src/pages/DocumentDetail';

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => react.useState(initial === true ? false : initial),
  };
});

const feature = await loadFeature('specs/BAN-49.feature');
const change = (overrides: Partial<ManualChange> = {}): ManualChange => ({
  timestamp: '2026-03-01T10:30:00Z',
  autore: 'Mario Rossi',
  esitoPrecedente: 'Approvato',
  esitoNuovo: 'Respinto',
  motivo: 'Errore rilevato',
  testoLibero: 'Motivazione completa',
  ...overrides,
});
const document = mockDocuments[0];
let changes: ManualChange[] = [];
let html = '';
let snapshot = '';
const renderHistory = () => {
  html = renderToStaticMarkup(createElement(ManualChangeHistory, { changes }));
};
const renderDetail = () => {
  document.modificheManuali = changes;
  html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [`/documenti/${document.id}`] },
    createElement(Routes, null,
      createElement(Route, { path: '/documenti/:id', element: createElement(DocumentDetail) }))));
};
const expectFields = () => {
  for (const text of ['Storico Modifiche Manuali', 'Data/Ora', 'Operatore', 'Esito Precedente',
    'Esito Nuovo', 'Motivo Selezionato', 'Testo Libero', 'Mario Rossi', 'Approvato',
    'Respinto', 'Errore rilevato', 'Motivazione completa', '01/03/2026', '10:30']) {
    expect(html).toContain(text);
  }
};

describeFeature(feature, ({ Scenario, ScenarioOutline, BeforeEachScenario }) => {
  BeforeEachScenario(() => {
    changes = [];
    html = '';
    delete document.modificheManuali;
  });

  Scenario('SC-9 Visualizzazione dello storico modifiche nel dettaglio documento', ({ Given, When, Then }) => {
    Given('esiste una modifica manuale registrata per il documento', () => { changes = [change()]; });
    When("l'auditor accede al dettaglio del documento", renderDetail);
    Then('la sezione mostra data e ora, operatore, esiti e motivazione completa', expectFields);
  });

  Scenario('SC-10 Ordinamento cronologico di modifiche multiple', ({ Given, When, Then }) => {
    Given('il documento ha tre modifiche manuali in tempi diversi', () => {
      changes = [
        change({ timestamp: '2026-03-01T11:00:00+02:00', autore: 'Intermedio' }),
        change({ timestamp: '2026-03-01T10:00:00Z', autore: 'Recente' }),
        change({ timestamp: '2026-02-01T10:00:00Z', autore: 'Vecchio' }),
      ];
      snapshot = JSON.stringify(changes);
    });
    When("l'auditor visualizza lo storico", renderHistory);
    Then('le modifiche sono ordinate dalla più recente alla più vecchia', () => {
      expect(html.indexOf('Recente')).toBeLessThan(html.indexOf('Intermedio'));
      expect(html.indexOf('Intermedio')).toBeLessThan(html.indexOf('Vecchio'));
      expect(JSON.stringify(changes)).toBe(snapshot);
    });
  });

  Scenario('SC-11 Documento senza modifiche manuali', ({ Given, When, Then }) => {
    Given('il documento non ha modifiche manuali', () => { changes = []; });
    When("l'auditor visualizza lo storico", renderHistory);
    Then('la sezione mostra il messaggio di storico vuoto', () => {
      expect(html).toContain('Nessuna modifica manuale apportata a questo documento');
      expect(html).not.toContain('<table');
      renderDetail();
      expect(html).toContain('Nessuna modifica manuale apportata a questo documento');
    });
  });

  ScenarioOutline('SC-12 Valori limite per la lunghezza del testo libero della motivazione', ({ Given, When, Then }, variables) => {
    const text = 'x'.repeat(Number(variables.lunghezza));
    Given('una modifica manuale ha un testo libero di <lunghezza> caratteri', () => { changes = [change({ testoLibero: text })]; });
    When("l'auditor visualizza lo storico", renderHistory);
    Then('il testo libero completo è visibile senza troncamenti', () => {
      expect(html).toContain(`>${text}</td>`);
      expect(html).not.toContain('truncate');
    });
  });

  Scenario('SC-13 Visualizzazione con dati dell\'autore mancanti o non più attivi', ({ Given, When, Then }) => {
    Given('una modifica manuale ha un autore non disponibile', () => { changes = [change({ autore: null })]; });
    When("l'auditor visualizza lo storico", renderHistory);
    Then("l'operatore è indicato come N/D e gli altri dati sono visibili", () => {
      expect(html).toContain('N/D');
      expect(html).toContain('01/03/2026');
      expect(html).toContain('Approvato');
      expect(html).toContain('Respinto');
      expect(html).toContain('Errore rilevato');
      expect(html).toContain('Motivazione completa');
      changes = [change({ autore: '  ', timestamp: 'data non disponibile' })];
      renderHistory();
      expect(html).toContain('N/D');
      expect(html).toContain('data non disponibile');
    });
  });

  ScenarioOutline('SC-14 Combinazioni di transizioni di esito diverse', ({ Given, When, Then }, variables) => {
    Given('una modifica ha esito precedente "<esito_prec>" ed esito nuovo "<esito_nuovo>"', () => {
      changes = [change({ esitoPrecedente: variables.esito_prec, esitoNuovo: variables.esito_nuovo })];
    });
    When("l'auditor visualizza lo storico", renderHistory);
    Then('la riga mostra esattamente "<esito_prec>" e "<esito_nuovo>"', () => {
      expect(html).toContain(`>${variables.esito_prec}</td>`);
      expect(html).toContain(`>${variables.esito_nuovo}</td>`);
    });
  });

  Scenario('SC-15 Accessibilità visiva delle transizioni di esito nello storico', ({ Given, When, Then }) => {
    Given('esiste una modifica manuale registrata per il documento', () => { changes = [change()]; });
    When("l'auditor visualizza lo storico", renderHistory);
    Then('le intestazioni identificano esplicitamente esito precedente ed esito nuovo', () => {
      expect(html).toMatch(/<th[^>]*scope="col"[^>]*>Esito Precedente<\/th>/);
      expect(html).toMatch(/<th[^>]*scope="col"[^>]*>Esito Nuovo<\/th>/);
      expect(html).toContain('>Approvato</td>');
      expect(html).toContain('>Respinto</td>');
    });
  });

  Scenario('SC-16 Integrità dei dati del documento principale dopo la visualizzazione dello storico', ({ Given, When, Then }) => {
    Given('il documento ha tre modifiche manuali in tempi diversi', () => {
      changes = [
        change({ timestamp: '2026-03-03T10:00:00Z', esitoNuovo: document.esitoGlobale ?? 'ok' }),
        change({ timestamp: '2026-03-01T10:00:00Z' }),
        change({ timestamp: '2026-03-02T10:00:00Z' }),
      ];
      document.modificheManuali = changes;
      snapshot = JSON.stringify(document);
    });
    When("l'auditor accede al dettaglio del documento", renderDetail);
    Then('i dati principali e lo stato corrente restano invariati', () => {
      expect(JSON.stringify(document)).toBe(snapshot);
      expect(html).toContain(document.id);
      expect(html).toContain(document.filename);
      expect(html).toContain('Storico Modifiche Manuali');
      expect(html).toContain(renderToStaticMarkup(createElement(EsitoBadge, { esito: document.esitoGlobale ?? 'ok' })));
      expect(html).toContain(`>${document.esitoGlobale ?? 'ok'}</td>`);
    });
  });
});
