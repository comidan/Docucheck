import type { DocumentRecord, TipoDocumento } from './types';

const outcomeLabels: Record<string, string> = {
  ok: 'OK',
  failed: 'KO',
  warning: 'Da verificare',
  not_applicable: 'N/A',
};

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
  );
  return {
    documents: result,
    error,
    activeSearch,
    summary: parts.length ? `Filtri attivi: ${parts.join(' AND ')}` : '',
    emptyMessage: 'Nessun documento corrisponde ai criteri inseriti',
  };
}
