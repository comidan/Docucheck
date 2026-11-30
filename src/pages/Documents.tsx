import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';

import ConfidenceBar from '@/components/ConfidenceBar';
import DocumentTypeBadge from '@/components/DocumentTypeBadge';
import EmptyState from '@/components/EmptyState';
import EsitoBadge from '@/components/EsitoBadge';
import LowConfidenceAlert from '@/components/LowConfidenceAlert';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import PageHeader from '@/components/layout/PageHeader';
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
import { formatDate } from '@/lib/utils';
import { mockDocuments } from '@/mock/documents';
import useFilterStore from '@/store/filters';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;
const LOADING_DELAY_MS = 300;

const periodOptions = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026'] as const;

const outcomeOptions: { label: string; value: Esito }[] = [
  { label: 'OK', value: 'ok' },
  { label: 'Warning', value: 'warning' },
  { label: 'Non Conforme', value: 'failed' },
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
  esito: Esito | null;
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
  const {
    periodo,
    tipo,
    esito,
    searchQuery,
    setPeriodo,
    setTipo,
    setEsito,
    setSearchQuery,
    reset,
  } = useFilterStore();

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const lastWrittenParams = useRef<string | null>(null);
  const applyingUrl = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), LOADING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput, setSearchQuery]);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (lastWrittenParams.current === searchParams.toString()) {
      lastWrittenParams.current = null;
      return;
    }

    applyingUrl.current = true;
    const urlTipo = searchParams.get('tipo') as TipoDocumento | null;
    const urlPeriodo = searchParams.get('periodo');
    const urlEsito = searchParams.get('esito') as Esito | null;
    const urlSearch = searchParams.get('search') ?? '';

    setTipo(urlTipo || null);
    setPeriodo(urlPeriodo || null);
    setEsito(urlEsito || null);
    setSearchQuery(urlSearch);
    setSearchInput(urlSearch);
  }, [searchParams, setEsito, setPeriodo, setSearchQuery, setTipo]);

  useEffect(() => {
    if (applyingUrl.current) {
      applyingUrl.current = false;
      return;
    }

    const nextParams = new URLSearchParams();

    if (tipo) nextParams.set('tipo', tipo);
    if (periodo) nextParams.set('periodo', periodo);
    if (esito) nextParams.set('esito', esito);
    if (searchQuery.trim()) nextParams.set('search', searchQuery.trim());

    const currentParamsString = searchParams.toString();
    const nextParamsString = nextParams.toString();

    if (currentParamsString !== nextParamsString) {
      lastWrittenParams.current = nextParamsString;
      setSearchParams(nextParams, { replace: true });
    }
  }, [tipo, periodo, esito, searchQuery, searchParams, setSearchParams]);

  const filteredDocuments = useMemo(() => {
    return mockDocuments.filter((doc) => {
      if (tipo && doc.tipo !== tipo) return false;
      if (periodo && doc.periodo !== periodo) return false;
      if (esito && doc.esitoGlobale !== esito) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          doc.id.toLowerCase().includes(query) ||
          doc.filename.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [tipo, periodo, esito, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [tipo, periodo, esito, searchQuery]);

  const totalDocuments = mockDocuments.length;
  const filteredCount = filteredDocuments.length;
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const activeFilters = hasActiveFilters({ tipo, periodo, esito, searchQuery });

  const paginatedDocuments = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredDocuments.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, filteredDocuments]);

  const pageNumbers = useMemo(() => {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }, [totalPages]);

  const handleResetFilters = () => {
    reset();
    setSearchInput('');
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
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Cerca per ID o nome file..."
                  className="pl-10"
                />
              </div>

              <Select
                value={tipo ?? 'all'}
                onValueChange={(value) => setTipo(value === 'all' ? null : (value as TipoDocumento))}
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
                onValueChange={(value) => setPeriodo(value === 'all' ? null : value)}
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
                onValueChange={(value) => setEsito(value === 'all' ? null : (value as Esito))}
              >
                <SelectTrigger>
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

            <div className="mt-4 flex flex-col gap-1 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <p>Mostrando {filteredCount} di {totalDocuments} documenti</p>
              {activeFilters && <p>{filteredCount} risultati corrispondono ai tuoi filtri</p>}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {filteredCount === 0 ? (
              <EmptyState
                title="Nessun documento trovato"
                description="Prova a modificare i filtri o la query di ricerca"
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
                        <TableRow key={doc.id}>
                          <TableCell>
                            <Link
                              to={`/documenti/${doc.id}`}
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
                            {doc.esitoGlobale && <EsitoBadge esito={doc.esitoGlobale} showIcon />}
                          </TableCell>
                          <TableCell className="text-right">
                            <Link
                              to={`/documenti/${doc.id}`}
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
