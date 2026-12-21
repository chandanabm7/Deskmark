import type { InvoiceDoc, LabelKey } from '@/types/document';
import type { DocumentTotals } from '@/lib/totals';
import type { TemplateConfig } from '@/types/template';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/cn';
import type { DocChangeHandler } from '../editTypes';
import { LabelText } from './LabelText';
import { RollingAmount } from './RollingAmount';

export interface TotalsPanelProps {
  doc: InvoiceDoc;
  template: TemplateConfig;
  totals: DocumentTotals;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
}

interface TotalRow {
  key: string;
  labelKey?: LabelKey;
  text?: string;
  amountPaise: number;
  negative?: boolean;
  tone?: 'normal' | 'grand' | 'due' | 'muted';
}

/**
 * Totals shown on the paper. Discounts, GST split and proforma advances all come
 * from the same pure totals function used by the email.
 */
export function TotalsPanel({ doc, template, totals, editable, onChange, className }: TotalsPanelProps) {
  const { labels, currency } = doc;
  const money = (paise: number) => formatMoney(paise, currency);
  const rows: TotalRow[] = [];
  const showBreakup = totals.hasDiscount || totals.hasTax;

  if (showBreakup) rows.push({ key: 'subtotal', labelKey: 'subtotal', amountPaise: totals.subtotalPaise });
  if (totals.hasDiscount) {
    rows.push({ key: 'discount', labelKey: 'discountTotal', amountPaise: totals.discountPaise, negative: true });
  }
  if (totals.hasTax) {
    if (totals.intraState) {
      rows.push({ key: 'cgst', labelKey: 'cgst', amountPaise: totals.cgstPaise });
      rows.push({ key: 'sgst', labelKey: 'sgst', amountPaise: totals.sgstPaise });
    } else {
      rows.push({ key: 'igst', labelKey: 'igst', amountPaise: totals.igstPaise });
    }
  }
  if (totals.advancePaise > 0) {
    rows.push({ key: 'total', labelKey: 'total', amountPaise: totals.totalPaise });
    rows.push({ key: 'advance', labelKey: 'advance', amountPaise: totals.advancePaise, negative: true });
    rows.push({ key: 'balance', labelKey: 'balanceDue', amountPaise: totals.balancePaise, tone: 'due' });
  } else {
    rows.push({ key: 'total', labelKey: 'total', amountPaise: totals.totalPaise, tone: 'grand' });
  }

  return (
    <div className={cn('if-totals', `if-totals--${template.totalsStyle}`, className)}>
      {rows.map((row) => (
        <div key={row.key} className={cn('if-total-row', row.tone && `if-total-row--${row.tone}`)}>
          <span className="if-total-label">
            {row.labelKey ? (
              <LabelText labelKey={row.labelKey} labels={labels} editable={editable} onChange={onChange} />
            ) : (
              row.text
            )}
          </span>
          <span className="if-total-value if-tnum">
            {row.negative ? '− ' : ''}
            {row.tone === 'grand' || row.tone === 'due' ? (
              editable ? (
                <RollingAmount text={money(row.amountPaise)} />
              ) : (
                money(row.amountPaise)
              )
            ) : (
              money(row.amountPaise)
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
