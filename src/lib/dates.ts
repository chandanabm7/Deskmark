import type { DateFormat } from '@/types/document';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Local calendar date as YYYY-MM-DD. Never use toISOString() for a date-only value. */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now);
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return false;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function parseIso(value: string): { y: number; m: number; d: number } | null {
  if (!isValidIsoDate(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return { y, m, d };
}

export function addDays(iso: string, days: number): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  const date = new Date(parts.y, parts.m - 1, parts.d);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = parseIso(fromIso);
  const b = parseIso(toIso);
  if (!a || !b) return 0;
  const aUtc = Date.UTC(a.y, a.m - 1, a.d);
  const bUtc = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((bUtc - aUtc) / 86_400_000);
}

/** True when a due date is strictly before today. */
export function isPastDue(dueDate: string, today: string): boolean {
  return isValidIsoDate(dueDate) && isValidIsoDate(today) && dueDate < today;
}

/** Format a date-only ISO value according to the chosen document format. */
export function formatDate(iso: string, format: DateFormat = 'dd MMM yyyy'): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  const { y, m, d } = parts;
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  switch (format) {
    case 'dd/MM/yyyy':
      return `${dd}/${mm}/${y}`;
    case 'MM/dd/yyyy':
      return `${mm}/${dd}/${y}`;
    case 'yyyy-MM-dd':
      return `${y}-${mm}-${dd}`;
    default:
      return `${dd} ${MONTHS_SHORT[m - 1] ?? ''} ${y}`;
  }
}

/** Short date for subjects: "5 Jan" (adds the year when it is not this year). */
export function formatDateShort(iso: string, today: string = todayIso()): string {
  const parts = parseIso(iso);
  const now = parseIso(today);
  if (!parts) return iso;
  const base = `${parts.d} ${MONTHS_SHORT[parts.m - 1] ?? ''}`;
  return now && now.y !== parts.y ? `${base} ${parts.y}` : base;
}

/** History stamp: "21 Dec, 4:12 pm". */
export function formatHistoryTime(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;
  const d = date.getDate();
  const month = MONTHS_SHORT[date.getMonth()] ?? '';
  const hours24 = date.getHours();
  const hours = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${d} ${month}, ${hours}:${minutes} ${hours24 >= 12 ? 'pm' : 'am'}`;
}

/** First and last ISO dates of the month containing `now`, in local time. */
export function monthRange(now: Date): { from: string; to: string } {
  return {
    from: toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: toIsoDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

export function monthLabel(month: number): string {
  return MONTHS_LONG[month] ?? '';
}
