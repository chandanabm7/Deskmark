import { describe, expect, it } from 'vitest';
import { estimateRowHeight, paginateDocument, paginateItems, rowStyleMetrics } from './pagination';
import { getTemplate } from '@/features/templates/registry';
import { createLineItem } from './document';

describe('pagination', () => {
  it('wraps long descriptions and grows row height', () => {
    const template = getTemplate('classic');
    const metrics = rowStyleMetrics(template, template.defaultColumns, 'A4');
    const short = estimateRowHeight('Design', metrics);
    const long = estimateRowHeight('A very long description '.repeat(12), metrics);
    expect(long).toBeGreaterThan(short);
  });

  it('puts 40 items across pages and never loses or duplicates a row', () => {
    const template = getTemplate('compact');
    const items = Array.from({ length: 40 }, (_, index) =>
      createLineItem({ description: `Item ${index + 1} with a short note`, quantity: 1, ratePaise: 10_000 }),
    );
    const result = paginateItems(items, {
      template,
      columns: template.defaultColumns,
      pageSize: 'A4',
      hasBlockBelow: false,
      hasSignature: true,
    });
    expect(result.pageCount).toBeGreaterThan(1);
    const flat = result.pages.flatMap((page) => page.items);
    expect(flat).toHaveLength(40);
    expect(flat.map((item) => item.id)).toEqual(items.map((item) => item.id));
    for (const page of result.pages) {
      const last = page.items.at(-1);
      const first = page.items[0];
      expect(first).toBeDefined();
      expect(last).toBeDefined();
    }
  });

  it('keeps a single page for a small invoice', () => {
    const template = getTemplate('classic');
    const doc = {
      items: [createLineItem({ description: 'Design', quantity: 1, ratePaise: 100_000 })],
      columns: template.defaultColumns,
      pageSize: 'A4' as const,
      notes: '',
      terms: '',
      business: {
        name: 'Acme',
        email: '',
        phone: '',
        address: '',
        gstin: '',
        state: '',
        upiId: '',
        bankName: '',
        accountName: '',
        accountNumber: '',
        ifsc: '',
        logoDataUrl: null,
      },
      signatureDataUrl: null,
      type: 'invoice' as const,
      templateId: template.id,
    };
    expect(paginateDocument(doc, template).pageCount).toBe(1);
  });
});
