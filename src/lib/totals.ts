import type { InvoiceDoc, LineItem } from '@/types/document';
import { sameState } from './labels';
import { divRoundHalfUp } from './money';

export interface LineTotals {
  grossPaise: number;
  discountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  taxPaise: number;
  totalPaise: number;
}

export interface DocumentTotals {
  lines: LineTotals[];
  subtotalPaise: number;
  discountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  taxPaise: number;
  totalPaise: number;
  advancePaise: number;
  balancePaise: number;
  intraState: boolean;
  hasTax: boolean;
  hasDiscount: boolean;
}

export interface TotalsInput {
  items: Pick<LineItem, 'quantity' | 'ratePaise' | 'discountPercent' | 'taxPercent'>[];
  businessState: string;
  placeOfSupply: string;
  advancePercent?: number;
}

/** Same state (or missing state data) is intra-state: CGST + SGST. Different states: IGST. */
export function isIntraState(businessState: string, placeOfSupply: string): boolean {
  const a = businessState.trim();
  const b = placeOfSupply.trim();
  if (!a || !b) return true;
  return sameState(a, b);
}

/**
 * Round half up at line level, then sum.
 * gross = round(qty x rate); discount = round(gross x d%); taxable = gross - discount.
 * Intra-state: CGST = SGST = round(taxable x rate / 200). Inter-state: IGST = round(taxable x rate / 100).
 */
export function computeLineTotals(
  item: Pick<LineItem, 'quantity' | 'ratePaise' | 'discountPercent' | 'taxPercent'>,
  intraState: boolean,
): LineTotals {
  const qtyMilli = Math.round(Math.max(0, item.quantity) * 1000);
  const ratePaise = Math.max(0, Math.round(item.ratePaise));
  const grossPaise = divRoundHalfUp(qtyMilli * ratePaise, 1000);

  const discountBps = Math.min(10000, Math.max(0, Math.round((item.discountPercent || 0) * 100)));
  const discountPaise = Math.min(grossPaise, divRoundHalfUp(grossPaise * discountBps, 10000));
  const taxablePaise = grossPaise - discountPaise;

  const taxBps = Math.max(0, Math.round((item.taxPercent || 0) * 100));
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;
  if (intraState) {
    cgstPaise = divRoundHalfUp(taxablePaise * taxBps, 20000);
    sgstPaise = cgstPaise;
  } else {
    igstPaise = divRoundHalfUp(taxablePaise * taxBps, 10000);
  }
  const taxPaise = cgstPaise + sgstPaise + igstPaise;
  return {
    grossPaise,
    discountPaise,
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    taxPaise,
    totalPaise: taxablePaise + taxPaise,
  };
}

export function computeTotalsFromInput(input: TotalsInput): DocumentTotals {
  const intraState = isIntraState(input.businessState, input.placeOfSupply);
  const lines = input.items.map((item) => computeLineTotals(item, intraState));
  const sum = (pick: (line: LineTotals) => number) => lines.reduce((acc, line) => acc + pick(line), 0);

  const subtotalPaise = sum((l) => l.grossPaise);
  const discountPaise = sum((l) => l.discountPaise);
  const taxablePaise = sum((l) => l.taxablePaise);
  const cgstPaise = sum((l) => l.cgstPaise);
  const sgstPaise = sum((l) => l.sgstPaise);
  const igstPaise = sum((l) => l.igstPaise);
  const taxPaise = sum((l) => l.taxPaise);
  const totalPaise = sum((l) => l.totalPaise);

  const advanceBps = Math.min(10000, Math.max(0, Math.round((input.advancePercent ?? 0) * 100)));
  const advancePaise = advanceBps > 0 ? Math.min(totalPaise, divRoundHalfUp(totalPaise * advanceBps, 10000)) : 0;

  return {
    lines,
    subtotalPaise,
    discountPaise,
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    taxPaise,
    totalPaise,
    advancePaise,
    balancePaise: totalPaise - advancePaise,
    intraState,
    hasTax: taxPaise > 0,
    hasDiscount: discountPaise > 0,
  };
}

export function computeTotals(doc: Pick<InvoiceDoc, 'items' | 'business' | 'placeOfSupply' | 'advancePercent'>): DocumentTotals {
  return computeTotalsFromInput({
    items: doc.items,
    businessState: doc.business.state,
    placeOfSupply: doc.placeOfSupply,
    advancePercent: doc.advancePercent,
  });
}
