import type { DocumentRecord, Esito, TipoDocumento } from '@/lib/types';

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
    esito: esito === 'ok' || esito === 'warning' || esito === 'failed' ? esito : null,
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

export function filterDocuments(documents: DocumentRecord[], filters: DocumentFilters): DocumentRecord[] {
  const query = filters.search.trim().toLowerCase();
  return documents.filter((doc) =>
    (!filters.tipo || doc.tipo === filters.tipo) &&
    (!filters.periodo || doc.periodo === filters.periodo) &&
    (!filters.esito || doc.esitoGlobale === filters.esito) &&
    (!query || doc.id.toLowerCase().includes(query) || doc.filename.toLowerCase().includes(query))
  );
}
