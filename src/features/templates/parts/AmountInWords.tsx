import type { InvoiceDoc } from '@/types/document';
import type { DocumentTotals } from '@/lib/totals';
import { amountInWords } from '@/lib/words';
import type { DocChangeHandler } from '../editTypes';
import { LabelText } from './LabelText';

export interface AmountInWordsProps {
  doc: InvoiceDoc;
  totals: DocumentTotals;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
}

/** Mandatory on the GST tax invoice: the grand total in words. */
export function AmountInWords({ doc, totals, editable, onChange, className }: AmountInWordsProps) {
  const target = totals.advancePaise > 0 ? totals.balancePaise : totals.totalPaise;
  return (
    <div className={`if-words ${className ?? ''}`}>
      <span className="if-words-label">
        <LabelText labelKey="words" labels={doc.labels} editable={editable} onChange={onChange} />
      </span>
      <span className="if-words-value">{amountInWords(target, doc.currency)}</span>
    </div>
  );
}
