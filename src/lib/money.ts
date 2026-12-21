import type { Currency } from '@/types/document';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'AED ',
};

export const CURRENCY_CODES: Record<Currency, string> = {
  INR: 'Rs',
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  AED: 'AED',
};

/** Divide two integers and round half up. Denominators used here are even. */
export function divRoundHalfUp(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    throw new Error('divRoundHalfUp needs a finite numerator and a positive denominator.');
  }
  const sign = numerator < 0 ? -1 : 1;
  const n = Math.abs(Math.trunc(numerator));
  const d = Math.trunc(denominator);
  return sign * Math.floor((n + d / 2) / d);
}

/** Round half up for non-negative values at a given number of decimals. */
export function roundHalfUp(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return divRoundHalfUp(Math.round(value * factor), factor);
}

/** Parse a user-typed rupee amount into integer paise without floating point. */
export function parseAmountToPaise(input: string): number | null {
  const clean = input.replace(/[₹,\s]/g, '').replace(/^Rs\.?/i, '');
  if (!/^\d{0,10}(\.\d{0,2})?$/.test(clean) || clean === '' || clean === '.') return null;
  const [whole = '0', fraction = ''] = clean.split('.');
  const paise = Number.parseInt(whole || '0', 10) * 100 + Number.parseInt(fraction.padEnd(2, '0') || '0', 10);
  return Number.isSafeInteger(paise) ? paise : null;
}

/** Plain editable amount: 7500.00 (no grouping, no symbol). */
export function formatPlainAmount(paise: number): string {
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(paise));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** Format integer paise into grouped digits with two decimals and no symbol. */
export function formatNumber(paise: number, currency: Currency = 'INR'): string {
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(paise));
  const whole = Math.floor(abs / 100);
  const fraction = String(abs % 100).padStart(2, '0');
  const grouped = currency === 'INR' ? groupIndian(whole) : groupWestern(whole);
  return `${sign}${grouped}.${fraction}`;
}

/** Format paise for the paper: ₹1,00,000.00 or Rs 1,00,000.00. */
export function formatMoney(
  paise: number,
  currency: Currency = 'INR',
  options: { code?: boolean; symbol?: boolean } = {},
): string {
  const { code = false, symbol = true } = options;
  const number = formatNumber(paise, currency);
  const negative = number.startsWith('-');
  const digits = negative ? number.slice(1) : number;
  const prefix = code ? `${CURRENCY_CODES[currency]} ` : symbol ? CURRENCY_SYMBOLS[currency] : '';
  return `${negative ? '-' : ''}${prefix}${digits}`;
}

/** Compact amount for subjects and toasts: Rs 11,800 (no decimals when whole). */
export function formatMoneyShort(paise: number, currency: Currency = 'INR'): string {
  const abs = Math.abs(Math.trunc(paise));
  const whole = Math.floor(abs / 100);
  const fraction = abs % 100;
  const grouped = currency === 'INR' ? groupIndian(whole) : groupWestern(whole);
  const digits = fraction === 0 ? grouped : `${grouped}.${String(fraction).padStart(2, '0')}`;
  return `${paise < 0 ? '-' : ''}${CURRENCY_CODES[currency]} ${digits}`;
}

export function groupIndian(value: number): string {
  const str = String(Math.trunc(Math.abs(value)));
  if (str.length <= 3) return str;
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${grouped},${lastThree}`;
}

export function groupWestern(value: number): string {
  return String(Math.trunc(Math.abs(value))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Convert integer paise to a major-unit number. Use only at display/API edges. */
export function paiseToMajor(paise: number): number {
  return paise / 100;
}

/** Parse quantity text into a number with up to three decimals. */
export function parseQuantity(input: string): number | null {
  const clean = input.replace(/[,\s]/g, '');
  if (!/^\d{0,7}(\.\d{0,3})?$/.test(clean) || clean === '' || clean === '.') return null;
  return Number(clean);
}

export function formatQuantity(quantity: number): string {
  if (!Number.isFinite(quantity)) return '0';
  const rounded = Math.round(quantity * 1000) / 1000;
  return String(rounded);
}

export function formatPlainQuantity(quantity: number): string {
  return formatQuantity(quantity);
}

/** Parse a percentage (0-100) with up to two decimals. */
export function parsePercent(input: string): number | null {
  const clean = input.replace(/[%\s]/g, '');
  if (!/^\d{0,3}(\.\d{0,2})?$/.test(clean) || clean === '' || clean === '.') return null;
  const value = Number(clean);
  return value <= 100 ? value : null;
}

export function formatPercent(percent: number): string {
  const rounded = Math.round(percent * 100) / 100;
  return `${rounded}%`;
}

export function formatPlainPercent(percent: number): string {
  return String(Math.round(percent * 100) / 100);
}

/** Validate a custom accent colour. */
export function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}
