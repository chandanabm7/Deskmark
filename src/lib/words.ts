import type { Currency } from '@/types/document';

const ONES = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const CURRENCY_WORDS: Record<Currency, { major: string; minor: string }> = {
  INR: { major: 'Rupees', minor: 'Paise' },
  USD: { major: 'Dollars', minor: 'Cents' },
  EUR: { major: 'Euros', minor: 'Cents' },
  GBP: { major: 'Pounds', minor: 'Pence' },
  AED: { major: 'Dirhams', minor: 'Fils' },
};

function twoDigits(n: number): string {
  if (n < 20) return ONES[n] ?? '';
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return `${TENS[ten] ?? ''}${one ? ` ${ONES[one] ?? ''}` : ''}`;
}

function threeDigits(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundred > 0) parts.push(`${ONES[hundred] ?? ''} Hundred`);
  if (rest > 0) parts.push(twoDigits(rest));
  return parts.join(' ');
}

/** Indian numbering: crore, lakh, thousand, hundred. Supports 0 to 99,99,99,99,999. */
export function numberToIndianWords(value: number): string {
  let n = Math.max(0, Math.floor(value));
  if (n === 0) return 'Zero';
  const parts: string[] = [];
  const crore = Math.floor(n / 10_000_000);
  n %= 10_000_000;
  const lakh = Math.floor(n / 100_000);
  n %= 100_000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  if (crore > 0) parts.push(`${numberToIndianWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigits(thousand)} Thousand`);
  if (n > 0) parts.push(threeDigits(n));
  return parts.join(' ');
}

function numberToWesternWords(value: number): string {
  let n = Math.max(0, Math.floor(value));
  if (n === 0) return 'Zero';
  const scales = [
    [1_000_000_000, 'Billion'],
    [1_000_000, 'Million'],
    [1_000, 'Thousand'],
  ] as const;
  const parts: string[] = [];
  for (const [scale, name] of scales) {
    if (n >= scale) {
      parts.push(`${threeDigits(Math.floor(n / scale))} ${name}`);
      n %= scale;
    }
  }
  if (n > 0) parts.push(threeDigits(n));
  return parts.join(' ');
}

/** "Rupees Eleven Thousand Eight Hundred Only" / "Rupees ... and Fifty Paise Only". */
export function amountInWords(paise: number, currency: Currency = 'INR'): string {
  const abs = Math.abs(Math.trunc(paise));
  const major = Math.floor(abs / 100);
  const minor = abs % 100;
  const words = CURRENCY_WORDS[currency];
  const toWords = currency === 'INR' ? numberToIndianWords : numberToWesternWords;
  const majorWords = `${words.major} ${toWords(major)}`;
  const negative = paise < 0 ? 'Minus ' : '';
  if (minor > 0) return `${negative}${majorWords} and ${twoDigits(minor)} ${words.minor} Only`;
  return `${negative}${majorWords} Only`;
}
