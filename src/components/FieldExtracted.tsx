import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface FieldExtractedProps {
  label: string;
  value: string | number | undefined;
  confidence?: number;
}

const FieldExtracted = ({ label, value, confidence }: FieldExtractedProps) => {
  const displayValue = value !== undefined ? value : '-';
  const confidenceText = confidence !== undefined ? confidence.toFixed(2) : '';

  return (
    <div className="py-2 border-b border-slate-100 last:border-b-0">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600">{label}</span>
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">{displayValue}</span>
                  {value !== undefined && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs"
                    >
                      Extracted
                    </Badge>
                  )}
                </div>
              </TooltipTrigger>
              {value !== undefined && confidence !== undefined && (
                <TooltipContent>
                  <p className="text-xs">
                    Extracted by Docuflow-AI with confidence {confidenceText}
                  </p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
          {confidence !== undefined && (
            <span className="text-xs text-slate-500 min-w-[3rem] text-right">
              {confidenceText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default FieldExtracted;

// Made with Bob
