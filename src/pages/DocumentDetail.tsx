import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { mockDocuments } from '@/mock/documents';
import PageHeader from '@/components/layout/PageHeader';
import ManualOutcome from '@/components/ManualOutcome';
import DocumentTypeBadge from '@/components/DocumentTypeBadge';
import FieldExtracted from '@/components/FieldExtracted';
import RuleRow from '@/components/RuleRow';
import EmptyState from '@/components/EmptyState';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import ManualChangeHistory from '@/components/ManualChangeHistory';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, Download, FileText } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import type { RuleResult, ExtractedFields } from '@/lib/types';
import { listUrl } from '@/lib/document-filters';
import { getDocumentOutcome, setDocumentOutcome } from '@/lib/document-outcomes';

// Field labels mapping
const fieldLabels: Record<string, string> = {
  dataEstratto: 'Data Estratto',
  comunicazioneN: 'Comunicazione N.',
  saldoIniziale: 'Saldo Iniziale',
  saldoFinale: 'Saldo Finale',
  giacenzaMediaBollo: 'Giacenza Media (Bollo)',
  giacenzaMediaIntestaz: 'Giacenza Media (Intestatario)',
  giacenzaMediaIsee: 'Giacenza Media (ISEE)',
  saldoLiquidoFinale: 'Saldo Liquido Finale',
  saldoContabileFinale: 'Saldo Contabile Finale',
  totaleNumeriCreditori: 'Totale Numeri Creditori',
  totaleNumeriDebitori: 'Totale Numeri Debitori',
  totaleInteressiLordi: 'Totale Interessi Lordi',
  ritenutaFiscale: 'Ritenuta Fiscale',
  totaleInteressiNetti: 'Totale Interessi Netti',
  hasPostergate: 'Ha Postergate',
  hasSogliaInfruttifera: 'Ha Soglia Infruttifera',
  hasNote1And2: 'Ha Note 1 e 2',
  hasFraseL214: 'Ha Frase L.214',
  hasFITD: 'Ha FITD',
  hasTerminiApprovazione: 'Ha Termini Approvazione',
  hasFirma: 'Ha Firma',
  hasTabeleFITD: 'Ha Tabelle FITD',
  hasNote3: 'Ha Nota 3',
  hasRiepilogoSpese: 'Ha Riepilogo Spese',
  hasPianoSostituzione: 'Ha Piano Sostituzione',
  hasBoxIntCreditori: 'Ha Box Int. Creditori',
  hasBoxIntDebitori: 'Ha Box Int. Debitori',
  hasFraseIntDebitori: 'Ha Frase Int. Debitori',
  hasFirmaScalare: 'Ha Firma Scalare',
};

export default function DocumentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { search } = useLocation();
  const documentsUrl = listUrl(search);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const document = mockDocuments.find((doc) => doc.id === id);

  if (isLoading) {
    return <LoadingSkeleton type="card" />;
  }

  if (!document) {
    return (
      <div className="p-6">
        <EmptyState
          title="Documento non trovato"
          description="Il documento che stai cercando non esiste o è stato rimosso."
          action={{
            label: 'Torna ai Documenti',
            onClick: () => navigate(documentsUrl),
          }}
        />
      </div>
    );
  }

  // Sort rules by severity
  const sortRules = (rules: RuleResult[]) => {
    const order = { failed: 0, warning: 1, ok: 2, not_applicable: 3 };
    return [...rules].sort((a, b) => order[a.esito] - order[b.esito]);
  };

  // Filter rules by category
  const allRules = document.rules || [];
  const rulesByCategory = {
    all: sortRules(allRules),
    coerenza_formale: sortRules(allRules.filter((r) => r.category === 'coerenza_formale')),
    conformita_normativa: sortRules(allRules.filter((r) => r.category === 'conformita_normativa')),
    correttezza_calcoli: sortRules(allRules.filter((r) => r.category === 'correttezza_calcoli')),
  };

  // Calculate summary stats
  const stats = {
    passed: allRules.filter((r) => r.esito === 'ok').length,
    warnings: allRules.filter((r) => r.esito === 'warning').length,
    failed: allRules.filter((r) => r.esito === 'failed').length,
  };

  // Get extracted fields
  const getExtractedFields = (estratti: ExtractedFields) => {
    return Object.entries(estratti)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => ({
        key,
        label: fieldLabels[key] || key,
        value,
      }));
  };

  const extractedFields = getExtractedFields(document.estratti);

  // Format field value
  const formatFieldValue = (key: string, value: any): string => {
    if (typeof value === 'boolean') {
      return value ? 'Sì' : 'No';
    }
    if (key.includes('saldo') || key.includes('giacenza') || key.includes('totale') || key.includes('ritenuta')) {
      return formatCurrency(value as number);
    }
    if (key === 'dataEstratto') {
      return formatDate(value as string);
    }
    return String(value);
  };

  const handleExportChecklist = () => {
    toast({
      title: 'Esportazione Completata',
      description: 'Checklist esportata in CSV (simulazione)',
    });
  };

  const handleExportRules = () => {
    toast({
      title: 'Esportazione Completata',
      description: 'Risultati regole esportati in CSV (simulazione)',
    });
  };

  return (
    <div>
      <PageHeader
        title={document.id}
        subtitle={document.filename}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Documenti', href: documentsUrl },
          { label: document.id },
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(documentsUrl)}>
              Torna ai Documenti
            </Button>
            <Button onClick={handleExportChecklist}>
              <Download className="w-4 h-4 mr-2" />
              Esporta Checklist
            </Button>
          </div>
        }
      />

      <div className="p-6">
        <div className="grid grid-cols-5 gap-6">
          {/* Left Column - Document Panel (40%) */}
          <div className="col-span-2 space-y-6">
            {/* Document Info Card */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate">{document.filename}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <DocumentTypeBadge tipo={document.tipo} />
                    </div>
                    <ManualOutcome
                      key={document.id}
                      initialOutcome={getDocumentOutcome(document.id, document.esitoGlobale) ?? 'ok'}
                      onOutcomeChange={(outcome) => setDocumentOutcome(document.id, outcome)}
                    />
                  </div>
                  <FileText className="w-8 h-8 text-slate-400 flex-shrink-0 ml-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Periodo:</span>
                    <span className="font-medium text-slate-900">{document.periodo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Data Elaborazione:</span>
                    <span className="font-medium text-slate-900">
                      {formatDate(document.dataElaborazione)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Pagine:</span>
                    <span className="font-medium text-slate-900">{document.pagine}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Estratti:</span>
                    <span className="font-medium text-slate-900">{document.estrattoCount}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Extracted Fields Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Campi Estratti</CardTitle>
                <p className="text-sm text-slate-600 mt-1">
                  Estratto da Docuflow-AI con confidenza {document.docuflowConfidence.toFixed(2)}
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-1">
                  {extractedFields.map((field) => (
                    <FieldExtracted
                      key={field.key}
                      label={field.label}
                      value={formatFieldValue(field.key, field.value)}
                      confidence={document.docuflowConfidence}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Redacted Information Card */}
            <Card className="bg-slate-50 border-slate-200">
              <CardHeader>
                <CardTitle className="text-base text-slate-700">Informazioni Oscurate</CardTitle>
                <p className="text-sm text-slate-500 mt-1">
                  Campi PII non disponibili per l'estrazione
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {['Numero Conto', 'IBAN', 'Intestatario Conto'].map((field) => (
                    <div
                      key={field}
                      className="flex items-center gap-2 text-sm text-slate-500"
                      title="Campo oscurato negli estratti originali, non disponibile per l'estrazione"
                    >
                      <Lock className="w-4 h-4" />
                      <span>{field}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Rule Execution Panel (60%) */}
          <div className="col-span-3 space-y-6">
            <ManualChangeHistory changes={document.modificheManuali} />
            {/* Summary Stats */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                        {stats.passed} superati
                      </Badge>
                    </div>
                    {stats.warnings > 0 && (
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                          {stats.warnings} avvisi
                        </Badge>
                      </div>
                    )}
                    {stats.failed > 0 && (
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">
                          {stats.failed} falliti
                        </Badge>
                      </div>
                    )}
                  </div>
                  <span className="text-sm text-slate-600">
                    Totale: {allRules.length} regole
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Rules Tabs */}
            <Card>
              <CardContent className="pt-6">
                <Tabs defaultValue="all" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">Tutte le Regole</TabsTrigger>
                    <TabsTrigger value="coerenza_formale">Coerenza Formale</TabsTrigger>
                    <TabsTrigger value="conformita_normativa">Conformità Normativa</TabsTrigger>
                    <TabsTrigger value="correttezza_calcoli">Correttezza Calcoli</TabsTrigger>
                  </TabsList>

                  <TabsContent value="all" className="mt-6 space-y-3">
                    {rulesByCategory.all.length > 0 ? (
                      rulesByCategory.all.map((rule) => <RuleRow key={rule.id} rule={rule} />)
                    ) : (
                      <div className="text-center py-8 text-slate-500">Nessuna regola eseguita</div>
                    )}
                  </TabsContent>

                  <TabsContent value="coerenza_formale" className="mt-6 space-y-3">
                    {rulesByCategory.coerenza_formale.length > 0 ? (
                      rulesByCategory.coerenza_formale.map((rule) => (
                        <RuleRow key={rule.id} rule={rule} />
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-500">
                        Nessuna regola di coerenza formale
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="conformita_normativa" className="mt-6 space-y-3">
                    {rulesByCategory.conformita_normativa.length > 0 ? (
                      rulesByCategory.conformita_normativa.map((rule) => (
                        <RuleRow key={rule.id} rule={rule} />
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-500">
                        Nessuna regola di conformità normativa
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="correttezza_calcoli" className="mt-6 space-y-3">
                    {rulesByCategory.correttezza_calcoli.length > 0 ? (
                      rulesByCategory.correttezza_calcoli.map((rule) => (
                        <RuleRow key={rule.id} rule={rule} />
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-500">
                        Nessuna regola di correttezza calcoli
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Export Button */}
            <div className="flex justify-end">
              <Button onClick={handleExportRules} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Esporta Risultati Regole
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
