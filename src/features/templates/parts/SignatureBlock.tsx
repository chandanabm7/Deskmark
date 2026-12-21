import type { InvoiceDoc } from '@/types/document';
import { cn } from '@/lib/cn';
import type { DocChangeHandler } from '../editTypes';
import { Field } from './Field';
import { LabelText } from './LabelText';
import { SignatureView } from './SignatureView';

export interface SignatureBlockProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  allowEdit?: boolean;
  className?: string;
  /** Quotation acceptance block: adds a date line under the signatory. */
  acceptance?: boolean;
}

export function SignatureBlock({ doc, editable, onChange, allowEdit = true, className, acceptance = false }: SignatureBlockProps) {
  const canEdit = editable && Boolean(onChange);
  return (
    <div className={cn('if-signature', acceptance && 'if-signature--acceptance', className)}>
      <SignatureView doc={doc} editable={editable} onChange={onChange} allowEdit={allowEdit} />
      <div className="if-sign-line" />
      {canEdit ? (
        <Field
          value={doc.signatureName}
          onChange={(v) => onChange?.((d) => ({ ...d, signatureName: v }), 'signatureName')}
          ariaLabel="Signatory name"
          placeholder="Your name"
          maxLength={120}
          skipTab
        />
      ) : (
        <span className="if-sign-name">{doc.signatureName}</span>
      )}
      <div className="if-sign-label">
        <LabelText labelKey="signature" labels={doc.labels} editable={editable} onChange={onChange} />
      </div>
      {acceptance ? (
        <div className="if-sign-date">
          <span>Date</span>
          <span className="if-sign-date-line" />
        </div>
      ) : null}
    </div>
  );
}
