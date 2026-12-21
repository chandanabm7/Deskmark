import type { InvoiceDoc } from '@/types/document';
import type { DocChangeHandler } from '../editTypes';
import { Field } from './Field';

export interface BusinessBlockProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
  showName?: boolean;
  showContact?: boolean;
  showState?: boolean;
}

/** Editable supplier identity. Read-only mode drops empty lines so the PDF stays clean. */
export function BusinessBlock({
  doc,
  editable,
  onChange,
  className,
  showName = true,
  showContact = true,
  showState = false,
}: BusinessBlockProps) {
  const b = doc.business;
  const canEdit = editable && Boolean(onChange);
  const set = (field: 'name' | 'address' | 'email' | 'phone' | 'gstin' | 'state', value: string) =>
    onChange?.((d) => ({ ...d, business: { ...d.business, [field]: value } }), `business.${field}`);

  return (
    <div className={`if-business ${className ?? ''}`}>
      {showName ? (
        <div className="if-business-name">
          {canEdit ? (
            <Field
              value={b.name}
              onChange={(v) => set('name', v)}
              ariaLabel="Business name"
              placeholder="Business name"
              maxLength={120}
            />
          ) : (
            <span>{b.name}</span>
          )}
        </div>
      ) : null}
      {canEdit || b.address ? (
        <div className="if-business-address">
          {canEdit ? (
            <Field
              value={b.address}
              onChange={(v) => set('address', v)}
              ariaLabel="Business address"
              placeholder="Street, city, PIN"
              multiline
              maxLength={400}
            />
          ) : (
            <span className="if-text">{b.address}</span>
          )}
        </div>
      ) : null}
      {showContact && (canEdit || b.email || b.phone) ? (
        <div className="if-contact">
          {canEdit ? (
            <Field
              value={b.email}
              onChange={(v) => set('email', v)}
              ariaLabel="Business email"
              placeholder="Email"
              inputMode="email"
              maxLength={254}
            />
          ) : b.email ? (
            <span>{b.email}</span>
          ) : null}
          {canEdit ? (
            <Field
              value={b.phone}
              onChange={(v) => set('phone', v)}
              ariaLabel="Business phone"
              placeholder="Phone"
              inputMode="tel"
              maxLength={40}
            />
          ) : b.phone ? (
            <span>{b.phone}</span>
          ) : null}
        </div>
      ) : null}
      {canEdit || b.gstin || (showState && b.state) ? (
        <div className="if-gst-line">
          {canEdit || b.gstin ? (
            <span className="if-gst-item">
              <span className="if-gst-label">GSTIN</span>
              {canEdit ? (
                <Field
                  value={b.gstin}
                  onChange={(v) => set('gstin', v.toUpperCase())}
                  ariaLabel="Business GSTIN"
                  placeholder="GSTIN"
                  uppercase
                  maxLength={15}
                  className="if-gstin-field"
                />
              ) : (
                <span>{b.gstin}</span>
              )}
            </span>
          ) : null}
          {canEdit || (showState && b.state) ? (
            <span className="if-gst-item">
              <span className="if-gst-label">State</span>
              {canEdit ? (
                <Field
                  value={b.state}
                  onChange={(v) => set('state', v)}
                  ariaLabel="Business state"
                  placeholder="State"
                  maxLength={80}
                  className="if-state-field"
                />
              ) : (
                <span>{b.state}</span>
              )}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
