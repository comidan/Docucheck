import type { RuleResult, Esito } from '../types.ts';

/**
 * Parse Italian date format (DD/MM/YYYY) and return Date object
 */
export function parseItalianDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;
  
  // Month is 0-indexed in JavaScript Date
  return new Date(year, month - 1, day);
}

/**
 * Get the last day of a quarter (31/03, 30/06, 30/09, 31/12)
 */
export function getQuarterEndDate(quarter: number, year: number): string {
  const quarterEndDays: Record<number, string> = {
    1: '31/03',
    2: '30/06',
    3: '30/09',
    4: '31/12',
  };
  
  const dayMonth = quarterEndDays[quarter];
  if (!dayMonth) return '';
  
  return `${dayMonth}/${year}`;
}

/**
 * Extract quarter number from period string like "Q1 2025"
 */
export function extractQuarterFromPeriod(periodo: string): { quarter: number; year: number } | null {
  if (!periodo) return null;
  
  const match = periodo.match(/Q(\d)\s+(\d{4})/);
  if (!match) return null;
  
  const quarter = parseInt(match[1], 10);
  const year = parseInt(match[2], 10);
  
  if (quarter < 1 || quarter > 4) return null;
  if (isNaN(year)) return null;
  
  return { quarter, year };
}

/**
 * Check if a date falls on the expected quarter end
 */
export function isValidQuarterEndDate(dateStr: string, periodo: string): boolean {
  const quarterInfo = extractQuarterFromPeriod(periodo);
  if (!quarterInfo) return false;
  
  const expectedDate = getQuarterEndDate(quarterInfo.quarter, quarterInfo.year);
  return dateStr === expectedDate;
}

/**
 * Determine worst-case outcome from a list of rule results
 * Priority: failed > warning > ok > not_applicable
 */
export function deriveGlobalOutcome(rules: RuleResult[]): Esito {
  if (!rules || rules.length === 0) return 'not_applicable';
  
  const outcomes = rules.map(r => r.esito);
  
  if (outcomes.includes('failed')) return 'failed';
  if (outcomes.includes('warning')) return 'warning';
  if (outcomes.includes('ok')) return 'ok';
  
  return 'not_applicable';
}

// Made with Bob