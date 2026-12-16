import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import type { Esito } from '@/lib/types';
import { Button } from '@/components/ui/button';
import EsitoBadge from '@/components/EsitoBadge';
import { validateMotivation, type MotivationErrors } from '@/lib/motivation';

interface MotivationFieldsProps {
  reason: string;
  text: string;
  errors: MotivationErrors;
  onReasonChange: (value: string) => void;
  onTextChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function MotivationFields({ reason, text, errors, onReasonChange, onTextChange, onSave, onCancel }: MotivationFieldsProps) {
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="motivation-reason" className="block text-sm font-medium">Motivo predefinito</label>
        <select
          id="motivation-reason"
          value={reason}
          onChange={(event) => onReasonChange(event.target.value)}
          aria-required="true"
          aria-invalid={!!errors.reason}
          aria-describedby={errors.reason ? 'motivation-reason-error' : undefined}
          className="mt-1 w-full rounded-md border border-slate-300 p-2"
        >
          <option value="">Selezionare un motivo</option>
          <option value="Errore Tecnico">Errore Tecnico</option>
        </select>
        {errors.reason && <p id="motivation-reason-error" role="alert" className="text-sm text-rose-700">{errors.reason}</p>}
      </div>
      <div>
        <label htmlFor="motivation-text" className="block text-sm font-medium">Testo libero (facoltativo, massimo 4000 caratteri)</label>
        <textarea
          id="motivation-text"
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          aria-invalid={!!errors.text}
          aria-describedby={errors.text ? 'motivation-text-error' : undefined}
          className="mt-1 w-full rounded-md border border-slate-300 p-2"
          rows={4}
        />
        {errors.text && <p id="motivation-text-error" role="alert" className="text-sm text-rose-700">{errors.text}</p>}
      </div>
      <div className="flex gap-2">
        <Button type="button" onClick={onSave}>Salva</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Annulla</Button>
      </div>
    </div>
  );
}

export default function ManualOutcome({
  initialOutcome,
  onOutcomeChange,
}: {
  initialOutcome: Esito;
  onOutcomeChange?: (outcome: Esito) => void;
}) {
  const [outcome, setOutcome] = useState(initialOutcome);
  const [pending, setPending] = useState<Esito | null>(null);
  const [reason, setReason] = useState('');
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<MotivationErrors>({});
  const outcomeRef = useRef<HTMLSelectElement>(null);

  const cancel = () => {
    setPending(null);
    setReason('');
    setText('');
    setErrors({});
  };
  const save = () => {
    const nextErrors = validateMotivation(reason, text);
    setErrors(nextErrors);
    if (nextErrors.reason || nextErrors.text || !pending || !['ok', 'warning', 'failed', 'not_applicable'].includes(pending)) return;
    setOutcome(pending);
    onOutcomeChange?.(pending);
    cancel();
  };

  return (
    <div className="space-y-2">
      <EsitoBadge esito={outcome} />
      <div>
        <label htmlFor="manual-outcome" className="block text-sm font-medium">Modifica esito documento</label>
        <select
          ref={outcomeRef}
          id="manual-outcome"
          value={outcome}
          onChange={(event) => {
            const next = event.target.value as Esito;
            if (next !== outcome) setPending(next);
          }}
          className="mt-1 rounded-md border border-slate-300 p-2 text-sm"
        >
          <option value="ok">OK</option>
          <option value="failed">KO (Non Conforme)</option>
          <option value="warning">Warning</option>
          <option value="not_applicable">N/A</option>
        </select>
      </div>
      <Dialog.Root open={pending !== null} onOpenChange={(open) => { if (!open) cancel(); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80" />
          <Dialog.Content
            aria-modal="true"
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg"
            onCloseAutoFocus={(event) => { event.preventDefault(); outcomeRef.current?.focus(); }}
          >
            <Dialog.Title className="text-lg font-semibold">Motivazione della modifica</Dialog.Title>
            <Dialog.Description className="mb-4 text-sm text-slate-600">
              Selezionare un motivo per confermare la modifica dell'esito. La modifica è valida solo in questa schermata.
            </Dialog.Description>
            <MotivationFields
              reason={reason}
              text={text}
              errors={errors}
              onReasonChange={setReason}
              onTextChange={setText}
              onSave={save}
              onCancel={cancel}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
