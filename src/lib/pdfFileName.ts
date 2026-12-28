import type { InvoiceDoc } from '@/types/document';

/** Safe PDF file name for downloads, email attachments and the email body text. */
export function pdfFileName(doc: Pick<InvoiceDoc, 'number'>): string {
  const safe = doc.number.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'invoice';
  return `${safe}.pdf`;
}
