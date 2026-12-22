import { describe, expect, it } from 'vitest';
import { computeTotalsFromInput, isIntraState } from './totals';
import { divRoundHalfUp, parseAmountToPaise, formatNumber } from './money';

describe('totals', () => {
  it('computes discount and intra-state CGST/SGST with half-up rounding', () => {
    const totals = computeTotalsFromInput({
      items: [{ quantity: 3, ratePaise: 3333, discountPercent: 10, taxPercent: 18 }],
      businessState: 'Maharashtra',
      placeOfSupply: 'Maharashtra',
    });
    expect(totals.intraState).toBe(true);
    // gross = round(9999) = 9999, discount = round(999.9) = 1000, taxable = 8999
    expect(totals.subtotalPaise).toBe(9999);
    expect(totals.discountPaise).toBe(1000);
    expect(totals.taxablePaise).toBe(8999);
    // CGST = SGST = round(8999 x 18 / 200) = round(809.91) = 810
    expect(totals.cgstPaise).toBe(810);
    expect(totals.sgstPaise).toBe(810);
    expect(totals.igstPaise).toBe(0);
    expect(totals.totalPaise).toBe(8999 + 810 + 810);
  });

  it('uses IGST for a different state', () => {
    const totals = computeTotalsFromInput({
      items: [{ quantity: 1, ratePaise: 1_000_000, discountPercent: 0, taxPercent: 18 }],
      businessState: 'Maharashtra',
      placeOfSupply: 'Karnataka',
    });
    expect(totals.intraState).toBe(false);
    expect(totals.igstPaise).toBe(180_000);
    expect(totals.cgstPaise).toBe(0);
    expect(totals.sgstPaise).toBe(0);
    expect(totals.totalPaise).toBe(1_180_000);
  });

  it('rounds 3 items at 33.33 half up at line level then sums', () => {
    const totals = computeTotalsFromInput({
      items: Array.from({ length: 3 }, () => ({ quantity: 1, ratePaise: 3333, discountPercent: 0, taxPercent: 0 })),
      businessState: '',
      placeOfSupply: '',
    });
    expect(totals.lines.map((line) => line.totalPaise)).toEqual([3333, 3333, 3333]);
    expect(totals.totalPaise).toBe(9999);
  });

  it('splits advance on a proforma', () => {
    const totals = computeTotalsFromInput({
      items: [{ quantity: 1, ratePaise: 10_000, discountPercent: 0, taxPercent: 0 }],
      businessState: 'Maharashtra',
      placeOfSupply: 'Maharashtra',
      advancePercent: 30,
    });
    expect(totals.advancePaise).toBe(3000);
    expect(totals.balancePaise).toBe(7000);
  });

  it('treats missing state data as intra-state', () => {
    expect(isIntraState('', 'Karnataka')).toBe(true);
    expect(isIntraState('Maharashtra', '')).toBe(true);
    expect(isIntraState('Maharashtra', 'Karnataka')).toBe(false);
  });
});

describe('money helpers', () => {
  it('rounds half up', () => {
    expect(divRoundHalfUp(5, 2)).toBe(3);
    expect(divRoundHalfUp(4, 2)).toBe(2);
  });

  it('parses paise without floating point', () => {
    expect(parseAmountToPaise('1,00,000.25')).toBe(10_000_025);
    expect(parseAmountToPaise('7500')).toBe(750_000);
    expect(parseAmountToPaise('abc')).toBeNull();
  });

  it('groups Indian digits', () => {
    expect(formatNumber(10_000_000, 'INR')).toBe('1,00,000.00');
    expect(formatNumber(10_000_000, 'USD')).toBe('100,000.00');
  });
});
