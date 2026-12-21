import type { InvoiceDoc, LabelKey } from '@/types/document';
import type { DocChangeHandler } from '../editTypes';
import { Field } from './Field';
import { LabelText } from './LabelText';

export interface ClientBlockProps {
  doc: InvoiceDoc;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
  titleKey?: LabelKey;
  showContact?: boolean;
  showState?: boolean;
}

/** Editable client identity with an inline GSTIN/state line for GST documents. */
export function ClientBlock({
  doc,
  editable,
  onChange,
  className,
  titleKey = 'billTo',
  showContact = true,
  showState = false,
}: ClientBlockProps) {
  const c = doc.client;
  const canEdit = editable && Boolean(onChange);
  const set = (field: 'name' | 'contact' | 'email' | 'phone' | 'address' | 'gstin' | 'state', value: string) =>
    onChange?.((d) => ({ ...d, client: { ...d.client, [field]: value } }), `client.${field}`);

  const setState = (value: string) => {
    onChange?.((d) => {
      const syncSupply = !d.placeOfSupply.trim() || d.placeOfSupply === d.client.state;
      return {
        ...d,
        client: { ...d.client, state: value },
        placeOfSupply: syncSupply ? value : d.placeOfSupply,
      };
    }, 'client.state');
  };

  return (
    <div className={`if-client ${className ?? ''}`}>
      <div className="if-client-label">
        <LabelText labelKey={titleKey} labels={doc.labels} editable={editable} onChange={onChange} />
      </div>
      <div className="if-client-name">
        {canEdit ? (
          <Field
            value={c.name}
            onChange={(v) => set('name', v)}
            ariaLabel="Client name"
            placeholder="Client name"
            maxLength={120}
          />
        ) : (
          <span>{c.name}</span>
        )}
      </div>
      {showContact && (canEdit || c.contact || c.email || c.phone) ? (
        <div className="if-contact">
          {canEdit ? (
            <Field
              value={c.contact}
              onChange={(v) => set('contact', v)}
              ariaLabel="Client contact person"
              placeholder="Contact person"
              maxLength={120}
            />
          ) : c.contact ? (
            <span>{c.contact}</span>
          ) : null}
          {canEdit ? (
            <Field
              value={c.email}
              onChange={(v) => set('email', v)}
              ariaLabel="Client email"
              placeholder="Email"
              inputMode="email"
              maxLength={254}
            />
          ) : c.email ? (
            <span>{c.email}</span>
          ) : null}
          {canEdit ? (
            <Field
              value={c.phone}
              onChange={(v) => set('phone', v)}
              ariaLabel="Client phone"
              placeholder="Phone"
              inputMode="tel"
              maxLength={40}
            />
          ) : c.phone ? (
            <span>{c.phone}</span>
          ) : null}
        </div>
      ) : null}
      {canEdit || c.address ? (
        <div className="if-client-address">
          {canEdit ? (
            <Field
              value={c.address}
              onChange={(v) => set('address', v)}
              ariaLabel="Client address"
              placeholder="Billing address"
              multiline
              maxLength={400}
            />
          ) : (
            <span className="if-text">{c.address}</span>
          )}
        </div>
      ) : null}
      {canEdit || c.gstin || (showState && c.state) ? (
        <div className="if-gst-line">
          {canEdit || c.gstin ? (
            <span className="if-gst-item">
              <span className="if-gst-label">GSTIN</span>
              {canEdit ? (
                <Field
                  value={c.gstin}
                  onChange={(v) => set('gstin', v.toUpperCase())}
                  ariaLabel="Client GSTIN"
                  placeholder="GSTIN"
                  uppercase
                  maxLength={15}
                  className="if-gstin-field"
                />
              ) : (
                <span>{c.gstin}</span>
              )}
            </span>
          ) : null}
          {canEdit || c.state ? (
            <span className="if-gst-item">
              <span className="if-gst-label">State</span>
              {canEdit ? (
                <Field
                  value={c.state}
                  onChange={setState}
                  ariaLabel="Client state"
                  placeholder="State"
                  maxLength={80}
                  className="if-state-field"
                />
              ) : (
                <span>{c.state}</span>
              )}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
