'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Building2, CreditCard, Download, Image as ImageIcon, Loader2, Mail, Monitor, Moon, Palette, Save, Sun, Upload } from 'lucide-react';
import type { AppSettings, BusinessProfile, Currency, DateFormat, Theme } from '@/types/document';
import { CURRENCIES, DATE_FORMATS, THEMES } from '@/types/document';
import { businessProfileSchema, appSettingsSchema, clientsSchema, documentsSchema } from '@/types/schemas';
import { INDIAN_STATES } from '@/lib/labels';
import { buildInvoiceUpiUri, isLikelyUpiId } from '@/lib/upi';
import { cn } from '@/lib/cn';
import { useApp } from '@/features/app/AppProvider';
import { AppShell } from '@/components/app/AppShell';
import { LogoUploader } from '@/features/templates/parts/LogoUploader';
import { UpiQr } from '@/features/templates/parts/UpiQr';
import { UpiQrUploader } from '@/features/templates/parts/UpiQrUploader';

const THEME_ICONS: Record<Theme, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

export function SettingsScreen() {
  const { ready, documents, clients, settings, updateSettings, importBackup, emailConfigured, setTheme, toast } = useApp();
  const [form, setForm] = useState<AppSettings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ready && !form) setForm(settings);
  }, [ready, settings, form]);

  if (!ready || !form) {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center p-8 text-sm text-ink-muted">
          <Loader2 size={18} strokeWidth={1.5} className="if-spin mr-2" aria-hidden />
          Loading settings…
        </div>
      </AppShell>
    );
  }

  const business = form.business;
  const setBusiness = (field: keyof BusinessProfile, value: string | null) => {
    setForm((current) => {
      if (!current) return current;
      return { ...current, business: { ...current.business, [field]: value } };
    });
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const parsed = appSettingsSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[issue.path.length - 1] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      setSaving(false);
      return;
    }
    const businessCheck = businessProfileSchema.safeParse(form.business);
    if (!businessCheck.success) {
      setErrors({ business: businessCheck.error.issues[0]?.message ?? 'Check the business details.' });
      setSaving(false);
      return;
    }
    updateSettings(parsed.data);
    setErrors({});
    setSaving(false);
    toast('Settings saved.', { tone: 'success' });
  };

  const fieldError = (key: string) => (errors[key] ? <p className="field-error">{errors[key]}</p> : null);
  const upiTrimmed = business.upiId.trim();
  const upiValid = upiTrimmed ? isLikelyUpiId(upiTrimmed) : true;
  const upiPreviewPayload =
    upiTrimmed && upiValid && !business.upiQrDataUrl
      ? buildInvoiceUpiUri({
          upiId: upiTrimmed,
          payeeName: business.name || 'Business',
          amountPaise: 0,
          invoiceNumber: 'TEST',
        })
      : null;

  const exportBackup = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      documents,
      clients,
      settings: form,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `invoiceflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Backup exported.', { tone: 'success' });
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const raw = JSON.parse(text) as { documents?: unknown; clients?: unknown; settings?: unknown };
      const parsedDocs = documentsSchema.safeParse(raw.documents);
      const parsedClients = clientsSchema.safeParse(raw.clients);
      const parsedSettings = appSettingsSchema.safeParse(raw.settings);
      if (!parsedDocs.success || !parsedClients.success || !parsedSettings.success) {
        toast('This file is not a valid InvoiceFlow backup.', { tone: 'error' });
        return;
      }
      importBackup({
        documents: parsedDocs.data,
        clients: parsedClients.data,
        settings: parsedSettings.data,
      });
      setForm(parsedSettings.data);
      setErrors({});
      toast(`Restored ${parsedDocs.data.length} documents and ${parsedClients.data.length} clients.`, { tone: 'success' });
    } catch {
      toast('Could not read the backup file. Choose a valid JSON backup.', { tone: 'error' });
    }
  };

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[960px] flex-1 px-3 py-5 sm:px-6 sm:py-7">
        <div>
          <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-tight tracking-[-0.02em]">Settings</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Your business details fill every invoice. They save on this device only.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
          {errors.business ? (
            <div className="rounded-panel border border-overdue bg-overdue-soft px-4 py-3 text-sm text-overdue" role="alert">
              {errors.business}
            </div>
          ) : null}
          <section className="rounded-panel border border-hairline bg-panel">
            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
              <Building2 size={17} strokeWidth={1.5} className="text-ultramarine" aria-hidden />
              <h2 className="text-sm font-bold">Business details</h2>
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="biz-name">
                  Business name
                </label>
                <input
                  id="biz-name"
                  type="text"
                  className="input"
                  value={business.name}
                  maxLength={120}
                  onChange={(event) => setBusiness('name', event.target.value)}
                  placeholder="Acme Studio"
                />
              </div>
              <div>
                <label className="label" htmlFor="biz-email">
                  Business email
                </label>
                <input
                  id="biz-email"
                  type="email"
                  className={cn('input', errors.email && 'border-overdue')}
                  value={business.email}
                  maxLength={254}
                  onChange={(event) => setBusiness('email', event.target.value)}
                  placeholder="hello@acmestudio.in"
                />
                {fieldError('email')}
              </div>
              <div>
                <label className="label" htmlFor="biz-phone">
                  Phone
                </label>
                <input
                  id="biz-phone"
                  type="tel"
                  className="input"
                  value={business.phone}
                  maxLength={40}
                  onChange={(event) => setBusiness('phone', event.target.value)}
                  placeholder="+91 98200 41234"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="biz-address">
                  Business address
                </label>
                <textarea
                  id="biz-address"
                  className="input min-h-[84px] resize-y py-2.5 leading-relaxed"
                  value={business.address}
                  maxLength={400}
                  onChange={(event) => setBusiness('address', event.target.value)}
                  placeholder="301, Sunrise Chambers, 12 Linking Road, Bandra West, Mumbai 400050"
                />
              </div>
              <div>
                <label className="label" htmlFor="biz-gstin">
                  GSTIN
                </label>
                <input
                  id="biz-gstin"
                  type="text"
                  className={cn('input font-mono uppercase', errors.gstin && 'border-overdue')}
                  value={business.gstin}
                  maxLength={15}
                  onChange={(event) => setBusiness('gstin', event.target.value.toUpperCase())}
                  placeholder="27ABCDE1234F1Z5"
                />
                {fieldError('gstin')}
              </div>
              <div>
                <label className="label" htmlFor="biz-state">
                  State
                </label>
                <select
                  id="biz-state"
                  className="input"
                  value={business.state}
                  onChange={(event) => setBusiness('state', event.target.value)}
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
          </section>

          <section className="rounded-panel border border-hairline bg-panel">
            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
              <CreditCard size={17} strokeWidth={1.5} className="text-ultramarine" aria-hidden />
              <h2 className="text-sm font-bold">Payment details</h2>
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
              <div className="sm:col-span-2">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <label className="label" htmlFor="biz-upi">
                      UPI ID for your payment QR
                    </label>
                    <input
                      id="biz-upi"
                      type="text"
                      className={cn('input', upiTrimmed && !upiValid && 'border-overdue')}
                      value={business.upiId}
                      maxLength={120}
                      onChange={(event) => setBusiness('upiId', event.target.value)}
                      placeholder="acmestudio@okhdfcbank"
                    />
                    {upiTrimmed && !upiValid ? (
                      <p className="field-error">Enter a valid UPI ID such as yourname@okhdfcbank or 9876543210@ybl.</p>
                    ) : (
                      <p className="mt-1 text-xs text-ink-muted">
                        Enter your UPI ID, such as yourname@bank. InvoiceFlow makes the QR code from it and prints it on your
                        invoices. Saving updates every invoice on this device.
                      </p>
                    )}
                  </div>
                  {business.upiQrDataUrl ? (
                    <div className="flex shrink-0 flex-col items-center rounded-control border border-hairline bg-white p-2">
                      <img src={business.upiQrDataUrl} alt="Custom UPI QR preview" className="h-20 w-20 object-contain" draggable={false} />
                      <span className="mt-1 text-[10px] text-[#475467]">Custom QR</span>
                    </div>
                  ) : upiPreviewPayload ? (
                    <div className="flex shrink-0 flex-col items-center rounded-control border border-hairline bg-white p-2">
                      <UpiQr payload={upiPreviewPayload} className="h-20 w-20" label="Live UPI QR preview" />
                      <span className="mt-1 text-[10px] text-[#475467]">Live QR preview</span>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="sm:col-span-2">
                <UpiQrUploader value={business.upiQrDataUrl} onChange={(value) => setBusiness('upiQrDataUrl', value)} />
              </div>
              <div>
                <label className="label" htmlFor="biz-bank">
                  Bank name
                </label>
                <input
                  id="biz-bank"
                  type="text"
                  className="input"
                  value={business.bankName}
                  maxLength={120}
                  onChange={(event) => setBusiness('bankName', event.target.value)}
                  placeholder="HDFC Bank"
                />
              </div>
              <div>
                <label className="label" htmlFor="biz-acc-name">
                  Account holder name
                </label>
                <input
                  id="biz-acc-name"
                  type="text"
                  className="input"
                  value={business.accountName}
                  maxLength={120}
                  onChange={(event) => setBusiness('accountName', event.target.value)}
                  placeholder="Acme Studio"
                />
              </div>
              <div>
                <label className="label" htmlFor="biz-acc-no">
                  Account number
                </label>
                <input
                  id="biz-acc-no"
                  type="text"
                  className="input font-mono"
                  value={business.accountNumber}
                  maxLength={40}
                  onChange={(event) => setBusiness('accountNumber', event.target.value)}
                  placeholder="50200078451234"
                />
              </div>
              <div>
                <label className="label" htmlFor="biz-ifsc">
                  IFSC code
                </label>
                <input
                  id="biz-ifsc"
                  type="text"
                  className="input font-mono uppercase"
                  value={business.ifsc}
                  maxLength={20}
                  onChange={(event) => setBusiness('ifsc', event.target.value.toUpperCase())}
                  placeholder="HDFC0000123"
                />
              </div>
            </div>
          </section>

          <section className="rounded-panel border border-hairline bg-panel">
            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
              <ImageIcon size={17} strokeWidth={1.5} className="text-ultramarine" aria-hidden />
              <h2 className="text-sm font-bold">Branding</h2>
            </div>
            <div className="p-4 sm:p-5">
              <p className="label">Business logo</p>
              <LogoUploader value={business.logoDataUrl} onChange={(value) => setBusiness('logoDataUrl', value)} />
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                A PNG, JPG, WebP or GIF under 1.2 MB. The logo appears in the top corner of most templates and in the email.
              </p>
            </div>
          </section>

          <section className="rounded-panel border border-hairline bg-panel">
            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
              <Palette size={17} strokeWidth={1.5} className="text-ultramarine" aria-hidden />
              <h2 className="text-sm font-bold">Appearance and defaults</h2>
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
              <div className="sm:col-span-3">
                <p className="label">App theme</p>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="App theme">
                  {THEMES.map((theme) => {
                    const Icon = THEME_ICONS[theme];
                    const active = form.theme === theme;
                    return (
                      <button
                        key={theme}
                        type="button"
                        aria-pressed={active}
                        className={cn(
                          'flex min-h-11 items-center justify-center gap-2 rounded-control border px-3 text-sm font-medium capitalize transition-colors duration-fast',
                          active
                            ? 'border-ultramarine bg-ultramarine-soft text-ink'
                            : 'border-hairline bg-panel text-ink-muted hover:border-ink-muted hover:text-ink',
                        )}
                        onClick={() => {
                          setForm((current) => (current ? { ...current, theme } : current));
                          setTheme(theme);
                        }}
                      >
                        <Icon size={15} strokeWidth={1.5} aria-hidden />
                        {theme}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-xs text-ink-muted">The paper stays white in both themes, like a sheet under a lamp.</p>
              </div>
              <div>
                <label className="label" htmlFor="default-currency">
                  Default currency
                </label>
                <select
                  id="default-currency"
                  className="input"
                  value={form.defaultCurrency}
                  onChange={(event) =>
                    setForm((current) =>
                      current ? { ...current, defaultCurrency: event.target.value as Currency } : current,
                    )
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
                <label className="label" htmlFor="default-date">
                  Default date format
                </label>
                <select
                  id="default-date"
                  className="input"
                  value={form.defaultDateFormat}
                  onChange={(event) =>
                    setForm((current) =>
                      current ? { ...current, defaultDateFormat: event.target.value as DateFormat } : current,
                    )
                  }
                >
                  {DATE_FORMATS.map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <p className="text-xs leading-relaxed text-ink-muted">
                  Defaults apply to new invoices and quotes. Currency and date format on existing documents stay as they are.
                </p>
              </div>
            </div>
          </section>

          <section
            className={cn(
              'rounded-panel border p-4 sm:p-5',
              emailConfigured ? 'border-paid bg-paid-soft' : 'border-hairline bg-panel',
            )}
          >
            <div className="flex gap-3">
              <Mail size={18} strokeWidth={1.5} className={cn('mt-0.5 shrink-0', emailConfigured ? 'text-paid' : 'text-ink-muted')} aria-hidden />
              <div className="min-w-0">
                <h2 className="text-sm font-bold">{emailConfigured ? 'Email is ready to send' : 'Email is not set up yet'}</h2>
                {emailConfigured ? (
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                    Email now uses your Resend sender and Cloudflare Turnstile. Make sure your sending domain has SPF and
                    DKIM records so mail lands in the inbox.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      Set up email in the README. Add these keys to your environment, then reload this page to show Email
                      now:
                    </p>
                    <ul className="mt-2 space-y-1 font-mono text-xs text-ink">
                      <li>RESEND_API_KEY</li>
                      <li>MAIL_FROM_ADDRESS</li>
                      <li>TURNSTILE_SECRET_KEY</li>
                      <li>NEXT_PUBLIC_TURNSTILE_SITE_KEY</li>
                      <li>NEXT_PUBLIC_SITE_URL</li>
                    </ul>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      PDF download and editing still work without these keys.
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-panel border border-hairline bg-panel p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold">Backup &amp; restore</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Your invoices, clients, and settings live on this device. Export a JSON backup to keep a safe copy or move
                  to another browser.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <input
                  ref={backupInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  aria-label="Import backup JSON"
                  onChange={(event) => {
                    void handleImportFile(event.target.files?.[0]);
                    event.target.value = '';
                  }}
                />
                <button type="button" className="btn-secondary btn-sm" onClick={exportBackup}>
                  <Download size={14} strokeWidth={1.5} aria-hidden />
                  Export backup
                </button>
                <button type="button" className="btn-secondary btn-sm" onClick={() => backupInputRef.current?.click()}>
                  <Upload size={14} strokeWidth={1.5} aria-hidden />
                  Import backup
                </button>
              </div>
            </div>
          </section>

          <div className="sticky bottom-0 z-20 -mx-3 border-t border-hairline bg-panel px-3 py-3 backdrop-blur-[2px] sm:mx-0 sm:flex sm:justify-end sm:rounded-panel sm:border sm:px-4">
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={saving}>
              {saving ? <Loader2 size={16} strokeWidth={1.5} className="if-spin" aria-hidden /> : <Save size={16} strokeWidth={1.5} aria-hidden />}
              Save settings
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
