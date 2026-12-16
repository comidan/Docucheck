import type { Esito } from './types';

const outcomes = new Map<string, Esito>();

export function getDocumentOutcome(documentId: string, fallback?: Esito): Esito | undefined {
  return outcomes.get(documentId) ?? fallback;
}

export function setDocumentOutcome(documentId: string, outcome: Esito): void {
  outcomes.set(documentId, outcome);
}

export function resetDocumentOutcomes(): void {
  outcomes.clear();
}
