import { describe, expect, it } from 'vitest';
import { buildInvoiceUpiUri, buildUpiUri, isLikelyUpiId } from './upi';
import { amountInWords } from './words';

describe('UPI links', () => {
  it('builds an encoded UPI URI with a two-decimal amount', () => {
    const uri = buildUpiUri({
      upiId: 'acme@okhdfcbank',
      payeeName: 'Acme Studio',
      amountPaise: 1_180_000,
      note: 'Invoice INV-0042',
    });
    expect(uri).toBe('upi://pay?pa=acme%40okhdfcbank&pn=Acme%20Studio&am=11800.00&tn=Invoice%20INV-0042');
  });

  it('adds an invoice note', () => {
    expect(
      buildInvoiceUpiUri({
        upiId: 'acme@okhdfcbank',
        payeeName: 'Acme Studio',
        amountPaise: 5000,
        invoiceNumber: 'INV-0001',
      }),
    ).toContain('tn=Invoice%20INV-0001');
  });

  it('omits zero amount so payers can enter it manually', () => {
    const uri = buildUpiUri({
      upiId: '9876543210@ybl',
      payeeName: 'Local Shop',
      amountPaise: 0,
      note: 'Invoice INV-0002',
    });
    expect(uri).not.toContain('am=');
    expect(uri).toContain('pa=9876543210%40ybl');
  });

  it('checks UPI ids', () => {
    expect(isLikelyUpiId('acme@okhdfcbank')).toBe(true);
    expect(isLikelyUpiId('9876543210@ybl')).toBe(true);
    expect(isLikelyUpiId('shop.name@paytm123')).toBe(true);
    expect(isLikelyUpiId('not a upi')).toBe(false);
    expect(isLikelyUpiId('missinghandle@')).toBe(false);
  });
});

describe('amount in words', () => {
  it('writes Indian amounts with crore and lakh', () => {
    expect(amountInWords(1_180_000)).toContain('Eleven Thousand Eight Hundred');
    expect(amountInWords(1_180_000)).toContain('Rupees');
    expect(amountInWords(0)).toContain('Zero');
  });
});
