import { describe, expect, it } from 'vitest';
import { emailSendRequestSchema } from '@/types/schemas';
import { createDefaultSettings, createSeedDocuments } from '@/lib/seed';
import { createDraftDocument } from '@/lib/document';
import { getTemplate } from '@/features/templates/registry';
import { buildEmailProps, buildEmailText, defaultEmailMessage, defaultEmailSubject } from './buildEmail';
import { MemoryRateLimiter } from '@/lib/rateLimit';
import { pdfFileName } from '@/lib/pdfFileName';

function invoice() {
  const docs = createSeedDocuments(new Date('2026-12-22T10:00:00.000Z'));
  return docs[0]!;
}

function request(overrides: Record<string, unknown> = {}) {
  return {
    invoice: invoice(),
    to: 'client@example.com',
    cc: '',
    subject: 'Invoice INV-0042',
    message: 'Please find the invoice attached.',
    reminder: false,
    sendCopy: false,
    turnstileToken: 'token',
    ...overrides,
  };
}

describe('email validation', () => {
  it('accepts a valid request', () => {
    expect(emailSendRequestSchema.safeParse(request()).success).toBe(true);
  });

  it('rejects bad addresses and oversize payloads', () => {
    expect(emailSendRequestSchema.safeParse(request({ to: 'not-an-email' })).success).toBe(false);
    expect(emailSendRequestSchema.safeParse(request({ cc: 'also-bad' })).success).toBe(false);
    expect(emailSendRequestSchema.safeParse(request({ message: 'x'.repeat(3001) })).success).toBe(false);
    expect(emailSendRequestSchema.safeParse(request({ turnstileToken: '' })).success).toBe(false);
  });

  it('rejects a CC equal to To', () => {
    expect(emailSendRequestSchema.safeParse(request({ cc: 'client@example.com' })).success).toBe(false);
  });
});

describe('email builder', () => {
  it('builds subject, message and plain text with the key facts', () => {
    const doc = invoice();
    expect(defaultEmailSubject(doc)).toContain('INV-0042');
    expect(defaultEmailSubject(doc)).toContain('Rs 11,800');
    expect(defaultEmailMessage(doc)).toContain('Riya Shah');
    const props = buildEmailProps(doc, {
      message: 'Hello',
      reminder: false,
      qrSrc: 'cid:upi-qr',
      logoSrc: null,
    });
    expect(props.amountText).toContain('11,800.00');
    expect(props.preheader).toContain('Rs 11,800');
    const text = buildEmailText(props);
    expect(text).toContain('Brand identity design');
    expect(text).toContain('Sent with InvoiceFlow');
    expect(text).toContain('UPI ID: acmestudio@okhdfcbank');
  });

  it('caps summary rows at five and counts the rest', () => {
    const base = invoice();
    const doc = {
      ...base,
      items: Array.from({ length: 8 }, (_, index) => ({
        ...base.items[0]!,
        id: `item_${index}`,
        description: `Work ${index + 1}`,
      })),
    };
    const props = buildEmailProps(doc, { message: '', reminder: false, qrSrc: null, logoSrc: null });
    expect(props.summaryLines).toHaveLength(5);
    expect(props.moreCount).toBe(3);
  });

  it('builds a payment reminder subject', () => {
    const doc = { ...invoice(), dueDate: '2026-12-01' };
    expect(defaultEmailSubject(doc, true)).toContain('Payment reminder');
    expect(defaultEmailSubject(doc, true)).toContain('INV-0042');
  });
});

describe('rate limiter', () => {
  it('blocks after the per-window limit', () => {
    const limiter = new MemoryRateLimiter({ windowMs: 1000, maxPerWindow: 2, dailyCap: 10 });
    const now = Date.parse('2026-12-22T10:00:00.000Z');
    expect(limiter.check('1.2.3.4', now).ok).toBe(true);
    expect(limiter.check('1.2.3.4', now + 10).ok).toBe(true);
    const blocked = limiter.check('1.2.3.4', now + 20);
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toBe('rate_limit');
  });

  it('blocks after the daily cap', () => {
    const limiter = new MemoryRateLimiter({ windowMs: 1, maxPerWindow: 100, dailyCap: 2 });
    const now = Date.parse('2026-12-22T10:00:00.000Z');
    expect(limiter.check('a', now).ok).toBe(true);
    expect(limiter.check('b', now + 2).ok).toBe(true);
    expect(limiter.check('c', now + 4).reason).toBe('daily_cap');
  });

  it('reports the wait time and allows a new try after the window', () => {
    const limiter = new MemoryRateLimiter({ windowMs: 1000, maxPerWindow: 1, dailyCap: 10 });
    const now = Date.parse('2026-12-22T10:00:00.000Z');
    expect(limiter.check('1.2.3.4', now).ok).toBe(true);
    const blocked = limiter.check('1.2.3.4', now + 250);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(1);
    expect(limiter.check('1.2.3.4', now + 1001).ok).toBe(true);
  });
});

describe('pdf file name', () => {
  it('keeps a safe attachment name that matches the email text', () => {
    expect(pdfFileName({ number: 'INV/2026 01' })).toBe('INV-2026-01.pdf');
    expect(pdfFileName({ number: '///' })).toBe('invoice.pdf');
  });
});

// Keeps unused imports honest if seed defaults change shape.
void createDefaultSettings;
void createDraftDocument;
void getTemplate;
