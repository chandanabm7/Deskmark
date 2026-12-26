'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  Copy,
  Palette,
  Save,
  Stamp,
  Type,
  UserPlus,
} from 'lucide-react';
import type { AppSettings, Client, Currency, DateFormat, DocStatus, InvoiceDoc, LogoAlign, PageSize } from '@/types/document';
import { CURRENCIES, DATE_FORMATS, PAGE_SIZES } from '@/types/document';
import type { DocChangeHandler } from '@/features/templates/editTypes';
import { ACCENT_SWATCHES, GST_RATES, INDIAN_STATES, resolveLabels } from '@/lib/labels';
import { FONT_PAIRS } from '@/features/templates/fontPairs';
import { TOGGLEABLE_COLUMNS, getTemplate } from '@/features/templates/registry';
import { addDays, formatHistoryTime, todayIso } from '@/lib/dates';
import { formatDocumentNumber } from '@/lib/numbering';
import { markPaid, partyFromClient } from '@/lib/document';
import { isHexColor } from '@/lib/money';
import { buildInvoiceUpiUri, isLikelyUpiId } from '@/lib/upi';
import { cn } from '@/lib/cn';
import { LogoUploader } from '@/features/templates/parts/LogoUploader';
import { SignatureUploader } from '@/features/templates/parts/SignatureUploader';
import { UpiQr } from '@/features/templates/parts/UpiQr';
import { UpiQrUploader } from '@/features/templates/parts/UpiQrUploader';
import { createId } from '@/lib/ids';

export type InspectorTab = 'customize' | 'details';

export interface InspectorPanelProps {
  doc: InvoiceDoc;
  applyChange: DocChangeHandler;
  clients: Client[];
  settings: AppSettings;
  tab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  onSaveClient: (client: Client) => void;
  onToast: (message: string) => void;
  onDuplicate: () => void;
  onConvert: () => void;
}

function humanizeLabel(key: string): string {
  const spaced = key.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase());
  return spaced.replace(/\bCgst\b/i, 'CGST').replace(/\bSgst\b/i, 'SGST').replace(/\bIgst\b/i, 'IGST').replace(/\bUpi\b/i, 'UPI').replace(/\bHsn\b/i, 'HSN');
}

function AccentControl({ value, onChange }: { value: string; onChange: (next: string, key: string) => void }) {
  const [hex, setHex] = useState(value);
  useEffect(() => setHex(value), [value]);
  const valid = isHexColor(hex);
  return (
    <div>
      <div className="grid grid-cols-6 gap-1.5">
        {ACCENT_SWATCHES.map((color) => {
          const active = value.toLowerCase() === color.toLowerCase();
          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color, 'accent')}
              aria-label={`Accent ${color}`}
              aria-pressed={active}
              title={color}
              className={cn(
                'flex h-9 w-full items-center justify-center rounded-control border transition-transform duration-fast',
                active ? 'border-ink ring-2 ring-ultramarine-soft' : 'border-transparent hover:scale-[1.04]',
              )}
              style={{ backgroundColor: color }}
            >
              {active ? <Check size={14} strokeWidth={2} className="text-white" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <input
          type="color"
          value={valid ? hex : value}
          onChange={(event) => {
            setHex(event.target.value.toUpperCase());
            onChange(event.target.value.toUpperCase(), 'accent');
          }}
          aria-label="Custom accent colour picker"
          className="h-10 w-11 cursor-pointer rounded-control border border-hairline bg-panel p-1"
        />
        <input
          type="text"
          className={cn('input input-sm min-w-0 flex-1 font-mono uppercase', !valid && 'border-overdue')}
          value={hex}
          aria-label="Custom accent hex colour"
          maxLength={7}
          onChange={(event) => {
            const next = event.target.value.startsWith('#') ? event.target.value : `#${event.target.value}`;
            setHex(next.slice(0, 7).toUpperCase());
            if (isHexColor(next.slice(0, 7))) onChange(next.slice(0, 7), 'accent');
          }}
          placeholder="#1D3557"
        />
      </div>
      {!valid ? <p className="field-error">Use a six-digit hex colour such as #1D3557.</p> : null}
    </div>
  );
}

function CustomizeTab({
  doc,
  applyChange,
  settings,
}: {
  doc: InvoiceDoc;
  applyChange: DocChangeHandler;
  settings: AppSettings;
}) {
  const template = getTemplate(doc.templateId);
  return (
    <div className="divide-y divide-hairline">
      <section className="panel-section">
        <p className="section-label mb-2.5 flex items-center gap-1.5">
          <Palette size={13} strokeWidth={1.5} aria-hidden />
          Accent
        </p>
        <AccentControl value={doc.accent} onChange={(next, key) => applyChange((d) => ({ ...d, accent: next }), key)} />
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5 flex items-center gap-1.5">
          <Type size={13} strokeWidth={1.5} aria-hidden />
          Font pair
        </p>
        <label className="sr-only" htmlFor="font-pair">
          Font pair
        </label>
        <select
          id="font-pair"
          className="input input-sm"
          value={doc.fontPair}
          onChange={(event) => applyChange((d) => ({ ...d, fontPair: event.target.value as InvoiceDoc['fontPair'] }), 'fontPair')}
        >
          {FONT_PAIRS.map((pair) => (
            <option key={pair.id} value={pair.id}>
              {pair.name} · {pair.heading} / {pair.body}
            </option>
          ))}
        </select>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Logo</p>
        <LogoUploader
          value={doc.business.logoDataUrl}
          onChange={(dataUrl) =>
            applyChange((d) => ({ ...d, business: { ...d.business, logoDataUrl: dataUrl } }), 'business.logoDataUrl')
          }
        />
        <div className="mt-3">
          <label className="label" htmlFor="logo-size">
            Logo size
          </label>
          <input
            id="logo-size"
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={doc.logoSize}
            onChange={(event) =>
              applyChange((d) => ({ ...d, logoSize: Number(event.target.value) }), 'logoSize')
            }
            className="h-10 w-full accent-[var(--if-ultramarine)]"
          />
        </div>
        <div className="mt-1">
          <p className="label">Logo alignment</p>
          <div className="inline-flex w-full rounded-control border border-hairline bg-panel p-0.5" role="group" aria-label="Logo alignment">
            {(['left', 'center', 'right'] as LogoAlign[]).map((align) => (
              <button
                key={align}
                type="button"
                aria-pressed={doc.logoAlign === align}
                className={cn(
                  'min-h-9 flex-1 rounded-[6px] px-2 text-xs font-medium capitalize',
                  doc.logoAlign === align ? 'bg-ink text-panel' : 'text-ink-muted hover:text-ink',
                )}
                onClick={() => applyChange((d) => ({ ...d, logoAlign: align }), 'logoAlign')}
              >
                {align}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Table columns</p>
        <div className="space-y-1">
          {TOGGLEABLE_COLUMNS.filter((column) => column.key !== 'amount').map((column) => (
            <label key={column.key} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-hairline accent-[var(--if-ultramarine)]"
                checked={doc.columns[column.key]}
                onChange={(event) =>
                  applyChange(
                    (d) => ({ ...d, columns: { ...d.columns, [column.key]: event.target.checked } }),
                    `columns.${column.key}`,
                  )
                }
              />
              {column.label}
            </label>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Document setup</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="date-format">
              Date format
            </label>
            <select
              id="date-format"
              className="input input-sm"
              value={doc.dateFormat}
              onChange={(event) =>
                applyChange((d) => ({ ...d, dateFormat: event.target.value as DateFormat }), 'dateFormat')
              }
            >
              {DATE_FORMATS.map((format) => (
                <option key={format} value={format}>
                  {format}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="currency">
              Currency
            </label>
            <select
              id="currency"
              className="input input-sm"
              value={doc.currency}
              onChange={(event) =>
                applyChange((d) => ({ ...d, currency: event.target.value as Currency }), 'currency')
              }
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="page-size">
              Page size
            </label>
            <select
              id="page-size"
              className="input input-sm"
              value={doc.pageSize}
              onChange={(event) =>
                applyChange((d) => ({ ...d, pageSize: event.target.value as PageSize }), 'pageSize')
              }
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="footer-text">
              Footer text
            </label>
            <input
              id="footer-text"
              type="text"
              className="input input-sm"
              value={doc.footerText}
              maxLength={160}
              onChange={(event) => applyChange((d) => ({ ...d, footerText: event.target.value }), 'footerText')}
            />
          </div>
        </div>
        <div className="mt-3">
          <label className="label" htmlFor="notes-field">
            Notes
          </label>
          <textarea
            id="notes-field"
            className="input min-h-[76px] resize-y py-2 text-sm leading-relaxed"
            value={doc.notes}
            maxLength={1200}
            placeholder="Add a note for the client"
            onChange={(event) => applyChange((d) => ({ ...d, notes: event.target.value }), 'notes')}
          />
        </div>
        <div className="mt-3">
          <label className="label" htmlFor="terms-field">
            Terms
          </label>
          <textarea
            id="terms-field"
            className="input min-h-[76px] resize-y py-2 text-sm leading-relaxed"
            value={doc.terms}
            maxLength={1200}
            placeholder="Add payment terms"
            onChange={(event) => applyChange((d) => ({ ...d, terms: event.target.value }), 'terms')}
          />
        </div>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Signature</p>
        <SignatureUploader
          value={doc.signatureDataUrl}
          onChange={(dataUrl) => applyChange((d) => ({ ...d, signatureDataUrl: dataUrl }), 'signatureDataUrl')}
        />
        {!template.supports.signature ? (
          <p className="mt-2 text-xs text-ink-muted">This template does not print a signature block.</p>
        ) : null}
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Labels</p>
        <p className="mb-2.5 text-xs leading-relaxed text-ink-muted">
          Rename any printed label. The new words print on the paper and in the PDF.
        </p>
        <div className="grid max-h-[280px] grid-cols-1 gap-2 overflow-y-auto pr-1">
          {(Object.keys(doc.labels) as Array<keyof InvoiceDoc['labels']>).map((key) => (
            <label key={key} className="grid grid-cols-[92px_minmax(0,1fr)] items-center gap-2">
              <span className="truncate text-[11px] text-ink-muted" title={humanizeLabel(key)}>
                {humanizeLabel(key)}
              </span>
              <input
                type="text"
                className="input input-sm min-h-9"
                value={doc.labels[key]}
                maxLength={48}
                onChange={(event) =>
                  applyChange(
                    (d) => ({ ...d, labels: { ...d.labels, [key]: event.target.value } }),
                    `label.${key}`,
                  )
                }
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          className="btn-ghost btn-sm mt-2 -ml-2 text-xs"
          onClick={() =>
            applyChange((d) => ({ ...d, labels: resolveLabels(getTemplate(d.templateId), d.type) }))
          }
        >
          Reset labels to template defaults
        </button>
      </section>
      <section className="panel-section">
        <p className="text-xs leading-relaxed text-ink-muted">
          Defaults for new documents: {settings.defaultCurrency} · {settings.defaultDateFormat}
        </p>
      </section>
    </div>
  );
}

function DetailsTab({
  doc,
  applyChange,
  clients,
  onSaveClient,
  onToast,
  onDuplicate,
  onConvert,
}: Omit<InspectorPanelProps, 'tab' | 'onTabChange' | 'settings'>) {
  const template = getTemplate(doc.templateId);
  const today = todayIso();

  const pickClient = (id: string) => {
    if (!id) {
      applyChange((d) => ({ ...d, clientId: null }), 'client.pick');
      return;
    }
    const client = clients.find((item) => item.id === id);
    if (!client) return;
    applyChange(
      (d) => ({
        ...d,
        client: partyFromClient(client),
        clientId: client.id,
        placeOfSupply: client.state || d.business.state,
      }),
      'client.pick',
    );
  };

  const saveCurrentClient = () => {
    if (!doc.client.name.trim()) {
      onToast('Add a client name on the paper before saving the client.');
      return;
    }
    const now = new Date().toISOString();
    const existing = doc.clientId ? clients.find((item) => item.id === doc.clientId) : null;
    const client: Client = {
      ...doc.client,
      id: existing?.id ?? createId('client'),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    onSaveClient(client);
    applyChange((d) => ({ ...d, clientId: client.id }), 'client.save');
    onToast(`Client ${client.name} saved.`);
  };

  const changeStatus = (status: DocStatus) => {
    applyChange((d) => {
      if (status === 'paid') return markPaid(d, new Date().toISOString());
      return { ...d, status, paidAt: null };
    }, 'status');
  };

  return (
    <div className="divide-y divide-hairline">
      <section className="panel-section">
        <p className="section-label mb-2.5">Client</p>
        <label className="sr-only" htmlFor="client-picker">
          Saved client
        </label>
        <select
          id="client-picker"
          className="input input-sm"
          value={doc.clientId ?? ''}
          onChange={(event) => pickClient(event.target.value)}
        >
          <option value="">No saved client (edit on the paper)</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name || 'Unnamed client'}
              {client.state ? ` · ${client.state}` : ''}
            </option>
          ))}
        </select>
        <button type="button" className="btn-secondary btn-sm mt-2 w-full" onClick={saveCurrentClient}>
          {doc.clientId ? <Check size={14} strokeWidth={1.5} aria-hidden /> : <UserPlus size={14} strokeWidth={1.5} aria-hidden />}
          {doc.clientId ? 'Update saved client' : 'Save client from paper'}
        </button>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Payment and UPI</p>
        {(() => {
          const upiTrimmed = doc.business.upiId.trim();
          const upiValid = upiTrimmed ? isLikelyUpiId(upiTrimmed) : true;
          const qrPayload =
            upiTrimmed && upiValid && doc.currency === 'INR' && !doc.business.upiQrDataUrl
              ? buildInvoiceUpiUri({
                  upiId: upiTrimmed,
                  payeeName: doc.business.name || 'Business',
                  amountPaise: 0,
                  invoiceNumber: doc.number,
                })
              : null;
          return (
            <>
              <label className="label" htmlFor="detail-upi-id">
                UPI ID
              </label>
              <input
                id="detail-upi-id"
                type="text"
                className={cn('input input-sm', upiTrimmed && !upiValid && 'border-overdue')}
                value={doc.business.upiId}
                maxLength={120}
                placeholder="yourname@bank"
                onChange={(event) =>
                  applyChange(
                    (d) => ({ ...d, business: { ...d.business, upiId: event.target.value } }),
                    'business.upiId',
                  )
                }
              />
              {upiTrimmed && !upiValid ? (
                <p className="field-error">Use a valid UPI ID such as yourname@okhdfcbank or 9876543210@ybl.</p>
              ) : doc.currency !== 'INR' && upiTrimmed ? (
                <p className="mt-1.5 text-xs text-overdue">Switch currency to INR to generate a UPI payment QR.</p>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  The payment QR on the paper uses this UPI ID and the amount due. To change it on every invoice, save it in
                  Settings.
                </p>
              )}
              {doc.business.upiQrDataUrl ? (
                <div className="mt-2.5 flex items-center gap-2.5 rounded-control border border-hairline bg-panel-muted p-2">
                  <img
                    src={doc.business.upiQrDataUrl}
                    alt="Custom UPI QR preview"
                    className="h-14 w-14 shrink-0 rounded-[4px] border border-hairline bg-white object-contain"
                    draggable={false}
                  />
                  <span className="text-[11px] leading-relaxed text-ink-muted">Printing your uploaded QR image on the paper.</span>
                </div>
              ) : qrPayload ? (
                <div className="mt-2.5 flex items-center gap-2.5 rounded-control border border-hairline bg-panel-muted p-2">
                  <UpiQr payload={qrPayload} className="h-14 w-14 shrink-0 rounded-[4px] border border-hairline bg-white" label="UPI QR preview" />
                  <span className="text-[11px] leading-relaxed text-ink-muted">
                    QR ready for <strong className="font-medium text-ink">{upiTrimmed}</strong>. Prints with the live amount due.
                  </span>
                </div>
              ) : null}
              <div className="mt-2.5">
                <UpiQrUploader
                  compact
                  value={doc.business.upiQrDataUrl}
                  onChange={(dataUrl) =>
                    applyChange((d) => ({ ...d, business: { ...d.business, upiQrDataUrl: dataUrl } }), 'business.upiQrDataUrl')
                  }
                />
              </div>
            </>
          );
        })()}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <label className="label" htmlFor="detail-bank-name">
              Bank name
            </label>
            <input
              id="detail-bank-name"
              type="text"
              className="input input-sm"
              value={doc.business.bankName}
              maxLength={120}
              placeholder="Bank name"
              onChange={(event) =>
                applyChange(
                  (d) => ({ ...d, business: { ...d.business, bankName: event.target.value } }),
                  'business.bankName',
                )
              }
            />
          </div>
          <div>
            <label className="label" htmlFor="detail-account-name">
              Account holder
            </label>
            <input
              id="detail-account-name"
              type="text"
              className="input input-sm"
              value={doc.business.accountName}
              maxLength={120}
              placeholder="Holder name"
              onChange={(event) =>
                applyChange(
                  (d) => ({ ...d, business: { ...d.business, accountName: event.target.value } }),
                  'business.accountName',
                )
              }
            />
          </div>
          <div>
            <label className="label" htmlFor="detail-account-number">
              Account number
            </label>
            <input
              id="detail-account-number"
              type="text"
              className="input input-sm font-mono"
              value={doc.business.accountNumber}
              maxLength={40}
              placeholder="Account number"
              onChange={(event) =>
                applyChange(
                  (d) => ({ ...d, business: { ...d.business, accountNumber: event.target.value } }),
                  'business.accountNumber',
                )
              }
            />
          </div>
          <div>
            <label className="label" htmlFor="detail-ifsc">
              IFSC code
            </label>
            <input
              id="detail-ifsc"
              type="text"
              className="input input-sm font-mono uppercase"
              value={doc.business.ifsc}
              maxLength={20}
              placeholder="HDFC0000123"
              onChange={(event) =>
                applyChange(
                  (d) => ({ ...d, business: { ...d.business, ifsc: event.target.value.toUpperCase() } }),
                  'business.ifsc',
                )
              }
            />
          </div>
        </div>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Dates</p>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="label" htmlFor="issue-date">
              Issue date
            </label>
            <input
              id="issue-date"
              type="date"
              className="input input-sm"
              value={doc.issueDate}
              onChange={(event) => {
                if (!event.target.value) return;
                applyChange((d) => ({ ...d, issueDate: event.target.value }), 'issueDate');
              }}
            />
          </div>
          <div>
            <label className="label" htmlFor="due-date">
              {doc.type === 'quote' ? 'Valid until' : 'Due date'}
            </label>
            <input
              id="due-date"
              type="date"
              className="input input-sm"
              value={doc.dueDate}
              onChange={(event) => {
                if (!event.target.value) return;
                applyChange((d) => ({ ...d, dueDate: event.target.value }), 'dueDate');
              }}
            />
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[0, 15, 30].map((days) => (
            <button
              key={days}
              type="button"
              className="chip min-h-8 px-2.5 text-[11px]"
              onClick={() =>
                applyChange((d) => ({ ...d, dueDate: addDays(d.issueDate, days) }), 'dueDate')
              }
            >
              {days === 0 ? 'On receipt' : `Net ${days}`}
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Tax and supply</p>
        <label className="label" htmlFor="place-of-supply">
          Place of supply
        </label>
        <select
          id="place-of-supply"
          className="input input-sm"
          value={doc.placeOfSupply}
          onChange={(event) => applyChange((d) => ({ ...d, placeOfSupply: event.target.value }), 'placeOfSupply')}
        >
          <option value="">Use client or business state</option>
          {INDIAN_STATES.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
          Business state: {doc.business.state || 'not set'}. Same state gives CGST + SGST. A different state gives IGST.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <label className="label" htmlFor="business-state">
              Business state
            </label>
            <select
              id="business-state"
              className="input input-sm"
              value={doc.business.state}
              onChange={(event) =>
                applyChange((d) => ({ ...d, business: { ...d.business, state: event.target.value } }), 'business.state')
              }
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="client-state">
              Client state
            </label>
            <select
              id="client-state"
              className="input input-sm"
              value={doc.client.state}
              onChange={(event) =>
                applyChange(
                  (d) => ({
                    ...d,
                    client: { ...d.client, state: event.target.value },
                    placeOfSupply: !d.placeOfSupply || d.placeOfSupply === d.client.state ? event.target.value : d.placeOfSupply,
                  }),
                  'client.state',
                )
              }
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>
        {template.variant === 'proforma' ? (
          <div className="mt-3">
            <label className="label" htmlFor="advance-percent">
              Advance received (%)
            </label>
            <input
              id="advance-percent"
              type="number"
              min={0}
              max={100}
              step={1}
              className="input input-sm"
              value={doc.advancePercent}
              onChange={(event) => {
                const next = Math.min(100, Math.max(0, Number(event.target.value) || 0));
                applyChange((d) => ({ ...d, advancePercent: next }), 'advancePercent');
              }}
            />
          </div>
        ) : null}
        <div className="mt-3">
          <p className="label">Apply GST rate to all items</p>
          <div className="flex flex-wrap gap-1.5">
            {GST_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                className="chip min-h-8 px-2.5 text-[11px]"
                onClick={() => {
                  applyChange(
                    (d) => ({
                      ...d,
                      columns: rate > 0 ? { ...d.columns, tax: true } : d.columns,
                      items: d.items.map((item) => ({ ...item, taxPercent: rate })),
                    }),
                    'items.taxAll',
                  );
                  onToast(rate === 0 ? 'Cleared GST from all items.' : `Set ${rate}% GST on all items.`);
                }}
              >
                {rate}%
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Project fields</p>
        <label className="label" htmlFor="project-name">
          Project name
        </label>
        <input
          id="project-name"
          type="text"
          className="input input-sm"
          value={doc.projectName}
          maxLength={160}
          placeholder="Brand launch"
          onChange={(event) => applyChange((d) => ({ ...d, projectName: event.target.value }), 'projectName')}
        />
        <label className="label mt-3" htmlFor="billing-period">
          Billing period
        </label>
        <input
          id="billing-period"
          type="text"
          className="input input-sm"
          value={doc.billingPeriod}
          maxLength={120}
          placeholder="1 Dec to 15 Dec"
          onChange={(event) => applyChange((d) => ({ ...d, billingPeriod: event.target.value }), 'billingPeriod')}
        />
      </section>

      <section className="panel-section">
        <p className="section-label mb-2.5">Status</p>
        <label className="sr-only" htmlFor="doc-status">
          Document status
        </label>
        <select
          id="doc-status"
          className="input input-sm"
          value={doc.status}
          onChange={(event) => changeStatus(event.target.value as DocStatus)}
        >
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          {doc.type === 'invoice' ? (
            <>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </>
          ) : null}
        </select>
        {doc.status === 'paid' ? (
          <button
            type="button"
            className="btn-secondary btn-sm mt-2 w-full"
            onClick={() => changeStatus('sent')}
          >
            <Stamp size={14} strokeWidth={1.5} aria-hidden />
            Remove paid stamp
          </button>
        ) : null}
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
          Paid invoices get an automatic stamp on the paper. Overdue is set when a sent invoice passes its due date.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className="btn-secondary btn-sm" onClick={onDuplicate}>
            <Copy size={14} strokeWidth={1.5} aria-hidden />
            Duplicate
          </button>
          {doc.type === 'quote' ? (
            <button type="button" className="btn-secondary btn-sm" onClick={onConvert}>
              <ArrowRightLeft size={14} strokeWidth={1.5} aria-hidden />
              Convert to invoice
            </button>
          ) : null}
        </div>
      </section>

      <section className="panel-section">
        <div className="mb-2 flex items-center justify-between">
          <p className="section-label">History</p>
          <span className="text-xs text-ink-muted">{doc.number || formatDocumentNumber(doc.type, 1)}</span>
        </div>
        {doc.history.length === 0 ? (
          <p className="text-xs text-ink-muted">No changes recorded yet.</p>
        ) : (
          <ul className="space-y-2">
            {[...doc.history]
              .slice(-8)
              .reverse()
              .map((entry) => (
                <li key={entry.id} className="flex gap-2 text-xs leading-relaxed">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-hairline" aria-hidden />
                  <span className="min-w-0">
                    <span className="block break-words text-ink">{entry.text}</span>
                    <span className="text-ink-muted">{formatHistoryTime(entry.at)}</span>
                  </span>
                </li>
              ))}
          </ul>
        )}
        <p className="mt-2 text-[11px] text-ink-muted">Today: {formatHistoryTime(`${today}T12:00:00`).split(',')[0]}</p>
      </section>
    </div>
  );
}

export function InspectorPanel(props: InspectorPanelProps) {
  const { tab, onTabChange, ...rest } = props;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-2 border-b border-hairline" role="tablist" aria-label="Customize and details">
        {(['customize', 'details'] as InspectorTab[]).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={cn(
              'min-h-11 border-b-2 px-3 text-sm font-medium capitalize transition-colors duration-fast',
              tab === item
                ? 'border-ultramarine text-ink'
                : 'border-transparent text-ink-muted hover:bg-panel-muted hover:text-ink',
            )}
            onClick={() => onTabChange(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto" role="tabpanel">
        {tab === 'customize' ? (
          <CustomizeTab doc={rest.doc} applyChange={rest.applyChange} settings={rest.settings} />
        ) : (
          <DetailsTab {...rest} />
        )}
      </div>
    </div>
  );
}
