import type { InvoiceDoc } from '@/types/document';
import type { DocumentTotals } from '@/lib/totals';
import { computeTotals } from '@/lib/totals';
import { formatDateShort, todayIso } from '@/lib/dates';
import { formatMoney, formatMoneyShort, formatNumber, formatQuantity } from '@/lib/money';
import { buildInvoiceUpiUri } from '@/lib/upi';
import { pdfFileName } from '@/lib/pdfFileName';

export interface EmailSummaryLine {
  description: string;
  quantity: string;
  amount: string;
}

export interface InvoiceEmailProps {
  doc: InvoiceDoc;
  totals: DocumentTotals;
  subject: string;
  message: string;
  preheader: string;
  reminder: boolean;
  qrSrc: string | null;
  logoSrc: string | null;
  summaryLines: EmailSummaryLine[];
  moreCount: number;
  amountLabel: string;
  amountText: string;
  dueLabel: string;
  dueText: string;
  totalText: string;
  subtotalText: string;
  taxText: string;
  taxRows: Array<{ label: string; value: string }>;
  showBreakup: boolean;
  bankRows: Array<{ label: string; value: string }>;
  attachmentName: string;
}

export function emailBalancePaise(doc: InvoiceDoc, totals: DocumentTotals): number {
  return doc.status === 'paid' ? totals.totalPaise : totals.balancePaise;
}

export function defaultEmailSubject(doc: InvoiceDoc, reminder = false): string {
  const totals = computeTotals(doc);
  const business = doc.business.name.trim() || 'InvoiceFlow';
  const amount = formatMoneyShort(emailBalancePaise(doc, totals), doc.currency);
  const due = formatDateShort(doc.dueDate, todayIso());
  if (doc.type === 'quote') {
    return `Quotation ${doc.number} from ${business}: ${amount} valid until ${due}`;
  }
  if (reminder) {
    return `Payment reminder: Invoice ${doc.number} from ${business}: ${amount} due ${due}`;
  }
  return `Invoice ${doc.number} from ${business}: ${amount} due ${due}`;
}

export function defaultEmailMessage(doc: InvoiceDoc, reminder = false): string {
  const business = doc.business.name.trim() || 'us';
  const client = doc.client.contact.trim() || doc.client.name.trim() || 'there';
  const totals = computeTotals(doc);
  const amount = formatMoneyShort(emailBalancePaise(doc, totals), doc.currency);
  const due = formatDateShort(doc.dueDate, todayIso());
  if (doc.type === 'quote') {
    return `Hi ${client},\n\nPlease find quotation ${doc.number} from ${business} attached, for ${amount}.\n\nTell me if you would like any changes. To go ahead, sign the quotation and send it back.\n\nThanks,\n${business}`;
  }
  if (reminder) {
    return `Hi ${client},\n\nThis is a friendly reminder that invoice ${doc.number} from ${business} for ${amount} was due on ${due}. The invoice is attached again for easy reference.\n\nIf you have already sent the payment, please ignore this note.\n\nThanks,\n${business}`;
  }
  return `Hi ${client},\n\nPlease find invoice ${doc.number} from ${business} attached for ${amount}, due on ${due}.\n\nPayment details and a UPI QR are in the invoice. Reply to this email if you have any questions.\n\nThanks,\n${business}`;
}

export function buildEmailPreheader(doc: InvoiceDoc, totals: DocumentTotals, reminder: boolean): string {
  const amount = formatMoneyShort(emailBalancePaise(doc, totals), doc.currency);
  const due = formatDateShort(doc.dueDate, todayIso());
  if (doc.type === 'quote') return `Quotation ${doc.number}: ${amount}, valid until ${due}`;
  if (doc.status === 'paid') return `Invoice ${doc.number} for ${amount} is paid`;
  if (reminder) return `${amount} was due on ${due} for invoice ${doc.number}`;
  return `${amount} due on ${due}`;
}

export function buildEmailProps(
  doc: InvoiceDoc,
  options: { message: string; reminder: boolean; qrSrc: string | null; logoSrc: string | null; subject?: string },
): InvoiceEmailProps {
  const totals = computeTotals(doc);
  const currency = doc.currency;
  const reminder = options.reminder;
  const balance = emailBalancePaise(doc, totals);
  const summaryLines: EmailSummaryLine[] = doc.items.slice(0, 5).map((item, index) => {
    const line = totals.lines[index];
    return {
      description: item.description.trim() || 'Item',
      quantity: formatQuantity(item.quantity),
      amount: formatNumber(line?.totalPaise ?? 0, currency),
    };
  });
  const moreCount = Math.max(0, doc.items.length - 5);
  const taxRows: Array<{ label: string; value: string }> = [];
  if (totals.hasTax) {
    if (totals.intraState) {
      taxRows.push({ label: doc.labels.cgst, value: formatMoney(totals.cgstPaise, currency) });
      taxRows.push({ label: doc.labels.sgst, value: formatMoney(totals.sgstPaise, currency) });
    } else {
      taxRows.push({ label: doc.labels.igst, value: formatMoney(totals.igstPaise, currency) });
    }
  }
  const bankRows: Array<{ label: string; value: string }> = [];
  if (doc.business.bankName.trim()) bankRows.push({ label: 'Bank', value: doc.business.bankName.trim() });
  if (doc.business.accountName.trim()) bankRows.push({ label: 'Account name', value: doc.business.accountName.trim() });
  if (doc.business.accountNumber.trim()) bankRows.push({ label: 'Account no.', value: doc.business.accountNumber.trim() });
  if (doc.business.ifsc.trim()) bankRows.push({ label: 'IFSC', value: doc.business.ifsc.trim() });

  const amountLabel =
    doc.status === 'paid'
      ? 'Amount paid'
      : doc.type === 'quote'
        ? doc.labels.total || 'Quote total'
        : reminder
          ? 'Amount due'
          : doc.labels.amountDue || 'Amount due';
  const dueLabel =
    doc.type === 'quote'
      ? doc.labels.dueDate || 'Valid until'
      : doc.status === 'paid'
        ? 'Paid on'
        : doc.status === 'overdue' || doc.status === 'sent'
          ? 'Due date'
          : 'Due date';
  const dueText =
    doc.status === 'paid' && doc.paidAt
      ? formatDateShort(doc.paidAt.slice(0, 10), todayIso())
      : formatDateShort(doc.dueDate, todayIso());

  return {
    doc,
    totals,
    subject: options.subject ?? defaultEmailSubject(doc, options.reminder),
    message: options.message,
    preheader: buildEmailPreheader(doc, totals, options.reminder),
    reminder: options.reminder,
    qrSrc: options.qrSrc,
    logoSrc: options.logoSrc,
    summaryLines,
    moreCount,
    amountLabel,
    amountText: formatMoney(balance, currency),
    dueLabel,
    dueText,
    subtotalText: formatMoney(totals.subtotalPaise, currency),
    taxText: formatMoney(totals.taxPaise, currency),
    totalText: formatMoney(totals.totalPaise, currency),
    taxRows,
    showBreakup: totals.hasDiscount || totals.hasTax,
    bankRows,
    attachmentName: pdfFileName(doc),
  };
}

export function buildEmailPaymentUri(doc: InvoiceDoc, totals: DocumentTotals): string | null {
  if (!doc.business.upiId.trim()) return null;
  return buildInvoiceUpiUri({
    upiId: doc.business.upiId,
    payeeName: doc.business.name || 'Business',
    amountPaise: emailBalancePaise(doc, totals),
    invoiceNumber: doc.number,
  });
}

/** Plain-text version of the same email, sent as the text part. */
export function buildEmailText(props: InvoiceEmailProps): string {
  const { doc, totals } = props;
  const lines: string[] = [];
  lines.push(doc.business.name || 'Invoice');
  lines.push('');
  lines.push(props.reminder ? 'Payment reminder' : doc.type === 'quote' ? 'Quotation' : 'Invoice');
  lines.push(`${doc.number} · ${props.dueLabel}: ${props.dueText}`);
  lines.push('');
  lines.push(props.message);
  lines.push('');
  lines.push('Items');
  for (const line of props.summaryLines) {
    lines.push(`- ${line.description} (${line.quantity}) ${line.amount}`);
  }
  if (props.moreCount > 0) lines.push(`- and ${props.moreCount} more items, see the attached PDF`);
  lines.push('');
  if (props.showBreakup) {
    lines.push(`Subtotal: ${props.subtotalText}`);
    if (totals.hasDiscount) lines.push(`Discount: -${formatMoney(totals.discountPaise, doc.currency)}`);
    for (const row of props.taxRows) lines.push(`${row.label}: ${row.value}`);
  }
  lines.push(`${props.amountLabel}: ${props.amountText}`);
  if (totals.advancePaise > 0) lines.push(`Advance received: -${formatMoney(totals.advancePaise, doc.currency)}`);
  lines.push('');
  lines.push(`The full PDF is attached as ${props.attachmentName}.`);
  if (doc.business.upiId.trim()) lines.push(`UPI ID: ${doc.business.upiId.trim()}`);
  for (const row of props.bankRows) lines.push(`${row.label}: ${row.value}`);
  lines.push('');
  lines.push(doc.business.name);
  if (doc.business.address) lines.push(doc.business.address);
  if (doc.business.gstin) lines.push(`GSTIN: ${doc.business.gstin}`);
  if (doc.business.email) lines.push(doc.business.email);
  if (doc.business.phone) lines.push(doc.business.phone);
  lines.push('');
  lines.push('Sent with InvoiceFlow');
  return lines.join('\n');
}
