import type { InvoiceDoc, LogoAlign } from '@/types/document';
import type { DocChangeHandler } from '../editTypes';
import { LogoUploader } from './LogoUploader';

export interface LogoViewProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  allowEdit?: boolean;
  align?: LogoAlign;
  compact?: boolean;
}

const ALIGN_MAP: Record<LogoAlign, string> = {
  left: 'flex-start',
  center: 'center',
  right: 'flex-end',
};

/** Logo slot: upload controls in edit mode, only the real image in print and PDF. */
export function LogoView({ doc, editable, onChange, allowEdit = true, align, compact }: LogoViewProps) {
  const alignment = align ?? doc.logoAlign;
  const logo = doc.business.logoDataUrl;
  if (editable && onChange && allowEdit) {
    return (
      <div className="if-logo-wrap" style={{ justifyContent: ALIGN_MAP[alignment] }}>
        <LogoUploader
          value={logo}
          onChange={(dataUrl) =>
            onChange(
              (current) => ({ ...current, business: { ...current.business, logoDataUrl: dataUrl } }),
              'business.logoDataUrl',
            )
          }
          compact={compact}
        />
      </div>
    );
  }
  if (!logo) return null;
  return (
    <div className="if-logo-wrap" style={{ justifyContent: ALIGN_MAP[alignment] }}>
      <img src={logo} alt={`${doc.business.name || 'Business'} logo`} className="if-logo-img" />
    </div>
  );
}
