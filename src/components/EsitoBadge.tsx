import { CheckCircle, AlertTriangle, XCircle, Minus } from 'lucide-react';
import type { Esito } from '@/lib/types';

interface EsitoBadgeProps {
  esito: Esito;
  showIcon?: boolean;
}

const EsitoBadge = ({ esito, showIcon = true }: EsitoBadgeProps) => {
  const config = {
    ok: {
      label: 'OK',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-500',
      borderColor: 'border-emerald-500',
      Icon: CheckCircle,
    },
    warning: {
      label: 'Warning',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-500',
      borderColor: 'border-amber-500',
      Icon: AlertTriangle,
    },
    failed: {
      label: 'Non Conforme',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-500',
      borderColor: 'border-rose-500',
      Icon: XCircle,
    },
    not_applicable: {
      label: 'N/A',
      bgColor: 'bg-slate-100',
      textColor: 'text-slate-400',
      borderColor: 'border-slate-400',
      Icon: Minus,
    },
  };

  const configItem = config[esito];
  const { label, bgColor, textColor, Icon } = configItem;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}
    >
      {showIcon && <Icon className="w-4 h-4" />}
      {label}
    </span>
  );
};

export default EsitoBadge;

// Made with Bob
