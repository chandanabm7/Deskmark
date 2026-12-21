import type { InvoiceDoc } from '@/types/document';
import type { DocChangeHandler } from '../editTypes';
import { Field } from './Field';

export interface PageFooterProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  pageIndex: number;
  pageCount: number;
}

export function PageFooter({ doc, editable, onChange, pageIndex, pageCount }: PageFooterProps) {
  const canEdit = editable && Boolean(onChange);
  return (
    <footer className="if-page-footer">
      <div className="if-footer-text">
        {canEdit ? (
          <Field
            value={doc.footerText}
            onChange={(v) => onChange?.((d) => ({ ...d, footerText: v }), 'footerText')}
            ariaLabel="Footer text"
            placeholder="Footer text"
            maxLength={160}
            skipTab
          />
        ) : (
          <span>{doc.footerText}</span>
        )}
      </div>
      <div className="if-page-number">
        Page {pageIndex + 1} of {pageCount}
      </div>
    </footer>
  );
}
