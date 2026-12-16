import type { Esito } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

function businessMilliseconds(timestamp: number): number {
  const day = Math.floor(timestamp / DAY_MS);
  const weeks = Math.floor(day / 7);
  const remainingDays = day - weeks * 7;
  let weekdays = weeks * 5;

  for (let i = 0; i < remainingDays; i++) {
    const weekday = (i + 4) % 7;
    if (weekday !== 0 && weekday !== 6) weekdays++;
  }

  const weekday = ((day + 4) % 7 + 7) % 7;
  return weekdays * DAY_MS + (weekday !== 0 && weekday !== 6 ? timestamp - day * DAY_MS : 0);
}

export function calculateWaitingBusinessDays(
  esito: Esito | undefined,
  enteredAt: Date | null | undefined,
  calculatedAt: Date | null | undefined,
): number | null {
  if (esito !== 'warning' || !enteredAt || !calculatedAt) return null;

  const start = enteredAt.getTime();
  const end = calculatedAt.getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  if (end <= start) return 0;

  return Math.floor((businessMilliseconds(end) - businessMilliseconds(start)) / DAY_MS);
}
