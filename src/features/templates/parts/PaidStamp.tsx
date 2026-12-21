import type { InvoiceDoc } from '@/types/document';
import { formatDate, toIsoDate } from '@/lib/dates';

/** Automatic PAID stamp. It is part of the paper, so it appears in print and PDF too. */
export function PaidStamp({ doc }: { doc: InvoiceDoc }) {
  if (doc.status !== 'paid') return null;
  const paidDate = doc.paidAt ? toIsoDate(new Date(doc.paidAt)) : null;
  return (
    <div className="if-paid-stamp" aria-label="Paid">
      <span className="if-paid-word">PAID</span>
      {paidDate ? <span className="if-paid-date">{formatDate(paidDate, doc.dateFormat)}</span> : null}
    </div>
  );
}
