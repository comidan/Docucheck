import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { deriveGlobalOutcome } from '../../src/lib/rules/helpers.ts';
import type { Esito, RuleResult } from '../../src/lib/types.ts';

// Example of the convention: one .feature per Jira story in specs/, one spec file here that
// binds every scenario. Scenario IDs (SC-n) appear in the test names.
const feature = await loadFeature('specs/ESEMPIO-0.feature');

const rule = (esito: Esito, i: number): RuleResult => ({
  id: `R${i}`,
  label: `Regola ${i}`,
  category: 'coerenza_formale',
  esito,
});

describeFeature(feature, ({ Scenario }) => {
  Scenario('SC-1 Una regola fallita rende fallito il documento', ({ Given, When, Then }) => {
    let rules: RuleResult[] = [];
    let outcome: Esito;
    Given('regole con esiti "ok", "warning" e "failed"', () => {
      rules = (['ok', 'warning', 'failed'] as Esito[]).map(rule);
    });
    When("calcolo l'esito globale", () => {
      outcome = deriveGlobalOutcome(rules);
    });
    Then('l\'esito globale è "failed"', () => {
      expect(outcome).toBe('failed');
    });
  });

  Scenario("SC-2 Senza regole fallite prevale l'avviso", ({ Given, When, Then }) => {
    let rules: RuleResult[] = [];
    let outcome: Esito;
    Given('regole con esiti "ok" e "warning"', () => {
      rules = (['ok', 'warning'] as Esito[]).map(rule);
    });
    When("calcolo l'esito globale", () => {
      outcome = deriveGlobalOutcome(rules);
    });
    Then('l\'esito globale è "warning"', () => {
      expect(outcome).toBe('warning');
    });
  });

  Scenario('SC-3 Un documento senza regole non è valutabile', ({ Given, When, Then }) => {
    let rules: RuleResult[] = [];
    let outcome: Esito;
    Given('nessuna regola applicata', () => {
      rules = [];
    });
    When("calcolo l'esito globale", () => {
      outcome = deriveGlobalOutcome(rules);
    });
    Then('l\'esito globale è "not_applicable"', () => {
      expect(outcome).toBe('not_applicable');
    });
  });
});
