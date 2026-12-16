import type { DocumentRecord, Esito, TipoDocumento } from './types';

export interface DocumentFilters {
  tipo: TipoDocumento | null;
  periodo: string | null;
  esito: Esito | null;
  search: string;
}

export function readFilters(params: URLSearchParams): DocumentFilters {
  const tipo = params.get('tipo');
  const esito = params.get('esito');
  return {
    tipo: tipo === 'ec_capitale' || tipo === 'ec_scalare' ? tipo : null,
    periodo: params.get('periodo') || null,
    esito: esito === 'ok' || esito === 'warning' || esito === 'failed' || esito === 'not_applicable' ? esito : null,
    search: params.get('search') ?? '',
  };
}

export function updateFilters(params: URLSearchParams, updates: Partial<DocumentFilters>): URLSearchParams {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(updates)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  return next;
}

export function detailUrl(id: string, params: URLSearchParams): string {
  const query = params.toString();
  return `/documenti/${encodeURIComponent(id)}${query ? `?${query}` : ''}`;
}

export function listUrl(search: string): string {
  return `/documenti${search}`;
}

const outcomeLabels: Record<string, string> = {
  ok: 'OK',
  failed: 'KO',
  warning: 'Da verificare',
  not_applicable: 'N/A',
};

function waitingGroup(doc: DocumentRecord): number {
  const days = doc.giorniAttesa;
  if (typeof days !== 'number' || !Number.isFinite(days) || days < 0) return 2;
  return days > 2 ? 0 : 1;
}

export function isPriorityDocument(doc: DocumentRecord): boolean {
  return waitingGroup(doc) === 0;
}

export function filterDocuments(
  documents: DocumentRecord[],
  filters: { esito: string | null; searchQuery: string; tipo: TipoDocumento | null; periodo: string | null },
) {
  const search = filters.searchQuery.slice(0, 255);
  const trimmed = search.trim();
  const activeSearch = trimmed.length >= 2 ? trimmed : '';
  const validOutcome = filters.esito !== null && Object.hasOwn(outcomeLabels, filters.esito);
  const error = filters.esito !== null && !validOutcome
    ? 'Valore filtro esito non consentito'
    : search && !trimmed ? 'Inserire una stringa di ricerca valida' : '';
  const parts = [
    validOutcome ? `Esito ${outcomeLabels[filters.esito!]}` : '',
    activeSearch ? `Ricerca '${activeSearch}'` : '',
  ].filter(Boolean);
  const query = activeSearch.toLowerCase();
  const result = error ? [] : documents.filter((doc) =>
    (!filters.tipo || doc.tipo === filters.tipo) &&
    (!filters.periodo || doc.periodo === filters.periodo) &&
    (!filters.esito || doc.esitoGlobale === filters.esito) &&
    (!query || doc.id.toLowerCase().includes(query) || doc.filename.toLowerCase().includes(query)),
  ).sort((a, b) => waitingGroup(a) - waitingGroup(b));
  return {
    documents: result,
    error,
    activeSearch,
    summary: parts.length ? `Filtri attivi: ${parts.join(' AND ')}` : '',
    emptyMessage: 'Nessun documento corrisponde ai criteri inseriti',
  };
}
