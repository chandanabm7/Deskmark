import type { DocType, InvoiceDoc } from '@/types/document';

export function numberPrefix(type: DocType): 'INV' | 'QT' {
  return type === 'invoice' ? 'INV' : 'QT';
}

export function formatDocumentNumber(type: DocType, serial: number): string {
  const width = Math.max(4, String(serial).length);
  return `${numberPrefix(type)}-${String(serial).padStart(width, '0')}`;
}

/** Next number for a type: highest matching prefix + 1. Starts at 0001. */
export function nextDocumentNumber(
  documents: Pick<InvoiceDoc, 'type' | 'number'>[],
  type: DocType,
): string {
  const prefix = `${numberPrefix(type)}-`;
  let max = 0;
  for (const doc of documents) {
    if (!doc.number.startsWith(prefix)) continue;
    const suffix = doc.number.slice(prefix.length);
    if (!/^\d+$/.test(suffix)) continue;
    const n = Number.parseInt(suffix, 10);
    if (Number.isSafeInteger(n) && n > max) max = n;
  }
  return formatDocumentNumber(type, max + 1);
}

/** Keep a manually edited number inside sane limits. */
export function normalizeDocumentNumber(input: string, type: DocType): string {
  const clean = input.replace(/\s+/g, ' ').trim().slice(0, 32);
  if (clean) return clean;
  return formatDocumentNumber(type, 1);
}
