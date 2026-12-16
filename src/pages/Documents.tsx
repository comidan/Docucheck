import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';

import ConfidenceBar from '@/components/ConfidenceBar';
import DocumentTypeBadge from '@/components/DocumentTypeBadge';
import EmptyState from '@/components/EmptyState';
import EsitoBadge from '@/components/EsitoBadge';
import FilterSummary from '@/components/FilterSummary';
import LowConfidenceAlert from '@/components/LowConfidenceAlert';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import OutcomeFilter, { type OutcomeFilterValue } from '@/components/OutcomeFilter';
import PageHeader from '@/components/layout/PageHeader';
import ReviewStatusIndicator from '@/components/ReviewStatusIndicator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { DocumentRecord, Esito, TipoDocumento } from '@/lib/types';
import { detailUrl, filterDocuments, readFilters, updateFilters } from '@/lib/document-filters';
import { getDocumentOutcome } from '@/lib/document-outcomes';
import { formatDate } from '@/lib/utils';
import { mockDocuments } from '@/mock/documents';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;
const LOADING_DELAY_MS = 300;

const periodOptions = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026'] as const;

const outcomeOptions: { label: string; value: Esito }[] = [
  { label: 'OK', value: 'ok' },
  { label: 'Da verificare', value: 'warning' },
  { label: 'KO', value: 'failed' },
];

const typeOptions: { label: string; value: TipoDocumento }[] = [
  { label: 'EC Capitale', value: 'ec_capitale' },
  { label: 'EC Scalare', value: 'ec_scalare' },
];

const getRulesTone = (passedRules: number, totalRules: number) => {
  if (passedRules === totalRules) return 'text-emerald-600';
  if (passedRules <= Math.floor(totalRules / 2)) return 'text-rose-600';
  return 'text-amber-600';
};

const truncateFilename = (filename: string) => {
  if (filename.length <= 40) return filename;
  return `${filename.slice(0, 37)}...`;
};

const hasActiveFilters = ({
  tipo,
  periodo,
  esito,
  searchQuery,
}: {
  tipo: TipoDocumento | null;
  periodo: string | null;
  esito: string | null;
  searchQuery: string;
}) => Boolean(tipo || periodo || esito || searchQuery.trim());

const getDocumentRulesStats = (doc: DocumentRecord) => {
  const rules = doc.rules ?? [];
  const passed = rules.filter((rule) => rule.esito === 'ok').length;
  return {
    passed,
    total: rules.length,
  };
};

export default function Documents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { periodo, tipo, search } = readFilters(searchParams);
  const esito = searchParams.get('esito');
  const [searchQuery, setSearchQuery] = useState(search.slice(0, 255));
  const [outcomeInput, setOutcomeInput] = useState<OutcomeFilterValue>('Tutti');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), LOADING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(search.slice(0, 255));
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [search]);

  const result = useMemo(
    () => filterDocuments(
      mockDocuments.map((doc) => ({
        ...doc,
        esitoGlobale: getDocumentOutcome(doc.id, doc.esitoGlobale),
      })),
      { tipo, periodo, esito, searchQuery },
    ),
    [tipo, periodo, esito, searchQuery],
  );
  const filteredDocuments = result.documents;

  useEffect(() => {
    setCurrentPage(1);
  }, [tipo, periodo, esito, searchQuery]);

  const totalDocuments = mockDocuments.length;
  const filteredCount = filteredDocuments.length;
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const activeFilters = hasActiveFilters({ tipo, periodo, esito, searchQuery: search }) || esito !== null || Boolean(search);

  const paginatedDocuments = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredDocuments.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, filteredDocuments]);

  const pageNumbers = useMemo(() => {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }, [totalPages]);

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setSearchQuery('');
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="min-h-full bg-slate-50">
        <PageHeader
          title="Documenti"
          subtitle="Sfoglia e filtra gli estratti conto elaborati"
          breadcrumb={[
            { label: 'Home', href: '/' },
            { label: 'Documenti' },
          ]}
        />
        <div className="p-6">
          <LoadingSkeleton type="table" />
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-full bg-slate-50">
        <PageHeader
          title="Documenti"
          subtitle="Sfoglia e filtra gli estratti conto elaborati"
          breadcrumb={[
            { label: 'Home', href: '/' },
            { label: 'Documenti' },
          ]}
        />

        <div className="space-y-6 p-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid gap-4 xl:grid-cols-[minmax(280px,1.4fr)_180px_180px_180px_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search.slice(0, 255)}
                  onChange={(event) => setSearchParams(updateFilters(searchParams, { search: event.target.value.slice(0, 255) }), { replace: true })}
                  maxLength={255}
                  aria-label="Cerca per ID o nome file"
                  aria-invalid={result.error === 'Inserire una stringa di ricerca valida'}
                  placeholder="Cerca per ID o nome file..."
                  className="pl-10"
                />
              </div>

              <OutcomeFilter value={outcomeInput} onValueChange={setOutcomeInput} />

              <Select
                value={tipo ?? 'all'}
                onValueChange={(value) => setSearchParams(updateFilters(searchParams, { tipo: value === 'all' ? null : value as TipoDocumento }), { replace: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tutti i Tipi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tutti i Tipi</SelectItem>
                  {typeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={periodo ?? 'all'}
                onValueChange={(value) => setSearchParams(updateFilters(searchParams, { periodo: value === 'all' ? null : value }), { replace: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tutti i Periodi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tutti i Periodi</SelectItem>
                  {periodOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={esito ?? 'all'}
                onValueChange={(value) => setSearchParams(updateFilters(searchParams, { esito: value === 'all' ? null : value as Esito }), { replace: true })}
              >
                <SelectTrigger aria-label="Filtra per esito">
                  <SelectValue placeholder="Tutti gli Esiti" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tutti gli Esiti</SelectItem>
                  {outcomeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
                className="gap-2"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Pulisci Filtri
              </Button>
            </div>

            <p className="mt-2 text-xs text-slate-600">KO corrisponde a Non Conforme; Da verificare corrisponde a Warning.</p>
            <FilterSummary summary={result.summary} />
            {result.error && <p role="alert" className="mt-2 text-sm text-red-700">{result.error}</p>}
            <div className="mt-4 flex flex-col gap-1 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <p>Mostrando {filteredCount} di {totalDocuments} documenti</p>
              {activeFilters && !result.error && <p>{filteredCount} risultati corrispondono ai tuoi filtri</p>}
            </div>
            <div className="mt-2 text-sm text-slate-600">
              <FilterSummary filters={readFilters(searchParams)} />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {result.error ? null : filteredCount === 0 ? (
              <EmptyState
                title="Nessun documento trovato"
                description={result.emptyMessage}
                action={
                  activeFilters
                    ? {
                        label: 'Pulisci Filtri',
                        onClick: handleResetFilters,
                      }
                    : undefined
                }
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Nome File</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Periodo</TableHead>
                      <TableHead>Data Elaborazione</TableHead>
                      <TableHead>Confidenza</TableHead>
                      <TableHead>Regole</TableHead>
                      <TableHead>Esito</TableHead>
                      <TableHead className="text-right">Azioni</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedDocuments.map((doc) => {
                      const rulesStats = getDocumentRulesStats(doc);
                      const rulesTone = getRulesTone(rulesStats.passed, rulesStats.total);

                      return (
                        <TableRow key={doc.id} className={doc.esitoGlobale === 'warning' ? 'bg-amber-50/60' : undefined}>
                          <TableCell>
                            <Link
                              to={detailUrl(doc.id, searchParams)}
                              className="font-mono text-sm text-slate-900 transition-colors hover:text-blue-600"
                            >
                              {doc.id}
                            </Link>
                          </TableCell>
                          <TableCell className="max-w-[320px]">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="block truncate text-sm text-slate-700">
                                  {truncateFilename(doc.filename)}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>{doc.filename}</TooltipContent>
                            </Tooltip>
                          </TableCell>
                          <TableCell>
                            <DocumentTypeBadge tipo={doc.tipo} />
                          </TableCell>
                          <TableCell className="text-slate-700">{doc.periodo}</TableCell>
                          <TableCell className="text-slate-700">
                            {formatDate(doc.dataElaborazione)}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="w-20">
                                <ConfidenceBar confidence={doc.docuflowConfidence} />
                              </div>
                              <LowConfidenceAlert confidence={doc.docuflowConfidence} />
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`text-sm font-semibold ${rulesTone}`}>
                              {rulesStats.passed}/{rulesStats.total}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div>
                              {doc.esitoGlobale && <EsitoBadge esito={doc.esitoGlobale} showIcon />}
                              <ReviewStatusIndicator
                                esito={doc.esitoGlobale}
                                giorniAttesaVerifica={doc.giorniAttesaVerifica}
                              />
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Link
                              to={detailUrl(doc.id, searchParams)}
                              className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
                            >
                              Apri →
                            </Link>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-600">
                    Pagina {currentPage} di {totalPages}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    >
                      Precedente
                    </Button>

                    {pageNumbers.map((pageNumber) => (
                      <Button
                        key={pageNumber}
                        type="button"
                        variant={pageNumber === currentPage ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(pageNumber)}
                      >
                        {pageNumber}
                      </Button>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                    >
                      Successivo
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

// Made with Bob
