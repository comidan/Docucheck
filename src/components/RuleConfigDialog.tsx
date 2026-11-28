import { useMemo, useState } from 'react';
import { Beaker, Info, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { ExtractedFields, RuleCategory } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type OperationType =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'greater_than'
  | 'less_than'
  | 'greater_or_equal'
  | 'less_or_equal'
  | 'is_true'
  | 'is_false'
  | 'is_present'
  | 'is_empty';

type FieldKey = keyof ExtractedFields;

interface Condition {
  id: string;
  field: FieldKey | '';
  operation: OperationType | '';
  expectedValue: string;
}

interface RuleConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const categoryOptions: Array<{ value: RuleCategory; label: string; hint: string }> = [
  {
    value: 'coerenza_formale',
    label: 'Coerenza Formale',
    hint: 'Controlli di presenza, completezza e struttura dei dati.',
  },
  {
    value: 'conformita_normativa',
    label: 'Conformità Normativa',
    hint: 'Verifiche legate a obblighi normativi e contenuti richiesti.',
  },
  {
    value: 'correttezza_calcoli',
    label: 'Correttezza Calcoli',
    hint: 'Confronti numerici, soglie e simulazioni di ricalcolo.',
  },
];

const operationOptions: Array<{
  value: OperationType;
  label: string;
  description: string;
  example: string;
  requiresValue: boolean;
}> = [
  {
    value: 'equals',
    label: 'Equals',
    description: 'Corrispondenza esatta con il valore atteso.',
    example: 'Esempio: comunicazioneN = 1',
    requiresValue: true,
  },
  {
    value: 'not_equals',
    label: 'Not equal',
    description: 'Il valore deve essere diverso da quello atteso.',
    example: 'Esempio: saldoFinale != 0',
    requiresValue: true,
  },
  {
    value: 'contains',
    label: 'Contains',
    description: 'Il testo deve contenere una parola o frase specifica.',
    example: 'Esempio: dataEstratto contiene "2025"',
    requiresValue: true,
  },
  {
    value: 'not_contains',
    label: 'Does not contain',
    description: 'Il testo non deve contenere il valore indicato.',
    example: 'Esempio: dataEstratto non contiene "bozza"',
    requiresValue: true,
  },
  {
    value: 'greater_than',
    label: 'Greater than',
    description: 'Confronto numerico maggiore di.',
    example: 'Esempio: saldoIniziale > 1000',
    requiresValue: true,
  },
  {
    value: 'less_than',
    label: 'Less than',
    description: 'Confronto numerico minore di.',
    example: 'Esempio: ritenutaFiscale < 500',
    requiresValue: true,
  },
  {
    value: 'greater_or_equal',
    label: 'Greater or equal',
    description: 'Confronto numerico maggiore o uguale.',
    example: 'Esempio: giacenzaMediaBollo >= 0',
    requiresValue: true,
  },
  {
    value: 'less_or_equal',
    label: 'Less or equal',
    description: 'Confronto numerico minore o uguale.',
    example: 'Esempio: totaleInteressiNetti <= 1000',
    requiresValue: true,
  },
  {
    value: 'is_true',
    label: 'Is true',
    description: 'Verifica che il flag booleano sia vero.',
    example: 'Esempio: hasFITD è true',
    requiresValue: false,
  },
  {
    value: 'is_false',
    label: 'Is false',
    description: 'Verifica che il flag booleano sia falso.',
    example: 'Esempio: hasPostergate è false',
    requiresValue: false,
  },
  {
    value: 'is_present',
    label: 'Is present',
    description: 'Controlla che il campo esista e non sia nullo.',
    example: 'Esempio: saldoFinale presente',
    requiresValue: false,
  },
  {
    value: 'is_empty',
    label: 'Is empty',
    description: 'Controlla che il campo sia vuoto o non valorizzato.',
    example: 'Esempio: giacenzaMediaIsee vuota',
    requiresValue: false,
  },
];

const fieldOptions = [
  { value: 'dataEstratto', type: 'string', sample: '2025-03-31' },
  { value: 'comunicazioneN', type: 'number', sample: '1' },
  { value: 'saldoIniziale', type: 'number', sample: '1250.35' },
  { value: 'saldoFinale', type: 'number', sample: '1688.49' },
  { value: 'giacenzaMediaBollo', type: 'number', sample: '1543.11' },
  { value: 'giacenzaMediaIntestaz', type: 'number', sample: '1543.11' },
  { value: 'giacenzaMediaIsee', type: 'number', sample: '1822.00' },
  { value: 'saldoLiquidoFinale', type: 'number', sample: '850.32' },
  { value: 'saldoContabileFinale', type: 'number', sample: '900.00' },
  { value: 'totaleNumeriCreditori', type: 'number', sample: '12345' },
  { value: 'totaleNumeriDebitori', type: 'number', sample: '234' },
  { value: 'totaleInteressiLordi', type: 'number', sample: '42.10' },
  { value: 'ritenutaFiscale', type: 'number', sample: '11.16' },
  { value: 'totaleInteressiNetti', type: 'number', sample: '30.94' },
  { value: 'hasPostergate', type: 'boolean', sample: 'false' },
  { value: 'hasSogliaInfruttifera', type: 'boolean', sample: 'true' },
  { value: 'hasNote1And2', type: 'boolean', sample: 'true' },
  { value: 'hasFraseL214', type: 'boolean', sample: 'true' },
  { value: 'hasFITD', type: 'boolean', sample: 'true' },
  { value: 'hasTerminiApprovazione', type: 'boolean', sample: 'true' },
  { value: 'hasFirma', type: 'boolean', sample: 'true' },
  { value: 'hasTabeleFITD', type: 'boolean', sample: 'true' },
  { value: 'hasNote3', type: 'boolean', sample: 'false' },
  { value: 'hasRiepilogoSpese', type: 'boolean', sample: 'true' },
  { value: 'hasPianoSostituzione', type: 'boolean', sample: 'false' },
  { value: 'hasBoxIntCreditori', type: 'boolean', sample: 'true' },
  { value: 'hasBoxIntDebitori', type: 'boolean', sample: 'true' },
  { value: 'hasFraseIntDebitori', type: 'boolean', sample: 'false' },
  { value: 'hasFirmaScalare', type: 'boolean', sample: 'true' },
  { value: 'hasDateInPeriodoCompetenza', type: 'boolean', sample: 'true' },
  { value: 'hasFraseApprovazione', type: 'boolean', sample: 'true' },
] as const satisfies ReadonlyArray<{ value: FieldKey; type: 'string' | 'number' | 'boolean'; sample: string }>;

const getCategoryBadgeClass = (category: RuleCategory) => {
  switch (category) {
    case 'coerenza_formale':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'conformita_normativa':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'correttezza_calcoli':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
};

const getCategoryLabel = (category: RuleCategory) => {
  return categoryOptions.find((option) => option.value === category)?.label ?? category;
};

const requiresExpectedValue = (operation: OperationType | '') =>
  operationOptions.find((option) => option.value === operation)?.requiresValue ?? false;

const createEmptyCondition = (): Condition => ({
  id: crypto.randomUUID(),
  field: '',
  operation: '',
  expectedValue: '',
});

export default function RuleConfigDialog({ open, onOpenChange }: RuleConfigDialogProps) {
  const { toast } = useToast();
  const [ruleId, setRuleId] = useState('RULE_CUSTOM_001');
  const [ruleLabel, setRuleLabel] = useState('Verifica Custom');
  const [category, setCategory] = useState<RuleCategory>('coerenza_formale');
  const [description, setDescription] = useState(
    'Regola prototipale per dimostrare la configurazione visuale di controlli futuri.'
  );
  const [draftCondition, setDraftCondition] = useState<Condition>(createEmptyCondition());
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [validationError, setValidationError] = useState<string>('');

  const selectedOperation = useMemo(
    () => operationOptions.find((operation) => operation.value === draftCondition.operation),
    [draftCondition.operation]
  );

  const selectedField = useMemo(
    () => fieldOptions.find((field) => field.value === draftCondition.field),
    [draftCondition.field]
  );

  const previewPayload = useMemo(
    () => ({
      id: ruleId || 'RULE_CUSTOM_XXX',
      label: ruleLabel || 'Nuova regola mockup',
      category,
      description: description || 'Descrizione non specificata',
      conditions,
      prototype: true,
    }),
    [category, conditions, description, ruleId, ruleLabel]
  );

  const resetForm = () => {
    setRuleId('RULE_CUSTOM_001');
    setRuleLabel('Verifica Custom');
    setCategory('coerenza_formale');
    setDescription('Regola prototipale per dimostrare la configurazione visuale di controlli futuri.');
    setDraftCondition(createEmptyCondition());
    setConditions([]);
    setValidationError('');
  };

  const handleAddCondition = () => {
    if (!draftCondition.field || !draftCondition.operation) {
      setValidationError('Seleziona campo e operazione prima di aggiungere una condizione.');
      return;
    }

    if (requiresExpectedValue(draftCondition.operation) && !draftCondition.expectedValue.trim()) {
      setValidationError('Inserisci un valore atteso per l’operazione selezionata.');
      return;
    }

    setConditions((current) => [...current, draftCondition]);
    setDraftCondition(createEmptyCondition());
    setValidationError('');
  };

  const handleRemoveCondition = (conditionId: string) => {
    setConditions((current) => current.filter((condition) => condition.id !== conditionId));
  };

  const handleSave = () => {
    if (!ruleId.trim() || !ruleLabel.trim() || !description.trim()) {
      setValidationError('Compila ID, label e descrizione della regola.');
      return;
    }

    if (conditions.length === 0) {
      setValidationError('Aggiungi almeno una condizione per completare il mockup.');
      return;
    }

    const payload = {
      ...previewPayload,
      savedAt: new Date().toISOString(),
    };

    console.log('Rule configuration mockup payload:', payload);

    toast({
      title: 'Configurazione salvata (mockup)',
      description: 'La regola non viene persa nel backend: il payload è stato inviato in console.',
    });

    onOpenChange(false);
    resetForm();
  };

  const handleTestRule = () => {
    console.log('Rule test simulation (mock data):', {
      previewPayload,
      mockExtractedFields: {
        dataEstratto: '2025-03-31',
        comunicazioneN: 1,
        saldoIniziale: 1250.35,
        saldoFinale: 1688.49,
        hasFITD: true,
        hasFirma: true,
      },
      simulatedResult: conditions.length > 0 ? 'ok' : 'warning',
    });

    toast({
      title: 'Test regola eseguito',
      description: 'Simulazione completata su dati mock. Controlla la console per i dettagli.',
    });
  };

  const handlePreview = () => {
    console.log('Rule preview mockup:', previewPayload);

    toast({
      title: 'Anteprima aggiornata',
      description: 'La configurazione mockup è stata aggiornata per la demo.',
    });
  };

  return (
    <TooltipProvider>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          onOpenChange(nextOpen);
          if (!nextOpen) {
            resetForm();
          }
        }}
      >
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Configura Nuova Regola
                </DialogTitle>
                <DialogDescription>
                  Prototipo UX per configurare regole future con condition builder, preview e test simulato.
                </DialogDescription>
              </div>
              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                Feature prototipale
              </Badge>
            </div>
          </DialogHeader>

          <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50/70 p-4 text-sm text-amber-900">
            Questa interfaccia è una demo mockup: non crea regole reali nel motore di validazione e serve solo a
            mostrare come potrebbe funzionare una configurazione futura.
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-6">
              <Card>
                <CardContent className="space-y-5 pt-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="rule-id">Rule ID</Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-4 w-4 text-slate-400 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            Usa un identificativo univoco, ad esempio RULE_CUSTOM_001.
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="rule-id"
                        value={ruleId}
                        onChange={(event) => setRuleId(event.target.value)}
                        placeholder="RULE_CUSTOM_001"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="rule-label">Rule Label</Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-4 w-4 text-slate-400 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            Nome leggibile mostrato in catalogo e nei risultati di validazione.
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="rule-label"
                        value={ruleLabel}
                        onChange={(event) => setRuleLabel(event.target.value)}
                        placeholder="Verifica Custom"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-[0.7fr_1.3fr]">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label>Categoria</Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-4 w-4 text-slate-400 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            Scegli la famiglia di controllo in cui la regola verrebbe classificata.
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Select value={category} onValueChange={(value) => setCategory(value as RuleCategory)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          {categoryOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-slate-500">
                        {categoryOptions.find((option) => option.value === category)?.hint}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="rule-description">Description</Label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-4 w-4 text-slate-400 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            Descrivi in linguaggio business l’obiettivo della regola.
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <textarea
                        id="rule-description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        rows={4}
                        placeholder="Descrivi la logica della regola..."
                        className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-5 pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">Condition Builder</h3>
                      <p className="text-sm text-slate-500">
                        Combina campi estratti, operatori e valori attesi per comporre la logica della regola.
                      </p>
                    </div>
                    <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">
                      {conditions.length} condizioni
                    </Badge>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-[1fr_1fr_0.9fr_auto]">
                    <div className="space-y-2">
                      <Label>Field Selector</Label>
                      <Select
                        value={draftCondition.field}
                        onValueChange={(value) =>
                          setDraftCondition((current) => ({
                            ...current,
                            field: value as FieldKey,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona campo" />
                        </SelectTrigger>
                        <SelectContent>
                          {fieldOptions.map((field) => (
                            <SelectItem key={field.value} value={field.value}>
                              {field.value}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedField && (
                        <p className="text-xs text-slate-500">
                          Tipo: {selectedField.type} · Valore esempio: {selectedField.sample}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Operation Type</Label>
                      <Select
                        value={draftCondition.operation}
                        onValueChange={(value) =>
                          setDraftCondition((current) => ({
                            ...current,
                            operation: value as OperationType,
                            expectedValue: operationOptions.find((option) => option.value === value)?.requiresValue
                              ? current.expectedValue
                              : '',
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona operazione" />
                        </SelectTrigger>
                        <SelectContent>
                          {operationOptions.map((operation) => (
                            <SelectItem key={operation.value} value={operation.value}>
                              {operation.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedOperation && (
                        <p className="text-xs text-slate-500">
                          {selectedOperation.description} {selectedOperation.example}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="expected-value">Expected Value</Label>
                      <Input
                        id="expected-value"
                        type={selectedField?.type === 'number' ? 'number' : 'text'}
                        value={draftCondition.expectedValue}
                        disabled={!requiresExpectedValue(draftCondition.operation)}
                        onChange={(event) =>
                          setDraftCondition((current) => ({
                            ...current,
                            expectedValue: event.target.value,
                          }))
                        }
                        placeholder={
                          requiresExpectedValue(draftCondition.operation)
                            ? selectedField?.sample ?? 'Inserisci valore'
                            : 'Non richiesto'
                        }
                      />
                      <p className="text-xs text-slate-500">
                        {requiresExpectedValue(draftCondition.operation)
                          ? 'Valore usato solo a scopo dimostrativo nel mockup.'
                          : 'Per questa operazione il valore atteso non è necessario.'}
                      </p>
                    </div>

                    <div className="flex items-end">
                      <Button type="button" onClick={handleAddCondition} className="w-full lg:w-auto">
                        <Plus className="mr-2 h-4 w-4" />
                        Aggiungi
                      </Button>
                    </div>
                  </div>

                  {validationError && (
                    <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                      {validationError}
                    </div>
                  )}

                  <div className="space-y-3">
                    {conditions.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                        Nessuna condizione configurata. Aggiungi almeno un controllo per popolare l’anteprima.
                      </div>
                    ) : (
                      conditions.map((condition, index) => {
                        const conditionField = fieldOptions.find((field) => field.value === condition.field);
                        const conditionOperation = operationOptions.find(
                          (operation) => operation.value === condition.operation
                        );

                        return (
                          <div
                            key={condition.id}
                            className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="outline">Condizione {index + 1}</Badge>
                                <span className="font-medium text-slate-900">{condition.field}</span>
                                <span className="text-slate-500">{conditionOperation?.label}</span>
                                {conditionOperation?.requiresValue && (
                                  <code className="rounded bg-white px-2 py-1 text-xs text-slate-700">
                                    {condition.expectedValue}
                                  </code>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">
                                Tipo {conditionField?.type ?? 'n/d'} · {conditionOperation?.example}
                              </p>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveCondition(condition.id)}
                              className="text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Rimuovi
                            </Button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent className="space-y-4 pt-6">
                  <div className="flex items-center gap-2">
                    <Beaker className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold text-slate-900">Anteprima Regola</h3>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs text-slate-500">{previewPayload.id}</p>
                        <h4 className="mt-1 font-semibold text-slate-900">{previewPayload.label}</h4>
                      </div>
                      <Badge variant="outline" className={cn(getCategoryBadgeClass(category))}>
                        {getCategoryLabel(category)}
                      </Badge>
                    </div>

                    <p className="mt-3 text-sm text-slate-600">{previewPayload.description}</p>

                    <div className="mt-4 space-y-2">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Logica configurata
                      </p>
                      {conditions.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          Aggiungi condizioni per vedere qui il riepilogo della regola configurata.
                        </p>
                      ) : (
                        <ul className="space-y-2 text-sm text-slate-700">
                          {conditions.map((condition, index) => {
                            const operationLabel =
                              operationOptions.find((operation) => operation.value === condition.operation)?.label ??
                              condition.operation;

                            return (
                              <li key={condition.id} className="rounded-md bg-slate-50 px-3 py-2">
                                {index + 1}. <span className="font-medium">{condition.field}</span> · {operationLabel}
                                {requiresExpectedValue(condition.operation) ? ` · ${condition.expectedValue}` : ''}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <span>Stato preview: mockup pronto per demo</span>
                      <span>{conditions.length} condizioni</span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-800">Nota demo</p>
                    <p className="mt-1">
                      Il pulsante “Salva” mostra un toast e registra il payload in console.log. Nessuna regola viene
                      persa in backend o nel motore di validazione.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-3 pt-6">
                  <h3 className="font-semibold text-slate-900">Azioni demo</h3>
                  <div className="grid gap-3">
                    <Button type="button" variant="outline" onClick={handlePreview}>
                      Aggiorna Anteprima
                    </Button>
                    <Button type="button" variant="outline" onClick={handleTestRule}>
                      <Beaker className="mr-2 h-4 w-4" />
                      Test Rule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annulla
            </Button>
            <Button type="button" variant="secondary" onClick={handlePreview}>
              Preview
            </Button>
            <Button type="button" onClick={handleSave}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}

// Made with Bob