import type { InvoiceDoc } from '@/types/document';
import type { DocumentTotals } from '@/lib/totals';
import type { TemplateConfig } from '@/types/template';
import { formatMoneyShort } from '@/lib/money';
import { buildInvoiceUpiUri, isLikelyUpiId } from '@/lib/upi';
import type { DocChangeHandler } from '../editTypes';
import { Field } from './Field';
import { LabelText } from './LabelText';
import { UpiQr } from './UpiQr';

export interface PaymentBlockProps {
  doc: InvoiceDoc;
  template: TemplateConfig;
  totals: DocumentTotals;
  editable: boolean;
  onChange?: DocChangeHandler;
  className?: string;
}

type BankField = 'upiId' | 'bankName' | 'accountName' | 'accountNumber' | 'ifsc';

/** UPI QR plus bank details. The QR deep link is only ever encoded in the QR, never printed as a link. */
export function PaymentBlock({ doc, template, totals, editable, onChange, className }: PaymentBlockProps) {
  const b = doc.business;
  const canEdit = editable && Boolean(onChange);
  const customQr = b.upiQrDataUrl ?? null;
  const upiTrimmed = b.upiId.trim();
  const hasUpi = Boolean(upiTrimmed);
  const validUpi = hasUpi && isLikelyUpiId(upiTrimmed);
  const isInr = doc.currency === 'INR';
  const showUpi = canEdit || hasUpi || Boolean(customQr);
  const bankRows: Array<{ field: BankField; label: string; placeholder: string; value: string; max: number }> = [
    { field: 'bankName', label: 'Bank', placeholder: 'Bank name', value: b.bankName, max: 120 },
    { field: 'accountName', label: 'Account name', placeholder: 'Account holder name', value: b.accountName, max: 120 },
    { field: 'accountNumber', label: 'Account no.', placeholder: 'Account number', value: b.accountNumber, max: 40 },
    { field: 'ifsc', label: 'IFSC', placeholder: 'IFSC code', value: b.ifsc, max: 20 },
  ];
  const visibleBankRows = canEdit ? bankRows : bankRows.filter((row) => row.value.trim());
  const showBank = visibleBankRows.length > 0;
  if (!showUpi && !showBank) return null;

  const payable = doc.status === 'paid' ? totals.totalPaise : totals.balancePaise;
  const showQr = template.supports.upiQr && (Boolean(customQr) || (hasUpi && isInr) || canEdit);
  const qrPayload =
    !customQr && validUpi && isInr && showQr
      ? buildInvoiceUpiUri({
          upiId: upiTrimmed,
          payeeName: b.name || 'Business',
          amountPaise: payable,
          invoiceNumber: doc.number,
        })
      : null;
  const set = (field: BankField, value: string) =>
    onChange?.((d) => ({ ...d, business: { ...d.business, [field]: value } }), `business.${field}`);

  return (
    <div className={`if-payment ${className ?? ''}`}>
      <div className="if-section-title">
        <LabelText labelKey="payment" labels={doc.labels} editable={editable} onChange={onChange} />
      </div>
      <div className="if-payment-body">
        {showQr ? (
          <div className="if-qr">
            {customQr ? (
              <>
                <img
                  src={customQr}
                  alt={`UPI QR to pay ${formatMoneyShort(payable, doc.currency)}`}
                  className="if-qr-svg"
                  style={{ objectFit: 'contain' }}
                  draggable={false}
                />
                <span className="if-qr-caption">
                  {payable > 0 ? `Scan · ${formatMoneyShort(payable, doc.currency)}` : 'Scan to pay'}
                </span>
              </>
            ) : qrPayload ? (
              <>
                <UpiQr payload={qrPayload} className="if-qr-svg" label={`UPI QR to pay ${formatMoneyShort(payable, doc.currency)}`} />
                <span className="if-qr-caption">
                  {payable > 0 ? `Scan · ${formatMoneyShort(payable, doc.currency)}` : 'Scan to pay'}
                </span>
              </>
            ) : !isInr && hasUpi ? (
              <span className="if-qr-empty">UPI QR works for INR invoices.</span>
            ) : hasUpi && !validUpi ? (
              <span className="if-qr-empty">Check UPI ID format (name@bank).</span>
            ) : (
              <span className="if-qr-empty">Add a UPI ID to create the QR code.</span>
            )}
          </div>
        ) : null}
        <div className="if-payment-details">
          {showUpi ? (
            <div className="if-pay-row if-pay-row--upi">
              <span className="if-pay-label">
                <LabelText labelKey="upi" labels={doc.labels} editable={editable} onChange={onChange} />
              </span>
              {canEdit ? (
                <Field
                  value={b.upiId}
                  onChange={(v) => set('upiId', v)}
                  ariaLabel="UPI ID"
                  placeholder="name@bank"
                  maxLength={120}
                  skipTab
                />
              ) : (
                <span className="if-pay-value if-upi-id">{b.upiId}</span>
              )}
            </div>
          ) : null}
          {showBank ? (
            <div className="if-bank-grid">
              {visibleBankRows.map((row) => (
                <div className="if-pay-row" key={row.field}>
                  <span className="if-pay-label">{row.label}</span>
                  {canEdit ? (
                    <Field
                      value={row.value}
                      onChange={(v) => set(row.field, v)}
                      ariaLabel={row.label}
                      placeholder={row.placeholder}
                      maxLength={row.max}
                      uppercase={row.field === 'ifsc'}
                      skipTab
                    />
                  ) : (
                    <span className="if-pay-value">{row.value}</span>
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
