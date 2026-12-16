import type { Esito } from '@/lib/types';

interface ReviewStatusIndicatorProps {
  esito: Esito | undefined;
  giorniAttesaVerifica?: number;
}

export default function ReviewStatusIndicator({ esito, giorniAttesaVerifica }: ReviewStatusIndicatorProps) {
  if (esito !== 'warning') return null;

  const unitaGiorni = giorniAttesaVerifica === 1 ? 'giorno lavorativo' : 'giorni lavorativi';
  const etichetta = giorniAttesaVerifica === undefined
    ? 'In attesa di verifica'
    : `In attesa di verifica da ${giorniAttesaVerifica} ${unitaGiorni}`;

  return (
    <div
      role="status"
      aria-label={etichetta}
      className="mt-1 inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-900"
    >
      <span>In attesa di verifica</span>
      {giorniAttesaVerifica !== undefined && <span>{giorniAttesaVerifica} {unitaGiorni}</span>}
    </div>
  );
}
