export type Esito = 'ok' | 'warning' | 'failed' | 'not_applicable';

export type TipoDocumento = 'ec_capitale' | 'ec_scalare';

export type RuleCategory = 'coerenza_formale' | 'conformita_normativa' | 'correttezza_calcoli';

export interface RuleResult {
  id: string;
  label: string;
  category: RuleCategory;
  esito: Esito;
  detail?: string;
  expectedValue?: string;
  extractedValue?: string;
  isPhase2?: boolean;
}

export interface ExtractedFields {
  dataEstratto?: string;
  comunicazioneN?: number;
  saldoIniziale?: number;
  saldoFinale?: number;
  giacenzaMediaBollo?: number;
  giacenzaMediaIntestaz?: number;
  giacenzaMediaIsee?: number;
  saldoLiquidoFinale?: number;
  saldoContabileFinale?: number;
  totaleNumeriCreditori?: number;
  totaleNumeriDebitori?: number;
  totaleInteressiLordi?: number;
  ritenutaFiscale?: number;
  totaleInteressiNetti?: number;
  hasPostergate?: boolean;
  hasSogliaInfruttifera?: boolean;
  hasNote1And2?: boolean;
  hasFraseL214?: boolean;
  hasFITD?: boolean;
  hasTerminiApprovazione?: boolean;
  hasFirma?: boolean;
  hasTabeleFITD?: boolean;
  hasNote3?: boolean;
  hasRiepilogoSpese?: boolean;
  hasPianoSostituzione?: boolean;
  hasBoxIntCreditori?: boolean;
  hasBoxIntDebitori?: boolean;
  hasFraseIntDebitori?: boolean;
  hasFirmaScalare?: boolean;
  hasDateInPeriodoCompetenza?: boolean;
  hasFraseApprovazione?: boolean;
}

export interface ManualChange {
  timestamp: string;
  autore?: string | null;
  esitoPrecedente: string;
  esitoNuovo: string;
  motivo: string;
  testoLibero: string;
}

export interface DocumentRecord {
  id: string;
  tipo: TipoDocumento;
  periodo: string;
  dataElaborazione: string;
  filename: string;
  pagine: number;
  docuflowConfidence: number;
  estrattoCount: number;
  estratti: ExtractedFields;
  rules?: RuleResult[];
  esitoGlobale?: Esito;
  giorniAttesaVerifica?: number;
  modificheManuali?: ManualChange[];
}

// Made with Bob
