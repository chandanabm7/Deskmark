import { describe, expect, it } from 'vitest';
import { buildInvoiceShareText, buildWhatsAppUrl } from './share';
import { createDefaultSettings, createSeedClients, createSeedDocuments } from './seed';

describe('share helpers', () => {
  const now = new Date('2026-12-26T10:00:00Z');
  const clients = createSeedClients(now);
  const docs = createSeedDocuments(now, clients);
  const sample = docs[0]!;

  it('formats a readable invoice summary with UPI and amount', () => {
    const text = buildInvoiceShareText(sample);
    expect(text).toContain(sample.number);
    expect(text).toContain('Pay via UPI:');
    expect(text).toContain(sample.business.upiId);
    expect(text).toContain('Amount due:');
  });

  it('omits payment instructions when invoice is already paid', () => {
    const paid = { ...sample, status: 'paid' as const };
    const text = buildInvoiceShareText(paid);
    expect(text).toContain('Total (Paid):');
    expect(text).not.toContain('Pay via UPI:');
  });

  it('builds a valid WhatsApp share URL using client phone when present', () => {
    const withPhone = { ...sample, client: { ...sample.client, phone: '98765 43210' } };
    const url = buildWhatsAppUrl(withPhone);
    expect(url.startsWith('https://wa.me/919876543210?text=')).toBe(true);
  });

  it('settings default business has no undefined required fields', () => {
    const settings = createDefaultSettings();
    expect(typeof settings.business.upiId).toBe('string');
  });
});
