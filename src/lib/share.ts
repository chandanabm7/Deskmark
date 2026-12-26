import type { InvoiceDoc } from '@/types/document';
import { formatDate } from './dates';
import { formatMoney } from './money';
import { computeTotals } from './totals';

/**
 * Build a clean plain-text invoice/quote summary suitable for WhatsApp, SMS, or email.
 */
export function buildInvoiceShareText(doc: InvoiceDoc): string {
  const totals = computeTotals(doc);
  const title = doc.labels.documentTitle || (doc.type === 'quote' ? 'Quotation' : 'Invoice');
  const payable = doc.status === 'paid' ? totals.totalPaise : totals.balancePaise;
  const amountText = formatMoney(payable, doc.currency);
  const dueLabel = doc.type === 'quote' ? 'Valid until' : 'Due date';
  const lines: string[] = [];

  lines.push(`${title} ${doc.number}`);
  if (doc.business.name.trim()) lines.push(`From: ${doc.business.name.trim()}`);
  if (doc.client.name.trim()) lines.push(`To: ${doc.client.name.trim()}`);
  lines.push(`Date: ${formatDate(doc.issueDate, doc.dateFormat)}`);
  lines.push(`${dueLabel}: ${formatDate(doc.dueDate, doc.dateFormat)}`);
  lines.push(doc.status === 'paid' ? `Total (Paid): ${amountText}` : `Amount due: ${amountText}`);

  if (doc.status !== 'paid') {
    if (doc.business.upiId.trim()) {
      lines.push('');
      lines.push(`Pay via UPI: ${doc.business.upiId.trim()}`);
    }
    const bankParts = [
      doc.business.bankName.trim() ? `Bank: ${doc.business.bankName.trim()}` : '',
      doc.business.accountName.trim() ? `A/C Name: ${doc.business.accountName.trim()}` : '',
      doc.business.accountNumber.trim() ? `A/C No.: ${doc.business.accountNumber.trim()}` : '',
      doc.business.ifsc.trim() ? `IFSC: ${doc.business.ifsc.trim()}` : '',
    ].filter(Boolean);
    if (bankParts.length > 0) {
      lines.push('');
      lines.push(...bankParts);
    }
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(doc: InvoiceDoc): string {
  const text = encodeURIComponent(buildInvoiceShareText(doc));
  const rawPhone = doc.client.phone.replace(/[^\d]/g, '');
  if (rawPhone.length >= 10) {
    const normalized = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    return `https://wa.me/${normalized}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}
