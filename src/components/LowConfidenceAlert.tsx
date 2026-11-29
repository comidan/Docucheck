import { AlertTriangle } from 'lucide-react';

interface LowConfidenceAlertProps {
  confidence: number;
}

const LOW_CONFIDENCE_THRESHOLD = 0.8;

export default function LowConfidenceAlert({ confidence }: LowConfidenceAlertProps) {
  if (!(confidence < LOW_CONFIDENCE_THRESHOLD)) return null;

  return (
    <div role="status" className="flex items-start gap-1 text-xs text-orange-600">
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Confidenza di estrazione bassa (&lt; 80%)</span>
    </div>
  );
}
