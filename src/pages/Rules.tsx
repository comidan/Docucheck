import { useState, useMemo, useEffect } from 'react';
import { Plus, Sparkles, Settings } from 'lucide-react';
import { mockDocuments } from '@/mock/documents';
import PageHeader from '@/components/layout/PageHeader';
import RuleConfigDialog from '@/components/RuleConfigDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import type { RuleCategory } from '@/lib/types';

interface RuleInfo {
  id: string;
  label: string;
  category: RuleCategory;
  applicableTo: 'ec_capitale' | 'ec_scalare';
  failureCount: number;
  totalCount: number;
  description: string;
}

// Descrizioni tecniche per tutte le regole
const ruleDescriptions: Record<string, string> = {
  // EC Capitale - Coerenza Formale
  RULE_DATA_PERIODO: 'Verifica che la data estratto corrisponda alla data di fine trimestre prevista (31/03, 30/06, 30/09 o 31/12)',
  RULE_COMUNICAZIONE_N: 'Controlla che il numero di comunicazione (1-4) corrisponda al numero del trimestre',
  RULE_SALDO_PRESENTE: 'Assicura che siano presenti sia il saldo iniziale che il saldo finale nel documento',
  
  // EC Capitale - Conformità Normativa
  RULE_GIACENZA_BOLLO_PRESENTE: 'Valida la presenza della giacenza media ai fini del calcolo dell\'imposta di bollo',
  RULE_GIACENZA_INTESTAZ_PRESENTE: 'Valida la presenza della giacenza media per la rendicontazione all\'intestatario',
  RULE_NOTE_1_2: 'Verifica la presenza delle note obbligatorie 1 e 2 relative ai termini e condizioni del conto',
  RULE_FRASE_L214_2011: 'Verifica la presenza della dicitura obbligatoria prevista dalla Legge 214/2011 sulla garanzia dei depositi',
  RULE_FITD: 'Assicura la presenza delle informazioni FITD (Fondo Interbancario di Tutela dei Depositi)',
  RULE_TERMINI_APPROVAZIONE: 'Verifica la presenza dei termini e condizioni per l\'approvazione dell\'estratto conto',
  RULE_FIRMA: 'Valida la presenza della firma autorizzata sull\'estratto conto',
  RULE_TABELLE_FITD_FINALI: 'Verifica la presenza delle tabelle FITD finali con i dettagli della protezione dei depositi',
  RULE_DATA_PERIODO_COMPETENZA: 'Ogni «DATA» deve essere compresa nel periodo di competenza (non la «VALUTA»)',
  RULE_FRASE_APPROVAZIONE: 'Frase conclusiva con i termini previsti per l\'approvazione dell\'estratto conto',
  RULE_PIANO_SOSTITUZIONE: 'Indicazione relativa al «Piano di sostituzione degli indici di riferimento»',
  RULE_GIACENZA_ISEE_Q4: 'Solo per Q4: valida la presenza della giacenza media ai fini ISEE (Indicatore Situazione Economica Equivalente)',
  RULE_NOTA_3_Q4: 'Solo per Q4: verifica la presenza della nota 3 relativa alle informazioni di riepilogo annuale',
  RULE_RIEPILOGO_SPESE_Q4: 'Solo per Q4: verifica la presenza del riepilogo annuale delle spese',
  RULE_PIANO_SOSTITUZIONE_Q4: 'Solo per Q4: verifica la presenza delle informazioni sul piano di sostituzione, se applicabile',
  
  // EC Capitale - Correttezza Calcoli (Phase 2)
  RULE_RICALCOLO_GIACENZA_BOLLO: 'Ricalcola la giacenza media ai fini del bollo e confronta con il valore estratto',
  RULE_RICALCOLO_GIACENZA_ISEE: 'Ricalcola la giacenza media ai fini ISEE e valida l\'accuratezza',
  
  // EC Scalare - Coerenza Formale
  RULE_DATA_31_12: 'Verifica che la data estratto sia il 31 dicembre (requisito per estratto conto annuale)',
  RULE_COMUNICAZIONE_1: 'Controlla che il numero di comunicazione sia 1 (estratto conto annuale)',
  RULE_POSTERGATE_NO_NUMERI: 'Se esistono movimenti postergati, verifica che i numeri creditori/debitori siano zero',
  
  // EC Scalare - Conformità Normativa
  RULE_BOX_INT_CREDITORI: 'Valida la presenza del box interessi creditori con dettaglio completo',
  RULE_BOX_INT_DEBITORI: 'Valida la presenza del box interessi debitori con dettaglio completo',
  RULE_SALDI_FINALI: 'Assicura che siano presenti sia il saldo liquido finale che il saldo contabile finale',
  RULE_FRASE_INT_DEBITORI: 'Se esistono interessi debitori, verifica la presenza della dicitura esplicativa obbligatoria',
  RULE_FIRMA_SCALARE: 'Valida la presenza della firma autorizzata sull\'estratto conto annuale',
  
  // EC Scalare - Correttezza Calcoli (Phase 2)
  RULE_RICALCOLO_NUMERI: 'Ricalcola i numeri creditori e debitori dai dettagli delle transazioni',
  RULE_RICALCOLO_INTERESSI_LORDI: 'Ricalcola gli interessi lordi e valida rispetto al valore estratto',
  RULE_RICALCOLO_RITENUTA: 'Ricalcola la ritenuta fiscale (26,5%) e verifica l\'accuratezza',
  RULE_SOGLIA_INFRUTTIFERA: 'Verifica la corretta applicazione della soglia di infruttuosità',
};

export default function Rules() {
  const [isLoading, setIsLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isRuleConfigOpen, setIsRuleConfigOpen] = useState(false);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  // Extract all unique rules from mock documents
  const allRules = useMemo(() => {
    const ruleMap = new Map<string, RuleInfo>();
    
    mockDocuments.forEach(doc => {
      if (!doc.rules) return;
      
      doc.rules.forEach(rule => {
        if (!ruleMap.has(rule.id)) {
          ruleMap.set(rule.id, {
            id: rule.id,
            label: rule.label,
            category: rule.category,
            applicableTo: doc.tipo,
            failureCount: 0,
            totalCount: 0,
            description: ruleDescriptions[rule.id] || 'Nessuna descrizione disponibile'
          });
        }
        
        const ruleInfo = ruleMap.get(rule.id)!;
        ruleInfo.totalCount++;
        if (rule.esito === 'failed') {
          ruleInfo.failureCount++;
        }
      });
    });
    
    return Array.from(ruleMap.values());
  }, []);

  // Filter rules by document type
  const ecCapitaleRules = useMemo(() => 
    allRules.filter(r => r.applicableTo === 'ec_capitale'),
    [allRules]
  );

  const ecScalareRules = useMemo(() => 
    allRules.filter(r => r.applicableTo === 'ec_scalare'),
    [allRules]
  );

  // Apply filters
  const filterRules = (rules: RuleInfo[]) => {
    return rules.filter(rule => {
      // Category filter
      if (categoryFilter !== 'all' && rule.category !== categoryFilter) {
        return false;
      }
      
      // All rules are now active, no status filter needed
      
      return true;
    });
  };

  const getCategoryBadgeColor = (category: RuleCategory) => {
    switch (category) {
      case 'coerenza_formale':
        return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'conformita_normativa':
        return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'correttezza_calcoli':
        return 'bg-sky-50 text-sky-600 border-sky-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getCategoryLabel = (category: RuleCategory) => {
    switch (category) {
      case 'coerenza_formale':
        return 'Coerenza Formale';
      case 'conformita_normativa':
        return 'Conformità Normativa';
      case 'correttezza_calcoli':
        return 'Correttezza Calcoli';
      default:
        return category;
    }
  };

  const getFailureRateColor = (rate: number) => {
    if (rate < 5) return 'text-green-600';
    if (rate < 15) return 'text-amber-600';
    return 'text-red-600';
  };

  const getFailureRateProgressStyle = (rate: number) => {
    if (rate < 5) return '#22c55e'; // green-500
    if (rate < 15) return '#f59e0b'; // amber-500
    return '#ef4444'; // red-500
  };

  const renderRulesTable = (rules: RuleInfo[]) => {
    const filteredRules = filterRules(rules);

    if (filteredRules.length === 0) {
      return (
        <div className="text-center py-12 text-slate-500">
          Nessuna regola corrisponde ai filtri selezionati
        </div>
      );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[180px]">ID Regola</TableHead>
            <TableHead className="w-[220px]">Nome Regola</TableHead>
            <TableHead className="w-[180px]">Categoria</TableHead>
            <TableHead className="w-[120px]">Stato</TableHead>
            <TableHead className="w-[140px]">Tasso Fallimento</TableHead>
            <TableHead>Descrizione</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredRules.map((rule) => {
            const failureRate = rule.totalCount > 0 
              ? (rule.failureCount / rule.totalCount) * 100 
              : 0;

            return (
              <TableRow key={rule.id}>
                <TableCell className="font-mono text-sm">{rule.id}</TableCell>
                <TableCell className="font-medium">{rule.label}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getCategoryBadgeColor(rule.category)}>
                    {getCategoryLabel(rule.category)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                    Attiva
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className={`font-medium ${getFailureRateColor(failureRate)}`}>
                        {failureRate.toFixed(1)}%
                      </span>
                      <span className="text-slate-500 text-xs">
                        {rule.failureCount}/{rule.totalCount}
                      </span>
                    </div>
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${failureRate}%`,
                          backgroundColor: getFailureRateProgressStyle(failureRate)
                        }}
                      />
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-slate-600">
                  {rule.description}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader
          title="Catalogo Regole"
          subtitle="Regole di validazione per l'elaborazione dei documenti"
          breadcrumb={[
            { label: 'Home', href: '/' },
            { label: 'Regole' }
          ]}
          actions={
            <Button type="button" disabled size="lg" className="bg-blue-600 hover:bg-blue-700">
              <Settings className="mr-2 h-5 w-5" />
              Configura Nuova Regola
            </Button>
          }
        />
        <div className="p-6">
          <LoadingSkeleton type="table" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Catalogo Regole"
        subtitle="Regole di validazione per l'elaborazione dei documenti"
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Regole' }
        ]}
        actions={
          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <Button
              type="button"
              onClick={() => setIsRuleConfigOpen(true)}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg"
            >
              <Settings className="mr-2 h-5 w-5" />
              Configura Nuova Regola
            </Button>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Mockup UX per prototipare regole future
            </div>
          </div>
        }
      />

      <div className="p-6">
        <Tabs defaultValue="ec_capitale" className="space-y-6">
          <TabsList>
            <TabsTrigger value="ec_capitale">
              Regole EC Capitale ({ecCapitaleRules.length})
            </TabsTrigger>
            <TabsTrigger value="ec_scalare">
              Regole EC Scalare ({ecScalareRules.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ec_capitale" className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-4 mb-6">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-slate-700 mb-2 block">
                      Categoria
                    </label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tutte le Categorie</SelectItem>
                        <SelectItem value="coerenza_formale">Coerenza Formale</SelectItem>
                        <SelectItem value="conformita_normativa">Conformità Normativa</SelectItem>
                        <SelectItem value="correttezza_calcoli">Correttezza Calcoli</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1">
                    <label className="text-sm font-medium text-slate-700 mb-2 block">
                      Stato
                    </label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tutti</SelectItem>
                        <SelectItem value="active">Attive</SelectItem>
                        <SelectItem value="phase2">Fase 2</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {renderRulesTable(ecCapitaleRules)}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ec_scalare" className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-4 mb-6">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-slate-700 mb-2 block">
                      Categoria
                    </label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tutte le Categorie</SelectItem>
                        <SelectItem value="coerenza_formale">Coerenza Formale</SelectItem>
                        <SelectItem value="conformita_normativa">Conformità Normativa</SelectItem>
                        <SelectItem value="correttezza_calcoli">Correttezza Calcoli</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {renderRulesTable(ecScalareRules)}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <RuleConfigDialog open={isRuleConfigOpen} onOpenChange={setIsRuleConfigOpen} />
      </div>
    </div>
  );
}

// Made with Bob
