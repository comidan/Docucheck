import { Card } from '@/components/ui/card';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import type { RuleResult } from '@/lib/types';

interface RuleRowProps {
  rule: RuleResult;
}

const RuleRow = ({ rule }: RuleRowProps) => {
  // Get icon and colors based on outcome
  const getStatusConfig = () => {
    switch (rule.esito) {
      case 'ok':
        return {
          Icon: CheckCircle,
          iconColor: 'text-emerald-500',
          borderColor: 'border-l-emerald-500',
          bgColor: '',
        };
      case 'warning':
        return {
          Icon: AlertTriangle,
          iconColor: 'text-amber-500',
          borderColor: 'border-l-amber-500',
          bgColor: '',
        };
      case 'failed':
        return {
          Icon: XCircle,
          iconColor: 'text-rose-500',
          borderColor: 'border-l-rose-500',
          bgColor: '',
        };
      default:
        return {
          Icon: CheckCircle,
          iconColor: 'text-slate-400',
          borderColor: 'border-l-slate-400',
          bgColor: '',
        };
    }
  };

  const { Icon, iconColor, borderColor, bgColor } = getStatusConfig();

  return (
    <Card className={`border-l-4 ${borderColor} ${bgColor} rounded-lg`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Status Icon */}
          <Icon className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`} />

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-900">{rule.label}</div>
            
            {rule.detail && (
              <div className="text-sm text-slate-600 mt-1">{rule.detail}</div>
            )}

            {/* Failed rule: show Expected vs Found */}
            {rule.esito === 'failed' && rule.expectedValue && rule.extractedValue && (
              <div className="mt-2 text-sm space-y-1">
                <div className="text-slate-600">
                  <span className="font-medium">Expected:</span> {rule.expectedValue}
                </div>
                <div className="text-rose-600">
                  <span className="font-medium">Found:</span> {rule.extractedValue}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default RuleRow;

// Made with Bob
