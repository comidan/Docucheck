import { AlertTriangle } from 'lucide-react';
import type { Esito } from '@/lib/types';

interface PendingDaysAlertProps {
  status: Esito | undefined;
  waitingDays: unknown;
}

const WAITING_DAYS_THRESHOLD = 2;

export default function PendingDaysAlert({ status, waitingDays }: PendingDaysAlertProps) {
  if (
    status !== 'warning' ||
    typeof waitingDays !== 'number' ||
    !Number.isFinite(waitingDays) ||
    waitingDays <= WAITING_DAYS_THRESHOLD
  ) {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="In attesa da oltre 2 giorni"
      className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900"
    >
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>In attesa da oltre 2 giorni: {waitingDays} giorni</span>
    </div>
  );
}
