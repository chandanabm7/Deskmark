import type { InvoiceDoc } from '@/types/document';
import type { DocChangeHandler } from '../editTypes';
import { SignatureUploader } from './SignatureUploader';

export interface SignatureViewProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  allowEdit?: boolean;
}

export function SignatureView({ doc, editable, onChange, allowEdit = true }: SignatureViewProps) {
  if (editable && onChange && allowEdit) {
    return (
      <SignatureUploader
        value={doc.signatureDataUrl}
        onChange={(dataUrl) =>
          onChange((current) => ({ ...current, signatureDataUrl: dataUrl }), 'signatureDataUrl')
        }
      />
    );
  }
  if (!doc.signatureDataUrl) return null;
  return <img src={doc.signatureDataUrl} alt="Authorised signature" className="if-sign-img" />;
}
