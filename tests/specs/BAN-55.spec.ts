import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { calculateWaitingBusinessDays } from '../../src/lib/waiting-business-days';
import type { Esito } from '../../src/lib/types';

const feature = await loadFeature('specs/BAN-55.feature');
const offsets: Record<string, number> = {
  Lunedì: 0, Martedì: 1, Mercoledì: 2, Giovedì: 3, Venerdì: 4, Sabato: 5, Domenica: 6,
};
const date = (day: string, time: string, week = 1) =>
  new Date(Date.UTC(2026, 11, 14 + offsets[day] + (week - 1) * 7, ...time.split(':').map(Number) as [number, number]));
const data = (value: string): Date | null =>
  value === 'vuota' ? null : value === 'valida' ? new Date('2026-12-18T00:00:00Z') : new Date('testo_invalido');

describeFeature(feature, ({ Scenario, ScenarioOutline, BeforeEachScenario }) => {
  let start: Date | null;
  let end: Date | null;
  let status: Esito;
  let result: number | null;
  const calculate = () => { result = calculateWaitingBusinessDays(status, start, end); };
  BeforeEachScenario(() => {
    start = null;
    end = null;
    status = 'warning';
    result = null;
  });

  Scenario('SC-1 Calcolo corretto dei giorni lavorativi durante la settimana', ({ Given, When, Then }) => {
    Given('un documento Da verificare da lunedì alle 09:00', () => { start = date('Lunedì', '09:00'); });
    When('il calcolo avviene mercoledì alle 09:00', () => { end = date('Mercoledì', '09:00'); calculate(); });
    Then('risultano 2 giorni lavorativi', () => { expect(result).toBe(2); });
  });

  ScenarioOutline('SC-2 Calcolo dei giorni lavorativi a cavallo del weekend', ({ Given, When, Then }, variables) => {
    Given('un documento Da verificare da <inizio> alle 10:00', () => { start = date(variables.inizio, '10:00'); });
    When('il calcolo avviene <fine> alle 10:00', () => {
      end = date(variables.fine, '10:00', offsets[variables.fine] < offsets[variables.inizio] ? 2 : 1);
      calculate();
    });
    Then('risultano <attesi> giorni lavorativi', () => { expect(result).toBe(Number(variables.attesi)); });
  });

  Scenario('SC-3 Documento non in stato Da verificare', ({ Given, When, Then }) => {
    Given('un documento approvato da 5 giorni', () => {
      status = 'ok'; start = date('Lunedì', '09:00'); end = date('Sabato', '09:00');
    });
    When('il sistema calcola il tempo di attesa', calculate);
    Then('il contatore non è valorizzato', () => {
      expect(result).toBeNull();
      expect(calculateWaitingBusinessDays('failed', start, end)).toBeNull();
      expect(calculateWaitingBusinessDays('not_applicable', start, end)).toBeNull();
      expect(calculateWaitingBusinessDays(undefined, start, end)).toBeNull();
    });
  });

  ScenarioOutline('SC-4 Calcolo dei giorni lavorativi con valori limite e soglie particolari', ({ Given, When, Then }, variables) => {
    Given('un documento Da verificare da <inizio> alle <ora_inizio>', () => { start = date(variables.inizio, variables.ora_inizio); });
    When('il calcolo avviene <fine> alle <ora_fine>', () => {
      end = date(variables.fine, variables.ora_fine, offsets[variables.fine] < offsets[variables.inizio] ? 2 : 1);
      calculate();
    });
    Then('risultano <attesi> giorni lavorativi', () => { expect(result).toBe(Number(variables.attesi)); });
  });

  ScenarioOutline('SC-5 Calcolo con dati mancanti o non validi', ({ Given, When, Then }, variables) => {
    Given('un documento Da verificare con data di ingresso <inizio>', () => { start = data(variables.inizio); });
    When('il calcolo usa la data <fine>', () => { end = data(variables.fine); calculate(); });
    Then('il contatore non è valorizzato', () => {
      expect(result).toBeNull();
      expect(calculateWaitingBusinessDays('warning', undefined, end)).toBeNull();
      expect(calculateWaitingBusinessDays('warning', start, undefined)).toBeNull();
    });
  });

  ScenarioOutline('SC-6 Permanenza a cavallo di più weekend', ({ Given, When, Then }, variables) => {
    Given('un documento Da verificare da <inizio> della settimana 1', () => { start = date(variables.inizio, '10:00'); });
    When('il calcolo avviene <fine> della settimana <settimana>', () => {
      end = date(variables.fine, '10:00', Number(variables.settimana)); calculate();
    });
    Then('risultano <attesi> giorni lavorativi', () => { expect(result).toBe(Number(variables.attesi)); });
  });

  Scenario('SC-7 Le festività infrasettimanali sono giorni lavorativi ordinari', ({ Given, When, Then }) => {
    Given('un documento Da verificare da mercoledì 24 dicembre 2025 alle 09:00', () => { start = new Date('2025-12-24T09:00:00Z'); });
    When('il calcolo avviene giovedì 25 dicembre 2025 alle 09:00', () => { end = new Date('2025-12-25T09:00:00Z'); calculate(); });
    Then('risultano 1 giorni lavorativi', () => {
      expect(result).toBe(1);
      expect(calculateWaitingBusinessDays('warning', new Date('2025-12-25T09:00:00Z'), new Date('2025-12-26T09:00:00Z'))).toBe(1);
    });
  });
});
