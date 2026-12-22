'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createElement } from 'react';
import { render } from '@react-email/render';
import { CircleAlert, Loader2, Mail, Paperclip, Send } from 'lucide-react';
import type { InvoiceDoc } from '@/types/document';
import type { EmailSendResponse } from '@/types/email';
import { cn } from '@/lib/cn';
import { computeTotals } from '@/lib/totals';
import { qrDataUrl } from '@/lib/qr';
import { markEmailed } from '@/lib/document';
import { pdfFileName } from '@/features/pdf/clientDownload';
import { useApp } from '@/features/app/AppProvider';
import { Modal } from '@/components/ui/Modal';
import { InvoiceEmail } from './InvoiceEmail';
import {
  buildEmailPaymentUri,
  buildEmailProps,
  defaultEmailMessage,
  defaultEmailSubject,
} from './buildEmail';
import { TurnstileWidget } from './TurnstileWidget';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface EmailDialogProps {
  open: boolean;
  onClose: () => void;
  doc: InvoiceDoc;
  reminder?: boolean;
  onSent?: (updated: InvoiceDoc) => void;
}

export function EmailDialog({ open, onClose, doc, reminder = false, onSent }: EmailDialogProps) {
  const { settings, updateDocument, toast, emailConfigured } = useApp();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [sendCopy, setSendCopy] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewHtml, setPreviewHtml] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState<'test' | 'send' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastAction = useRef<'test' | 'send'>('send');

  const title = reminder ? 'Send payment reminder' : doc.type === 'quote' ? 'Email quotation' : 'Email invoice';
  const dark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    if (!open) return;
    setTo(doc.client.email || '');
    setCc('');
    setSendCopy(false);
    setSubject(defaultEmailSubject(doc, reminder));
    setMessage(defaultEmailMessage(doc, reminder));
    setError(null);
    setTurnstileToken('');
    setResetKey((value) => value + 1);
    setBusy(null);
    lastAction.current = 'send';
    // Only reset when the dialog opens for a document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, doc.id, reminder]);

  // Keep the live preview in step with the QR image without blocking typing.
  const previewKey = useMemo(() => {
    return [doc.id, message, reminder, subject, doc.business.upiId, doc.business.logoDataUrl ? 'logo' : 'nologo'].join('|');
  }, [doc.id, message, reminder, subject, doc.business.upiId, doc.business.logoDataUrl]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const totals = computeTotals(doc);
      const uri = buildEmailPaymentUri(doc, totals);
      const withQr = async () => {
        const src = uri ? await qrDataUrl(uri, 360).catch(() => null) : null;
        if (cancelled) return;
        const props = buildEmailProps(doc, {
          message,
          reminder,
          subject,
          qrSrc: src,
          logoSrc: doc.business.logoDataUrl,
        });
        const html = await render(createElement(InvoiceEmail, props));
        if (!cancelled) setPreviewHtml(html);
      };
      void withQr();
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, previewKey]);

  const submit = useCallback(
    async (kind: 'test' | 'send') => {
      lastAction.current = kind;
      setError(null);
      const recipient = kind === 'test' ? doc.business.email.trim() : to.trim();
      if (!EMAIL_PATTERN.test(recipient)) {
        setError(
          kind === 'test'
            ? 'Add your business email in Settings before sending a test.'
            : 'Enter a valid recipient email address.',
        );
        return;
      }
      if (cc.trim() && !EMAIL_PATTERN.test(cc.trim())) {
        setError('Enter a valid CC email address, or clear the CC field.');
        return;
      }
      if (!subject.trim()) {
        setError('Add a subject.');
        return;
      }
      if (!turnstileToken) {
        setError('Complete the human check before sending.');
        return;
      }
      setBusy(kind);
      try {
        const response = await fetch('/api/send-invoice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            invoice: doc,
            to: recipient,
            cc: kind === 'test' ? '' : cc.trim(),
            subject: kind === 'test' ? `Test: ${subject.trim()}` : subject.trim(),
            message,
            reminder,
            sendCopy: kind === 'test' ? false : sendCopy,
            turnstileToken,
          }),
        });
        const body = (await response.json().catch(() => null)) as EmailSendResponse | null;
        if (!response.ok || !body || !body.ok) {
          setError(body && !body.ok ? body.error : 'The email did not send. Check the address and try again.');
          setTurnstileToken('');
          setResetKey((value) => value + 1);
          setBusy(null);
          return;
        }
        if (kind === 'test') {
          toast(`Test email sent to ${recipient}.`, { tone: 'success' });
          setTurnstileToken('');
          setResetKey((value) => value + 1);
          setBusy(null);
          return;
        }
        const updated = markEmailed(doc, recipient, body.sentAt, { reminder });
        updateDocument(updated, { touch: false });
        toast(
          reminder
            ? `Payment reminder emailed to ${recipient}.`
            : `${doc.type === 'quote' ? 'Quotation' : 'Invoice'} emailed to ${recipient}.`,
          { tone: 'success' },
        );
        onSent?.(updated);
        setBusy(null);
        onClose();
      } catch {
        setError('The email did not send. Check your connection and try again.');
        setTurnstileToken('');
        setResetKey((value) => value + 1);
        setBusy(null);
      }
    },
    [cc, doc, message, onClose, onSent, reminder, sendCopy, subject, toast, to, turnstileToken, updateDocument],
  );

  const onSubmitForm = (event: FormEvent) => {
    event.preventDefault();
    if (!busy) void submit('send');
  };

  const attachmentName = pdfFileName(doc);

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={title}
      description="Review the email, complete the human check, then send. The PDF attaches automatically."
      size="lg"
    >
      {!emailConfigured ? (
        <div className="p-6">
          <div className="flex gap-3 rounded-panel border border-hairline bg-panel-muted p-4">
            <Mail size={19} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ink-muted" aria-hidden />
            <div>
              <p className="text-sm font-semibold">Email is not set up yet.</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Add the email keys from README to your environment, then reload this page. You can still download the PDF
                from the editor.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmitForm} className="grid min-h-0 gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-5">
            <div>
              <label className="label" htmlFor="email-to">
                To
              </label>
              <input
                id="email-to"
                type="email"
                className="input"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                placeholder="client@example.com"
                required
                autoComplete="off"
              />
            </div>
            <div>
              <label className="label" htmlFor="email-cc">
                CC <span className="font-normal">(optional)</span>
              </label>
              <input
                id="email-cc"
                type="email"
                className="input"
                value={cc}
                onChange={(event) => setCc(event.target.value)}
                placeholder="accounts@example.com"
                autoComplete="off"
              />
              <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-hairline accent-[var(--if-ultramarine)]"
                  checked={sendCopy}
                  onChange={(event) => setSendCopy(event.target.checked)}
                />
                Send me a copy
                {doc.business.email ? (
                  <span className="truncate text-xs text-ink-muted">({doc.business.email})</span>
                ) : null}
              </label>
            </div>
            <div>
              <label className="label" htmlFor="email-subject">
                Subject
              </label>
              <input
                id="email-subject"
                type="text"
                className="input"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                maxLength={200}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="email-message">
                Message
              </label>
              <textarea
                id="email-message"
                className="input min-h-[150px] resize-y py-2.5 leading-relaxed"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={3000}
              />
              <p className="mt-1 text-xs text-ink-muted">Plain text only. Line breaks are kept in the email.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-panel border border-hairline bg-panel-muted px-3 py-2.5 text-sm">
              <Paperclip size={15} strokeWidth={1.5} className="text-ink-muted" aria-hidden />
              <span className="font-medium">{attachmentName}</span>
              <span className="text-xs text-ink-muted">PDF attached when sent</span>
            </div>

            <div>
              <p className="label">Human check</p>
              {siteKey ? (
                <TurnstileWidget
                  siteKey={siteKey}
                  onToken={setTurnstileToken}
                  resetKey={resetKey}
                  theme={dark ? 'dark' : 'light'}
                />
              ) : (
                <p className="text-xs text-ink-muted">Turnstile site key is missing. Add it to the environment.</p>
              )}
            </div>

            {error ? (
              <div role="alert" className="rounded-panel border border-overdue bg-overdue-soft p-3 text-sm text-overdue">
                <div className="flex gap-2">
                  <CircleAlert size={17} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{error}</p>
                    <button
                      type="button"
                      className="btn-secondary btn-sm mt-2"
                      disabled={Boolean(busy)}
                      onClick={() => void submit(lastAction.current)}
                    >
                      Try again
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn-secondary"
                disabled={Boolean(busy)}
                onClick={() => void submit('test')}
              >
                {busy === 'test' ? (
                  <Loader2 size={16} strokeWidth={1.5} className="if-spin" aria-hidden />
                ) : null}
                Send test to me
              </button>
              <button type="submit" className="btn-primary" disabled={Boolean(busy)}>
                {busy === 'send' ? (
                  <Loader2 size={16} strokeWidth={1.5} className="if-spin" aria-hidden />
                ) : (
                  <Send size={16} strokeWidth={1.5} aria-hidden />
                )}
                {reminder ? 'Send reminder' : doc.type === 'quote' ? 'Send quotation' : 'Send invoice'}
              </button>
            </div>
          </div>

          <div className="border-t border-hairline bg-desk px-4 py-4 sm:px-6 lg:border-l lg:border-t-0">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="section-label">Email preview</span>
              <div className="inline-flex rounded-control border border-hairline bg-panel p-0.5" role="group" aria-label="Preview width">
                <button
                  type="button"
                  className={cn(
                    'min-h-8 rounded-[6px] px-2.5 text-xs font-medium',
                    previewDevice === 'desktop' ? 'bg-ink text-panel' : 'text-ink-muted hover:text-ink',
                  )}
                  aria-pressed={previewDevice === 'desktop'}
                  onClick={() => setPreviewDevice('desktop')}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  className={cn(
                    'min-h-8 rounded-[6px] px-2.5 text-xs font-medium',
                    previewDevice === 'mobile' ? 'bg-ink text-panel' : 'text-ink-muted hover:text-ink',
                  )}
                  aria-pressed={previewDevice === 'mobile'}
                  onClick={() => setPreviewDevice('mobile')}
                >
                  Mobile
                </button>
              </div>
            </div>
            <div className="flex justify-center">
              <iframe
                title="Email preview"
                srcDoc={previewHtml}
                sandbox=""
                className={cn(
                  'h-[520px] rounded-panel border border-hairline bg-white shadow-paper transition-[width] duration-base',
                  previewDevice === 'desktop' ? 'w-full' : 'w-full max-w-[375px]',
                )}
              />
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
