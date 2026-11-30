import type { DocumentFilters } from '@/lib/document-filters';

const labels = { ok: 'OK', warning: 'Warning', failed: 'Non Conforme', not_applicable: 'Non applicabile' };

export default function FilterSummary(props: { filters: DocumentFilters } | { summary: string }) {
  if ('summary' in props) {
    return props.summary ? <p role="status" className="mt-2 text-sm text-slate-700">{props.summary}</p> : null;
  }
  const { filters } = props;
  return (
    <p aria-live="polite">
      Esito: {filters.esito ? labels[filters.esito] : 'Tutti'}; ricerca: {filters.search || 'vuota'}
    </p>
  );
}
