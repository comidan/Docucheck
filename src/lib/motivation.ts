export type MotivationErrors = { reason?: string; text?: string };

export function validateMotivation(reason: string, text: string): MotivationErrors {
  const errors: MotivationErrors = {};
  if (reason !== 'Errore Tecnico') errors.reason = 'Selezionare un motivo predefinito';
  if (text.length > 4000) errors.text = 'superato il limite massimo di 4000 caratteri';
  else if (text.length > 0 && !text.trim()) errors.text = 'Il testo libero non può contenere solo spazi vuoti';
  return errors;
}
