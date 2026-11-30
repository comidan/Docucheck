import type { DocumentFilters } from '@/lib/document-filters';

const labels = { ok: 'OK', warning: 'Warning', failed: 'Non Conforme', not_applicable: 'Non applicabile' };

export default function FilterSummary({ filters }: { filters: DocumentFilters }) {
  return (
    <p aria-live="polite">
      Esito: {filters.esito ? labels[filters.esito] : 'Tutti'}; ricerca: {filters.search || 'vuota'}
    </p>
  );
}
