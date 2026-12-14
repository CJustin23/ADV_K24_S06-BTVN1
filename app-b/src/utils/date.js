export const CURRENT_USER = 'Nam';
export const DEFAULT_ROOMS_DATE = '2026-12-14';

/**
 * Formats an ISO date string (YYYY-MM-DD) for Vietnamese UI display (DD/MM/YYYY).
 */
export function formatDateVN(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!match) return String(isoDate || '');
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

/**
 * Formats a start and end time pair using an en-dash as shown in the design.
 */
export function formatTimeRange(startTime, endTime) {
  return `${startTime}\u2013${endTime}`;
}
