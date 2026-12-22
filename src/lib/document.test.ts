import { describe, expect, it } from 'vitest';
import {
  changeDocumentType,
  convertQuoteToInvoice,
  createDraftDocument,
  createLineItem,
  markEmailed,
  markPaid,
  withEffectiveStatus,
} from './document';
import { createDefaultSettings } from './seed';
import { getTemplate } from '@/features/templates/registry';
import { nextDocumentNumber } from './numbering';

function baseDoc() {
  return createDraftDocument({
    template: getTemplate('classic'),
    type: 'quote',
    number: 'QT-0011',
    settings: createDefaultSettings(),
    nowIso: '2026-12-01T10:00:00.000Z',
    issueDate: '2026-12-01',
  });
}

describe('document rules', () => {
  it('auto-increments invoice and quote numbers separately', () => {
    const docs = [{ type: 'invoice' as const, number: 'INV-0042' }, { type: 'quote' as const, number: 'QT-0011' }];
    expect(nextDocumentNumber(docs, 'invoice')).toBe('INV-0043');
    expect(nextDocumentNumber(docs, 'quote')).toBe('QT-0012');
    expect(nextDocumentNumber([], 'invoice')).toBe('INV-0001');
  });

  it('converts a quote to a fresh draft invoice and keeps items', () => {
    const quote = {
      ...baseDoc(),
      items: [createLineItem({ description: 'Brand design', quantity: 2, ratePaise: 100_000 })],
    };
    const invoice = convertQuoteToInvoice(quote, [quote], '2026-12-22', '2026-12-22T09:00:00.000Z');
    expect(invoice.type).toBe('invoice');
    expect(invoice.status).toBe('draft');
    expect(invoice.number).toBe('INV-0001');
    expect(invoice.items[0]?.description).toBe('Brand design');
    expect(invoice.id).not.toBe(quote.id);
  });

  it('changes type and moves an auto number to the new series', () => {
    const quote = baseDoc();
    const invoice = changeDocumentType(quote, 'invoice', [quote], '2026-12-22T09:00:00.000Z');
    expect(invoice.type).toBe('invoice');
    expect(invoice.number).toBe('INV-0001');
    expect(invoice.labels.documentTitle).toBe('Invoice');
  });

  it('sets overdue only for sent invoices past the due date', () => {
    const doc = { ...baseDoc(), type: 'invoice' as const, status: 'sent' as const, dueDate: '2026-12-10' };
    expect(withEffectiveStatus(doc, '2026-12-22').status).toBe('overdue');
    expect(withEffectiveStatus(doc, '2026-12-05').status).toBe('sent');
    expect(withEffectiveStatus({ ...doc, status: 'draft' }, '2026-12-22').status).toBe('draft');
  });

  it('marks paid and emailed with history', () => {
    const doc = { ...baseDoc(), type: 'invoice' as const, dueDate: '2026-12-30' };
    const paid = markPaid(doc, '2026-12-22T09:00:00.000Z');
    expect(paid.status).toBe('paid');
    expect(paid.history.at(-1)?.text).toContain('Marked paid');
    const emailed = markEmailed(doc, 'client@example.com', '2026-12-22T09:00:00.000Z');
    expect(emailed.status).toBe('sent');
    expect(emailed.history.at(-1)?.text).toContain('Emailed to client@example.com');
  });
});
