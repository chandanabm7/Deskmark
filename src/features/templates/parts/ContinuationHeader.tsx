import type { InvoiceDoc } from '@/types/document';
import { cn } from '@/lib/cn';

export interface ContinuationHeaderProps {
  doc: InvoiceDoc;
  className?: string;
}

/** Shown at the top of page 2 and later. The table header repeats under it. */
export function ContinuationHeader({ doc, className }: ContinuationHeaderProps) {
  return (
    <div className={cn('if-cont-header', className)}>
      <div className="if-cont-left">
        <span className="if-cont-title">{doc.labels.documentTitle}</span>
        <span className="if-cont-number">{doc.number}</span>
      </div>
      <div className="if-cont-right">{doc.client.name}</div>
    </div>
  );
}
