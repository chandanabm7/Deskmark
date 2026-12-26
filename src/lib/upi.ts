export interface UpiLinkInput {
  upiId: string;
  payeeName: string;
  amountPaise: number;
  note: string;
}

/** Build a UPI deep link. Used for the QR image only, never as an href in email. */
export function buildUpiUri({ upiId, payeeName, amountPaise, note }: UpiLinkInput): string {
  const pa = encodeURIComponent(upiId.trim());
  const pn = encodeURIComponent(payeeName.trim());
  const rounded = Math.max(0, Math.round(amountPaise));
  const tn = encodeURIComponent(note.trim());
  if (rounded > 0) {
    const am = (rounded / 100).toFixed(2);
    return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&tn=${tn}`;
  }
  return `upi://pay?pa=${pa}&pn=${pn}&tn=${tn}`;
}

export function buildInvoiceUpiUri(input: Omit<UpiLinkInput, 'note'> & { invoiceNumber: string }): string {
  return buildUpiUri({
    upiId: input.upiId,
    payeeName: input.payeeName,
    amountPaise: input.amountPaise,
    note: `Invoice ${input.invoiceNumber}`,
  });
}

export function isLikelyUpiId(value: string): boolean {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9]{2,64}$/.test(value.trim());
}
