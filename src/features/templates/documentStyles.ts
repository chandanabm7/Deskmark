import { FONT_FACES_CSS } from './fontFaces';

/**
 * All paper styles live in this one string. It is injected into the app once and
 * into the PDF HTML once, so screen, print and PDF share the same rules.
 */
export const DOCUMENT_CSS = `${FONT_FACES_CSS}

@keyframes if-roll {
  0% { opacity: 0.35; transform: translateY(-0.32em); }
  100% { opacity: 1; transform: translateY(0); }
}

.if-doc {
  --if-ink: #101828;
  --if-muted: #475467;
  --if-rule: #D0D5DD;
  --if-soft: #F2F4F7;
  --if-accent: #1D3557;
  --if-font-heading: 'Libre Baskerville', Georgia, serif;
  --if-font-body: 'Public Sans', sans-serif;
  --if-focus-color: #2D3BE0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  color: var(--if-ink);
  font-variant-numeric: proportional-nums;
}

.if-page {
  position: relative;
  flex: 0 0 auto;
  overflow: hidden;
  background: #FFFFFF;
  color: var(--if-ink);
  font-family: var(--if-font-body);
  font-size: 12px;
  line-height: 1.45;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  -webkit-text-size-adjust: 100%;
}

.if-page *,
.if-page *::before,
.if-page *::after { box-sizing: border-box; }

.if-page h1, .if-page h2, .if-page h3, .if-page p { margin: 0; }
.if-page h1 {
  font-family: var(--if-font-heading);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.01em;
}
.if-page img { max-width: 100%; }
.if-tnum, .if-total-value, .if-meta-value, .if-line-total, .if-due-first-amount { font-variant-numeric: tabular-nums; }
.if-uppercase { text-transform: uppercase; }
.if-text { white-space: pre-wrap; overflow-wrap: break-word; word-break: break-word; }
.if-roll { display: inline-block; animation: if-roll 220ms cubic-bezier(0.2, 0.7, 0.2, 1); }

.if-page-inner {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.if-page-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.if-tail { margin-top: 16px; }
.if-doc-title { color: var(--if-accent); }
.if-logo-wrap { display: flex; width: 100%; margin-bottom: 9px; }
.if-logo-img {
  display: block;
  width: auto;
  height: auto;
  max-height: calc(50px * var(--if-logo-scale, 1));
  max-width: calc(190px * var(--if-logo-scale, 1));
  object-fit: contain;
}

/* ---------- Editing fields ---------- */

.if-field-shell { display: block; position: relative; width: 100%; min-width: 0; border-radius: 2px; }
.if-field-wrap { position: relative; display: block; width: 100%; min-width: 0; height: 1.45em; }
.if-field {
  display: block;
  width: 100%;
  height: auto;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  font-style: inherit;
  line-height: inherit;
  letter-spacing: inherit;
  text-align: inherit;
  text-transform: inherit;
  font-variant-numeric: inherit;
  -webkit-appearance: none;
  appearance: none;
  resize: none;
  overflow: hidden;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: break-word;
  border-radius: 0;
  box-shadow: none;
  caret-color: var(--if-focus-color);
}
input.if-field { white-space: pre; overflow: hidden; text-overflow: clip; }
.if-field::placeholder { color: #98A2B3; opacity: 0.72; }
.if-field-wrap.is-scaled { overflow: visible; }
.if-field-wrap.is-scaled > .if-field {
  position: absolute;
  left: 0;
  top: 0;
  width: calc(100% / var(--if-z, 1));
  transform: scale(var(--if-z, 1));
  transform-origin: 0 0;
}
.if-editable .if-field-shell:hover {
  outline: 1.5px dashed var(--if-focus-color);
  outline-offset: 2px;
  background: rgba(45, 59, 224, 0.055);
}
.if-editable .if-field-shell:focus-within {
  outline: 2px solid var(--if-focus-color);
  outline-offset: 2px;
  background: rgba(45, 59, 224, 0.035);
}
.if-editable .if-field:focus { outline: none; }

/* ---------- Uploads ---------- */

.if-upload { position: relative; display: inline-flex; flex-direction: column; gap: 3px; max-width: 100%; }
.if-upload-input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.if-upload-add {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 7px 9px;
  border: 1px dashed #98A2B3;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.72);
  color: #475467;
  font-family: var(--if-font-body);
  font-size: 9px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
}
.if-upload-add:hover { border-color: var(--if-focus-color); color: var(--if-focus-color); }
.if-upload--compact .if-upload-add { min-height: 24px; padding: 5px 7px; font-size: 8.5px; }
.if-logo-edit, .if-sign-edit { position: relative; display: inline-flex; align-items: flex-start; max-width: 100%; }
.if-upload-preview { display: block; max-width: 100%; padding: 0; border: 0; background: transparent; cursor: pointer; }
.if-logo-upload .if-logo-img { max-height: calc(42px * var(--if-logo-scale, 1)); max-width: calc(170px * var(--if-logo-scale, 1)); }
.if-upload-remove {
  position: absolute;
  top: -7px;
  right: -7px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid var(--if-rule);
  border-radius: 50%;
  background: #FFFFFF;
  color: #475467;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.12);
}
.if-upload-remove:hover { border-color: #B54708; color: #B54708; }
.if-upload-error { max-width: 200px; color: #B54708; font-size: 8.5px; line-height: 1.25; }
.if-sign-img { display: block; width: auto; height: auto; max-height: 42px; max-width: 170px; object-fit: contain; }

/* ---------- Shared blocks ---------- */

.if-business-name { font-family: var(--if-font-heading); font-weight: 700; font-size: 20px; line-height: 1.15; letter-spacing: -0.01em; color: inherit; }
.if-business-address { max-width: 300px; margin-top: 4px; color: var(--if-muted); font-size: 10.5px; line-height: 1.45; }
.if-contact { display: flex; flex-wrap: wrap; gap: 1px 12px; margin-top: 4px; color: var(--if-muted); font-size: 10px; line-height: 1.5; }
.if-contact .if-field-shell { flex: 1 1 96px; width: auto; max-width: 100%; }
.if-gst-line { display: flex; flex-wrap: wrap; gap: 2px 14px; margin-top: 5px; color: var(--if-muted); font-size: 10px; line-height: 1.5; }
.if-gst-item { display: inline-flex; align-items: baseline; gap: 5px; min-width: 0; font-variant-numeric: tabular-nums; }
.if-gst-line .if-field-shell { flex: 1 1 104px; width: auto; max-width: 100%; }
.if-gst-label { color: #667085; font-size: 8px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; white-space: nowrap; }

.if-client-label { margin-bottom: 3px; color: #667085; font-family: var(--if-font-body); font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; line-height: 1.3; text-transform: uppercase; }
.if-client-name { font-family: var(--if-font-heading); font-weight: 700; font-size: 15px; line-height: 1.25; color: var(--if-ink); }
.if-client-address { max-width: 330px; margin-top: 4px; color: var(--if-muted); font-size: 10.5px; line-height: 1.45; }

.if-meta { display: grid; gap: 3px; width: 100%; min-width: 180px; }
.if-meta-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 12px; font-size: 10.5px; line-height: 1.55; }
.if-meta-label { color: #667085; text-align: left; }
.if-meta-value { min-width: 78px; color: var(--if-ink); font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; }
.if-meta--compact { gap: 1px; min-width: 165px; }
.if-meta--compact .if-meta-row { font-size: 9.5px; line-height: 1.5; }

.if-section-title { margin-bottom: 5px; color: #667085; font-size: 8.5px; font-weight: 700; letter-spacing: 0.09em; line-height: 1.35; text-transform: uppercase; }

.if-page-footer {
  display: flex;
  flex: 0 0 auto;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-top: 10px;
  padding-top: 9px;
  color: #667085;
  font-size: 8.5px;
  line-height: 1.35;
}
.if-footer-text { flex: 1 1 auto; min-width: 0; }
.if-page-number { flex: 0 0 auto; white-space: nowrap; font-variant-numeric: tabular-nums; }

.if-cont-header { display: flex; align-items: baseline; justify-content: space-between; gap: 20px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--if-accent); }
.if-cont-left { display: flex; align-items: baseline; gap: 9px; min-width: 0; }
.if-cont-title { color: var(--if-accent); font-family: var(--if-font-heading); font-size: 13px; font-weight: 700; line-height: 1.3; }
.if-cont-number { color: var(--if-muted); font-size: 10px; font-variant-numeric: tabular-nums; }
.if-cont-right { overflow: hidden; color: var(--if-muted); font-size: 10px; text-align: right; text-overflow: ellipsis; white-space: nowrap; }

/* ---------- Items table ---------- */

.if-density-airy { --row-font: 12px; --row-lh: 17px; --row-pad: 8px; --row-min: 42px; }
.if-density-regular { --row-font: 11.5px; --row-lh: 16px; --row-pad: 7px; --row-min: 34px; }
.if-density-dense { --row-font: 10.5px; --row-lh: 14.5px; --row-pad: 5px; --row-min: 28px; }

.if-table-wrap { position: relative; width: 100%; }
.if-items { width: 100%; border-collapse: collapse; table-layout: fixed; }
.if-col-sku { width: 9%; }
.if-col-hsn { width: 10%; }
.if-col-qty { width: 7%; }
.if-col-rate { width: 12%; }
.if-col-discount { width: 9%; }
.if-col-tax { width: 7%; }
.if-col-amount { width: 13%; }

.if-items th {
  padding: 0 7px 7px;
  border-bottom: 1.5px solid var(--if-ink);
  color: var(--if-muted);
  font-family: var(--if-font-heading);
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.07em;
  line-height: 1.35;
  text-align: left;
  text-transform: uppercase;
  vertical-align: bottom;
}
.if-items th.if-num, .if-items td.if-num { text-align: right; }
.if-items td {
  height: var(--row-min, 34px);
  padding: var(--row-pad, 7px) 7px;
  border-bottom: 1px solid var(--if-rule);
  color: var(--if-ink);
  font-size: var(--row-font, 11.5px);
  line-height: var(--row-lh, 16px);
  text-align: left;
  vertical-align: top;
  overflow-wrap: break-word;
  word-break: break-word;
}
.if-items td.if-c-description { position: relative; padding-left: 2px; }
.if-items th.if-c-description { padding-left: 2px; }
.if-items .if-line-total { font-weight: 600; }
.if-items .if-empty-row td { height: auto; padding: 16px 8px; color: #667085; font-size: 10px; text-align: center; }

.if-table--grid .if-items { border: 1px solid #98A2B3; }
.if-table--grid .if-items th { padding: 6px 7px; border: 1px solid #98A2B3; background: var(--if-soft); color: var(--if-ink); vertical-align: middle; }
.if-table--grid .if-items td { border: 1px solid var(--if-rule); }
.if-table--borderless .if-items th { border-bottom: 0; padding-bottom: 10px; color: #98A2B3; font-weight: 500; }
.if-table--borderless .if-items td { border-bottom: 0; }
.if-table--banded .if-items th { border-bottom: 2px solid var(--if-ink); }
.if-table--banded .if-items td { border-bottom: 0; }
.if-table--banded .if-items tbody tr:nth-child(even) td { background: #F7F8FA; }
.if-table--dashed .if-items th { padding-bottom: 5px; border-bottom: 1px dashed #98A2B3; font-family: var(--if-font-body); letter-spacing: 0.04em; color: #344054; }
.if-table--dashed .if-items td { border-bottom: 1px dashed #98A2B3; }

.if-row-handle, .if-row-delete, .if-row-insert {
  position: absolute;
  z-index: 6;
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms ease, border-color 120ms ease, color 120ms ease;
}
.if-row-handle, .if-row-delete {
  left: -32px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 23px;
  height: 23px;
  padding: 0;
  border: 1px solid var(--if-rule);
  border-radius: 5px;
  background: #FFFFFF;
  color: #475467;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
}
.if-row-handle { top: 3px; cursor: grab; }
.if-row-delete { top: 29px; }
.if-row-handle:hover, .if-row-delete:hover { border-color: var(--if-focus-color); color: var(--if-focus-color); }
.if-row-delete:hover { border-color: #B54708; color: #B54708; }
.if-row-insert {
  left: 50%;
  bottom: -10px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 20px;
  padding: 0 6px;
  border: 1px solid var(--if-focus-color);
  border-radius: 10px;
  background: #FFFFFF;
  color: #2D3BE0;
  font-family: var(--if-font-body);
  font-size: 8.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transform: translateX(-50%);
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.12);
}
.if-items tr:hover .if-row-handle,
.if-items tr:hover .if-row-delete,
.if-items tr:hover .if-row-insert,
.if-items tr:focus-within .if-row-handle,
.if-items tr:focus-within .if-row-delete,
.if-items tr:focus-within .if-row-insert { opacity: 1; pointer-events: auto; }
.if-items tr:hover .if-row-insert, .if-items tr:focus-within .if-row-insert { z-index: 7; }

.if-add-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  padding: 5px 8px;
  border: 1px dashed #98A2B3;
  border-radius: 3px;
  background: #FFFFFF;
  color: #2D3BE0;
  font-family: var(--if-font-body);
  font-size: 9px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
}
.if-add-item:hover { border-color: #2D3BE0; background: rgba(45, 59, 224, 0.05); }

/* ---------- Totals, words, payment, notes, signature ---------- */

.if-totals { width: 230px; margin-left: auto; font-size: 10.5px; line-height: 1.45; }
.if-total-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 16px; padding: 3px 0; }
.if-total-label { min-width: 0; color: var(--if-muted); }
.if-total-value { color: var(--if-ink); font-weight: 600; text-align: right; white-space: nowrap; }
.if-total-row--grand { margin-top: 4px; padding-top: 7px; border-top: 1.5px solid var(--if-ink); }
.if-total-row--grand .if-total-label { color: var(--if-ink); font-weight: 700; }
.if-total-row--grand .if-total-value { font-family: var(--if-font-heading); font-size: 15px; font-weight: 700; }
.if-total-row--due { margin-top: 5px; padding: 7px 9px; border-radius: 2px; background: var(--if-accent); }
.if-total-row--due .if-total-label, .if-total-row--due .if-total-value { color: #FFFFFF; font-weight: 700; }
.if-total-row--due .if-total-value { font-family: var(--if-font-heading); font-size: 14px; }
.if-total-row--due .if-field-shell:hover { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.14); }
.if-total-row--due .if-field-shell:focus-within { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.18); }

.if-totals--boxed { padding: 8px 11px; border: 1px solid #98A2B3; background: #FFFFFF; }
.if-totals--boxed .if-total-row--grand { margin-top: 5px; padding-top: 7px; border-top: 1px solid #98A2B3; }
.if-totals--highlight .if-total-row--grand { margin-top: 7px; padding: 9px 11px; border-top: 0; border-radius: 2px; background: var(--if-accent); }
.if-totals--highlight .if-total-row--grand .if-total-label,
.if-totals--highlight .if-total-row--grand .if-total-value { color: #FFFFFF; }
.if-totals--highlight .if-total-row--grand .if-field-shell:hover { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.14); }
.if-totals--highlight .if-total-row--grand .if-field-shell:focus-within { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.18); }
.if-totals--stacked .if-total-row--grand { border-top-color: var(--if-accent); }
.if-totals--stacked .if-total-row--grand .if-total-value { font-weight: 500; }

.if-words { display: grid; gap: 2px; padding: 7px 10px; border-left: 3px solid var(--if-accent); background: #F8FAFC; }
.if-words-label { color: #667085; font-size: 8px; font-weight: 700; letter-spacing: 0.08em; line-height: 1.4; text-transform: uppercase; }
.if-words-value { color: var(--if-ink); font-size: 10px; font-weight: 600; line-height: 1.45; }

.if-payment { margin-top: 11px; }
.if-payment-body { display: flex; align-items: flex-start; gap: 11px; }
.if-qr { display: flex; flex: 0 0 auto; flex-direction: column; align-items: center; gap: 2px; width: 76px; }
.if-qr-svg { display: block; width: 76px; height: 76px; border: 1px solid #E4E7EC; background: #FFFFFF; }
.if-qr-caption { color: #667085; font-size: 7.5px; line-height: 1.3; }
.if-qr-empty { display: flex; align-items: center; justify-content: center; width: 76px; min-height: 76px; padding: 5px; border: 1px dashed #98A2B3; border-radius: 3px; color: #667085; font-size: 7.5px; line-height: 1.3; text-align: center; }
.if-payment-details { display: grid; flex: 1 1 auto; gap: 3px; min-width: 0; font-size: 9px; line-height: 1.45; }
.if-pay-row { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; gap: 7px; }
.if-pay-label { color: #667085; white-space: nowrap; }
.if-pay-value { color: var(--if-ink); overflow-wrap: anywhere; }
.if-upi-id { font-weight: 600; }
.if-bank-grid { display: grid; gap: 1px; }

.if-notes { display: grid; gap: 9px; color: var(--if-muted); font-size: 9.5px; line-height: 1.5; }
.if-note-block p { white-space: pre-wrap; }

.if-signature { width: 200px; margin-left: auto; color: var(--if-muted); font-size: 9px; line-height: 1.4; }
.if-signature .if-sign-upload { margin-bottom: 2px; }
.if-signature .if-sign-line { height: 0; margin: 2px 0 4px; border-top: 1px solid #98A2B3; }
.if-sign-name { display: block; color: var(--if-ink); font-weight: 600; }
.if-sign-label { margin-top: 1px; color: #667085; font-size: 8px; line-height: 1.4; }
.if-sign-date { display: flex; align-items: flex-end; gap: 8px; margin-top: 11px; color: #667085; font-size: 8px; }
.if-sign-date-line { flex: 1 1 auto; height: 13px; border-bottom: 1px solid #98A2B3; }
.if-signature--acceptance { width: 250px; padding: 13px 15px 12px; border: 1px solid var(--if-rule); background: #FAFAF8; }

.if-paid-stamp {
  position: absolute;
  top: 22px;
  right: 22px;
  z-index: 20;
  padding: 6px 12px 5px;
  border: 2.5px solid #1E8E5A;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.92);
  color: #1E8E5A;
  font-family: var(--if-font-heading);
  line-height: 1;
  text-align: center;
  pointer-events: none;
  transform: rotate(-7deg);
  box-shadow: inset 0 0 0 1.5px #FFFFFF, inset 0 0 0 2.5px #1E8E5A;
}
.if-paid-word { display: block; font-size: 17px; font-weight: 800; letter-spacing: 0.12em; }
.if-paid-date { display: block; margin-top: 4px; font-family: var(--if-font-body); font-size: 7px; font-weight: 600; letter-spacing: 0.04em; }

/* ---------- Classic and Quotation ---------- */

.if-l-classic { padding: 44px 52px 32px; }
.if-cl-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 28px; margin-bottom: 18px; }
.if-cl-brand { flex: 1 1 55%; min-width: 0; }
.if-cl-meta { display: flex; flex: 0 1 238px; flex-direction: column; align-items: flex-end; gap: 9px; }
.if-cl-title { width: 100%; color: var(--if-ink); font-size: 33px; line-height: 1; text-align: right; }
.if-cl-parties { margin-bottom: 2px; padding-bottom: 12px; border-bottom: 1px solid var(--if-rule); }
.if-cl-parties .if-client { max-width: 380px; }
.if-cl-tail { margin-top: 16px; }
.if-cl-summary { display: grid; grid-template-columns: minmax(0, 1fr) 228px; align-items: start; gap: 28px; margin-top: 16px; }
.if-cl-side { min-width: 0; }
.if-cl-totals { width: 228px; }
.if-cl-sign { margin-top: 16px; }
.if-quote-strip { display: flex; flex-wrap: wrap; align-items: baseline; gap: 3px 9px; margin-bottom: 14px; padding: 8px 11px; border: 1px solid var(--if-rule); border-left: 3px solid var(--if-accent); background: #FAFAF8; color: var(--if-muted); font-size: 9.5px; line-height: 1.45; }
.if-quote-strip-label { color: #667085; font-size: 8px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.if-quote-strip strong { color: var(--if-ink); font-weight: 700; }

/* ---------- Grid: Ledger, Tax Invoice, Retail Counter ---------- */

.if-l-grid { padding: 42px 48px 32px; }
.if-gr-header { margin-bottom: 14px; }
.if-gr-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
.if-gr-brand { flex: 1 1 auto; min-width: 0; }
.if-gr-brand .if-logo-wrap { margin-bottom: 6px; }
.if-gr-titlebox { display: flex; flex: 0 1 238px; flex-direction: column; align-items: flex-end; gap: 8px; text-align: right; }
.if-gr-title { width: 100%; color: var(--if-accent); font-size: 28px; line-height: 1.05; text-align: right; }
.if-gr-parties { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 12px; padding: 10px 0 11px; border-top: 1px solid var(--if-rule); border-bottom: 1px solid var(--if-rule); }
.if-gr-parties .if-client { max-width: 430px; }
.if-supply { display: flex; flex-direction: column; gap: 2px; min-width: 130px; max-width: 190px; font-size: 9.5px; line-height: 1.45; text-align: right; }
.if-supply-label { color: #667085; font-size: 8px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.if-supply-value { color: var(--if-ink); font-weight: 600; }
.if-supply .if-field-shell { text-align: right; }
.if-gr-tail { margin-top: 14px; }
.if-gr-words { margin-bottom: 12px; }
.if-gr-summary { display: grid; grid-template-columns: minmax(0, 1fr) 232px; align-items: start; gap: 28px; margin-top: 14px; }
.if-gr-side { min-width: 0; }
.if-gr-totals { width: 232px; }
.if-gr-sign { margin-top: 14px; }

.if-l-grid--default .if-gr-header { padding-top: 9px; border-top: 2px solid var(--if-accent); }
.if-l-grid--default .if-gr-title { font-size: 27px; }
.if-l-grid--gst .if-gr-header { padding-top: 11px; border-top: 5px solid var(--if-accent); }
.if-l-grid--gst .if-gr-parties { padding-left: 10px; padding-right: 10px; border-color: #E7D5CF; background: #FCF8F6; }
.if-l-grid--retail .if-gr-header { padding: 11px 13px 10px; border: 1.5px solid var(--if-ink); border-top: 6px solid var(--if-accent); background: #F7FBFA; }
.if-l-grid--retail .if-gr-title { font-size: 25px; line-height: 1.02; }
.if-l-grid--retail .if-items th { background: #EAF4F2; }
.if-l-grid--retail .if-gr-totals { border-top: 3px solid var(--if-accent); }

/* ---------- Minimal: Whitespace and Elegant ---------- */

.if-l-minimal { padding: 62px 68px 48px; }
.if-l-minimal--elegant { padding: 58px 74px 46px; }
.if-mn-header { margin-bottom: 22px; }
.if-mn-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 32px; }
.if-mn-brand { flex: 1 1 55%; min-width: 0; }
.if-mn-meta { display: flex; flex: 0 1 228px; flex-direction: column; align-items: flex-end; gap: 11px; text-align: right; }
.if-mn-title { width: 100%; color: var(--if-ink); font-size: 40px; font-weight: 400; line-height: 1; letter-spacing: -0.025em; text-align: right; }
.if-mn-parties { margin-bottom: 18px; }
.if-mn-totals { width: 230px; }
.if-mn-below { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 34px; margin-top: 18px; }
.if-mn-side { max-width: 390px; }
.if-mn-sign { width: 190px; margin-left: 0; }
.if-l-minimal--whitespace .if-mn-brand .if-business-name { font-size: 18px; font-weight: 500; letter-spacing: 0.01em; }
.if-l-minimal--whitespace .if-logo-img { max-height: calc(40px * var(--if-logo-scale, 1)); }
.if-l-minimal--whitespace .if-mn-parties .if-client-name { font-size: 16px; font-weight: 500; }
.if-l-minimal--whitespace .if-items th { padding-bottom: 11px; border-bottom: 0; color: #98A2B3; font-weight: 500; }
.if-l-minimal--whitespace .if-items td { border-bottom: 0; }
.if-l-minimal--whitespace .if-totals--stacked .if-total-row--grand { border-top: 0; padding-top: 4px; }
.if-l-minimal--whitespace .if-totals--stacked .if-total-row--grand .if-total-value { font-size: 21px; font-weight: 500; }
.if-l-minimal--whitespace .if-mn-tail { margin-top: 6px; }

.if-l-minimal--elegant .if-mn-header { padding-bottom: 16px; border-bottom: 1px solid var(--if-rule); }
.if-l-minimal--elegant .if-mn-title { color: var(--if-accent); font-size: 41px; font-weight: 700; letter-spacing: -0.015em; }
.if-l-minimal--elegant .if-mn-brand .if-business-name { font-size: 19px; }
.if-l-minimal--elegant .if-items th { padding-bottom: 8px; border-bottom: 1px solid var(--if-ink); }
.if-l-minimal--elegant .if-items td { border-bottom: 1px solid #E4E7EC; }
.if-l-minimal--elegant .if-mn-totals { width: 238px; }
.if-l-minimal--elegant .if-mn-below { margin-top: 16px; padding-top: 15px; border-top: 1px solid var(--if-rule); }
.if-l-minimal--elegant .if-signature { width: 200px; }

/* ---------- Bold Band ---------- */

.if-l-band { padding: 0 48px 32px; }
.if-bd-band {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 34px;
  min-height: 186px;
  margin: 0 -48px;
  padding: 36px 48px 30px;
  background: var(--if-accent);
  color: #FFFFFF;
}
.if-bd-brand { flex: 1 1 55%; min-width: 0; color: #FFFFFF; }
.if-bd-brand .if-logo-wrap { display: inline-flex; width: auto; margin-bottom: 9px; padding: 6px 8px; border-radius: 2px; background: #FFFFFF; }
.if-bd-brand .if-logo-img, .if-bd-brand .if-upload-preview .if-logo-img { max-height: calc(36px * var(--if-logo-scale, 1)); max-width: 140px; }
.if-bd-brand .if-business-name { color: #FFFFFF; font-size: 23px; }
.if-bd-brand .if-business-address { max-width: 280px; color: rgba(255, 255, 255, 0.84); }
.if-bd-brand .if-upload-add { border-color: rgba(255, 255, 255, 0.58); background: transparent; color: #FFFFFF; }
.if-bd-band .if-field::placeholder { color: rgba(255, 255, 255, 0.66); }
.if-bd-band .if-field-shell:hover { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.12); }
.if-bd-band .if-field-shell:focus-within { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.16); }
.if-bd-heading { display: flex; flex: 0 1 250px; flex-direction: column; align-items: flex-end; gap: 11px; text-align: right; }
.if-bd-title { width: 100%; color: #FFFFFF; font-size: 44px; line-height: 0.98; letter-spacing: -0.03em; text-align: right; }
.if-bd-heading .if-meta-label { color: rgba(255, 255, 255, 0.74); }
.if-bd-heading .if-meta-value { color: #FFFFFF; }
.if-bd-parties { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; padding: 16px 0 14px; }
.if-bd-parties .if-client { max-width: 400px; }
.if-bd-parties .if-client-label { color: var(--if-accent); }
.if-bd-tail { margin-top: 14px; }
.if-bd-summary { display: grid; grid-template-columns: minmax(0, 1fr) 236px; align-items: start; gap: 28px; }
.if-bd-side { min-width: 0; }
.if-bd-totals { width: 236px; }
.if-bd-sign { margin-top: 14px; }

/* ---------- Sidebar ---------- */

.if-l-sidebar { padding: 0; }
.if-sb-left {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 252px;
  padding: 38px 27px 48px;
  overflow: hidden;
  border-right: 1px solid var(--if-rule);
  background: #F2F4F7;
  background: color-mix(in srgb, var(--if-accent) 8%, #FFFFFF);
}
.if-sb-left .if-logo-wrap { margin-bottom: 0; }
.if-sb-left .if-logo-img { max-height: calc(40px * var(--if-logo-scale, 1)); max-width: 150px; }
.if-sb-business .if-business-name { font-size: 17px; }
.if-sb-business .if-business-address { max-width: 190px; font-size: 9.5px; }
.if-sb-business .if-contact, .if-sb-business .if-gst-line { gap: 1px 8px; font-size: 8.5px; }
.if-sb-business .if-contact .if-field-shell { flex: 1 1 100%; }
.if-sb-rule { height: 1px; margin: 0; background: #CBD5E1; }
.if-sb-title-wrap .if-meta { width: 100%; min-width: 0; gap: 1px; }
.if-sb-title-wrap .if-meta-row { font-size: 9px; line-height: 1.5; }
.if-sb-title-wrap .if-meta-value { min-width: 64px; }
.if-sb-title { width: 100%; margin-bottom: 7px; color: var(--if-accent); font-size: 34px; line-height: 1; letter-spacing: -0.025em; }
.if-sb-client .if-client-label { color: var(--if-accent); }
.if-sb-client .if-client-name { font-size: 14px; }
.if-sb-client .if-client-address { max-width: 192px; font-size: 9px; }
.if-sb-client .if-contact { gap: 1px 8px; font-size: 8.5px; }
.if-sb-client .if-contact .if-field-shell { flex: 1 1 100%; }
.if-sb-right { display: flex; flex: 1 1 auto; flex-direction: column; min-width: 0; min-height: 0; margin-left: 252px; padding: 28px 40px 20px 34px; }
.if-sb-right-top { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--if-ink); }
.if-sb-kicker { color: var(--if-ink); font-family: var(--if-font-heading); font-size: 12px; font-weight: 700; }
.if-sb-top-number { color: var(--if-muted); font-size: 9.5px; }
.if-sb-cont { margin-bottom: 14px; }
.if-sb-tail { margin-top: 14px; }
.if-sb-summary { display: grid; grid-template-columns: minmax(0, 1fr) 184px; align-items: start; gap: 17px; }
.if-sb-side { min-width: 0; }
.if-sb-totals { width: 184px; font-size: 9.5px; }
.if-sb-totals .if-total-row--grand .if-total-value { font-size: 13px; }
.if-sb-side .if-notes { gap: 7px; font-size: 9px; }
.if-sb-side .if-payment-body { gap: 7px; }
.if-sb-side .if-qr, .if-sb-side .if-qr-svg { width: 60px; height: 60px; }
.if-sb-side .if-qr-empty { width: 60px; min-height: 60px; }
.if-sb-side .if-payment-details { font-size: 8.5px; }
.if-sb-sign { width: 174px; margin-top: 12px; }
.if-l-sidebar .if-page-footer { margin-top: 0; padding: 0 40px 24px 27px; font-size: 8px; }

/* ---------- Boardroom and Proforma ---------- */

.if-l-boardroom { padding: 0 48px 32px; }
.if-br-header { margin: 0 -48px 16px; }
.if-br-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 30px; padding: 28px 48px 24px; background: var(--if-accent); color: #FFFFFF; }
.if-br-brand { flex: 1 1 56%; min-width: 0; color: #FFFFFF; }
.if-br-brand .if-logo-wrap { margin-bottom: 7px; }
.if-br-brand .if-logo-img { max-height: calc(38px * var(--if-logo-scale, 1)); max-width: 145px; }
.if-br-brand .if-business-name { color: #FFFFFF; font-size: 22px; }
.if-br-brand .if-business-address { max-width: 300px; color: rgba(255, 255, 255, 0.84); }
.if-br-brand .if-gst-line { color: rgba(255, 255, 255, 0.84); }
.if-br-brand .if-gst-label { color: rgba(255, 255, 255, 0.66); }
.if-br-top .if-field::placeholder { color: rgba(255, 255, 255, 0.64); }
.if-br-top .if-field-shell:hover { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.12); }
.if-br-top .if-field-shell:focus-within { outline-color: #FFFFFF; background: rgba(255, 255, 255, 0.16); }
.if-br-top .if-upload-add { border-color: rgba(255, 255, 255, 0.58); background: transparent; color: #FFFFFF; }
.if-br-heading { display: flex; flex: 0 1 250px; flex-direction: column; align-items: flex-end; gap: 9px; text-align: right; }
.if-br-title { width: 100%; color: #FFFFFF; font-size: 30px; line-height: 1.02; text-align: right; }
.if-br-heading .if-meta-label { color: rgba(255, 255, 255, 0.74); }
.if-br-heading .if-meta-value { color: #FFFFFF; }
.if-br-sub { display: flex; justify-content: space-between; gap: 24px; padding: 12px 48px 13px; border-bottom: 1px solid var(--if-rule); background: #F2F4F7; }
.if-br-sub .if-client { display: grid; grid-template-columns: 76px minmax(0, 1fr); align-items: start; column-gap: 12px; row-gap: 1px; width: 100%; }
.if-br-sub .if-client > * { grid-column: 2; }
.if-br-sub .if-client > .if-client-label { grid-column: 1; grid-row: 1 / span 5; margin: 1px 0 0; }
.if-br-sub .if-client-name { font-size: 14px; }
.if-br-sub .if-client-address { max-width: 500px; margin-top: 1px; }
.if-br-tail { margin-top: 14px; }
.if-proforma-banner { display: block; margin-bottom: 13px; padding: 9px 11px; border: 1px solid #DDD6FE; border-left: 4px solid var(--if-accent); background: #F6F3FF; color: #344054; font-size: 9.5px; line-height: 1.45; }
.if-proforma-banner strong { color: var(--if-accent); font-weight: 700; }
.if-br-summary { display: grid; grid-template-columns: minmax(0, 1fr) 230px; align-items: start; gap: 28px; }
.if-br-side { min-width: 0; }
.if-br-totals { width: 230px; }
.if-br-sign { margin-top: 14px; }

/* ---------- Studio ---------- */

.if-l-studio { padding: 42px 56px 42px; }
.if-st-head { margin-bottom: 16px; }
.if-st-topline { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 26px; }
.if-st-topline .if-logo-wrap { width: auto; margin-bottom: 0; }
.if-st-topline .if-logo-img { max-height: calc(28px * var(--if-logo-scale, 1)); max-width: 130px; }
.if-st-doc { display: flex; align-items: baseline; gap: 9px; }
.if-st-title { color: var(--if-accent); font-family: var(--if-font-body); font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
.if-st-number { color: #667085; font-size: 9.5px; }
.if-st-main { display: flex; align-items: flex-end; justify-content: space-between; gap: 28px; margin-top: 10px; }
.if-st-name { flex: 1 1 auto; min-width: 0; }
.if-st-name .if-business-name { color: var(--if-ink); font-family: var(--if-font-heading); font-size: 52px; font-weight: 700; line-height: 0.96; letter-spacing: -0.035em; }
.if-st-meta { flex: 0 0 190px; padding-bottom: 2px; }
.if-st-accent-line { width: 100%; height: 5px; margin-top: 14px; background: var(--if-accent); }
.if-st-parties { display: flex; align-items: flex-start; justify-content: space-between; gap: 28px; margin-bottom: 18px; padding-top: 13px; }
.if-st-parties .if-client { max-width: 360px; }
.if-st-parties .if-client-label { color: var(--if-accent); }
.if-st-contact { flex: 0 1 230px; }
.if-st-contact .if-business { text-align: right; }
.if-st-contact .if-contact { justify-content: flex-end; }
.if-st-contact .if-field-shell { text-align: right; }
.if-st-tail { margin-top: 14px; }
.if-st-summary { display: grid; grid-template-columns: minmax(0, 1fr) 250px; align-items: start; gap: 32px; }
.if-st-side { min-width: 0; }
.if-st-totals { width: 250px; }
.if-st-totals .if-total-row--grand { padding-top: 9px; border-top: 2px solid var(--if-accent); }
.if-st-totals .if-total-row--grand .if-total-value { font-family: var(--if-font-heading); font-size: 27px; font-weight: 700; letter-spacing: -0.02em; }
.if-st-sign { width: 200px; margin-top: 16px; }

/* ---------- Receipt (thermal) ---------- */

.if-l-thermal { align-items: center; padding: 42px 0 32px; }
.if-th-receipt { display: flex; flex: 1 1 auto; flex-direction: column; width: 430px; min-height: 0; padding: 0 24px; border-left: 1px dashed var(--if-rule); border-right: 1px dashed var(--if-rule); }
.if-th-header { margin-bottom: 10px; text-align: center; }
.if-th-header .if-logo-wrap { margin-bottom: 7px; }
.if-th-header .if-logo-img { max-height: calc(40px * var(--if-logo-scale, 1)); max-width: 160px; }
.if-th-business { display: flex; flex-direction: column; align-items: center; }
.if-th-business .if-business-name { font-size: 17px; letter-spacing: 0.01em; }
.if-th-business .if-business-address { max-width: 310px; margin: 3px auto 0; font-size: 9px; text-align: center; }
.if-th-rule { width: 100%; margin: 9px 0; border-top: 1px dashed #98A2B3; }
.if-th-title-row { margin-bottom: 5px; text-align: center; }
.if-th-title { width: 100%; color: var(--if-ink); font-size: 19px; letter-spacing: 0.12em; text-align: center; text-transform: uppercase; }
.if-th-title .if-field-shell { text-align: center; }
.if-th-header .if-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 14px; width: 100%; min-width: 0; }
.if-th-header .if-meta-row { grid-template-columns: auto minmax(0, 1fr); gap: 8px; font-size: 9px; line-height: 1.5; }
.if-th-header .if-meta-row:first-child { grid-column: 1 / -1; }
.if-th-header .if-meta-value { min-width: 0; text-align: right; }
.if-th-client .if-client-label { color: #667085; text-align: center; }
.if-th-client .if-client-name { font-size: 12px; }
.if-th-client .if-contact { justify-content: center; gap: 1px 8px; font-size: 8.5px; }
.if-th-client .if-contact .if-field-shell { flex: 1 1 76px; text-align: center; }
.if-th-client .if-client-address { max-width: 320px; margin: 3px auto 0; font-size: 9px; text-align: center; }
.if-th-client .if-client-address .if-field-shell { text-align: center; }
.if-th-client .if-gst-line { justify-content: center; font-size: 8.5px; }
.if-l-thermal .if-items td { padding-left: 4px; padding-right: 4px; }
.if-l-thermal .if-items td.if-c-description { padding-left: 0; }
.if-l-thermal .if-th-tail { margin-top: 5px; }
.if-l-thermal .if-th-tail .if-th-rule { margin: 8px 0; }
.if-th-totals { width: 100%; }
.if-th-totals.if-totals--stacked .if-total-row--grand { margin-top: 3px; padding-top: 6px; border-top: 1px dashed #98A2B3; font-size: 11px; }
.if-th-totals.if-totals--stacked .if-total-row--grand .if-total-value { font-family: var(--if-font-heading); font-size: 18px; font-weight: 700; }
.if-th-payment { margin-top: 7px; }
.if-th-payment .if-payment-body { align-items: center; justify-content: center; gap: 12px; }
.if-th-payment .if-qr, .if-th-payment .if-qr-svg { width: 72px; height: 72px; }
.if-th-payment .if-qr { width: 72px; }
.if-th-payment .if-payment-details { flex: 0 1 auto; max-width: 230px; font-size: 8.5px; }
.if-th-notes { gap: 6px; margin-top: 8px; font-size: 8.5px; }
.if-th-notes .if-section-title { margin-bottom: 2px; }
.if-l-thermal .if-page-footer { width: 430px; margin-top: 0; padding: 7px 24px 0; border-top: 1px dashed var(--if-rule); font-size: 8px; }

/* ---------- Hourly ---------- */

.if-l-hourly { padding: 42px 48px 32px; }
.if-hr-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 12px; }
.if-hr-brand { flex: 1 1 56%; min-width: 0; }
.if-hr-brand .if-logo-wrap { margin-bottom: 5px; }
.if-hr-heading { display: flex; flex: 0 1 238px; flex-direction: column; align-items: flex-end; gap: 8px; text-align: right; }
.if-hr-title { width: 100%; color: var(--if-accent); font-size: 29px; line-height: 1.04; text-align: right; }
.if-hr-project { display: grid; grid-template-columns: 1.35fr 1fr; margin-bottom: 14px; border: 1px solid var(--if-rule); border-left: 4px solid var(--if-accent); background: #F8FAFD; }
.if-hr-project-cell { min-width: 0; padding: 9px 13px; }
.if-hr-project-cell + .if-hr-project-cell { border-left: 1px solid var(--if-rule); }
.if-hr-kicker { margin-bottom: 2px; color: #667085; font-size: 8px; font-weight: 700; letter-spacing: 0.09em; line-height: 1.35; text-transform: uppercase; }
.if-hr-project-value { color: var(--if-ink); font-family: var(--if-font-heading); font-size: 14px; font-weight: 600; line-height: 1.3; }
.if-hr-parties { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 12px; padding-bottom: 11px; border-bottom: 1px solid var(--if-rule); }
.if-hr-parties .if-client { max-width: 430px; }
.if-hr-tail { margin-top: 14px; }
.if-hr-summary { display: grid; grid-template-columns: minmax(0, 1fr) 230px; align-items: start; gap: 28px; }
.if-hr-side { min-width: 0; }
.if-hr-totals { width: 230px; }
.if-hr-sign { margin-top: 14px; }

/* ---------- Amount Due First ---------- */

.if-l-duefirst { padding: 42px 48px 32px; }
.if-df-hero {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 26px;
  margin-bottom: 12px;
  padding: 18px 20px 18px 18px;
  border-left: 7px solid var(--if-accent);
  background: #F7F8FA;
  background: color-mix(in srgb, var(--if-accent) 7%, #FFFFFF);
}
.if-df-brand { flex: 1 1 50%; min-width: 0; align-self: center; }
.if-df-brand .if-logo-wrap { margin-bottom: 4px; }
.if-df-brand .if-logo-img { max-height: calc(32px * var(--if-logo-scale, 1)); max-width: 140px; }
.if-df-brand .if-business-name { font-size: 18px; }
.if-df-brand .if-business-address { max-width: 260px; font-size: 9px; }
.if-df-due { display: flex; flex: 0 1 322px; flex-direction: column; align-items: flex-end; gap: 4px; min-width: 0; text-align: right; }
.if-df-due-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 5px 9px; }
.if-df-due-label { color: var(--if-muted); font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; line-height: 1.4; text-transform: uppercase; }
.if-df-due-chip { display: inline-block; padding: 3px 7px; border-radius: 2px; background: var(--if-accent); color: #FFFFFF; font-size: 8px; font-weight: 700; line-height: 1.4; white-space: nowrap; }
.if-df-due-amount { color: var(--if-accent); font-family: var(--if-font-heading); font-size: 40px; font-weight: 700; letter-spacing: -0.035em; line-height: 1; white-space: nowrap; }
.if-df-due-sub { color: var(--if-muted); font-size: 9px; line-height: 1.4; }
.if-df-bar { display: flex; align-items: center; justify-content: space-between; gap: 22px; margin-bottom: 11px; padding-bottom: 9px; border-bottom: 1px solid var(--if-rule); }
.if-df-title { color: var(--if-ink); font-size: 18px; }
.if-df-bar .if-df-meta { display: flex; gap: 16px; width: auto; min-width: 0; }
.if-df-bar .if-meta-row { display: flex; align-items: baseline; gap: 5px; font-size: 9px; line-height: 1.45; }
.if-df-bar .if-meta-value { min-width: 0; text-align: left; }
.if-df-parties { margin-bottom: 12px; }
.if-df-parties .if-client { max-width: 410px; }
.if-df-tail { margin-top: 14px; }
.if-df-summary { display: grid; grid-template-columns: minmax(0, 1fr) 230px; align-items: start; gap: 28px; }
.if-df-side { min-width: 0; }
.if-df-totals { width: 230px; }
.if-df-sign { margin-top: 14px; }

/* ---------- Compact ---------- */

.if-l-compact { --row-font: 9.5px; --row-lh: 13px; --row-pad: 3.5px; --row-min: 23px; padding: 32px 44px 30px; }
.if-l-compact .if-page-footer { margin-top: 5px; padding-top: 5px; font-size: 8px; }
.if-cp-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 22px; margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--if-ink); }
.if-cp-brand { display: flex; flex: 1 1 56%; align-items: flex-start; gap: 9px; min-width: 0; }
.if-cp-brand .if-logo-wrap { width: auto; margin-bottom: 0; }
.if-cp-brand .if-logo-img { max-height: calc(30px * var(--if-logo-scale, 1)); max-width: 100px; }
.if-cp-brand .if-business { flex: 1 1 auto; min-width: 0; }
.if-cp-brand .if-business-name { font-size: 13px; line-height: 1.2; }
.if-cp-brand .if-business-address { max-width: 310px; margin-top: 2px; font-size: 8.5px; line-height: 1.35; }
.if-cp-brand .if-contact { gap: 0 8px; margin-top: 2px; font-size: 8px; line-height: 1.45; }
.if-cp-brand .if-contact .if-field-shell { flex: 1 1 72px; }
.if-cp-brand .if-gst-line { gap: 1px 10px; margin-top: 2px; font-size: 8px; line-height: 1.4; }
.if-cp-heading { display: flex; flex: 0 1 218px; flex-direction: column; align-items: flex-end; gap: 4px; text-align: right; }
.if-cp-title { width: 100%; color: var(--if-accent); font-size: 21px; line-height: 1; text-align: right; }
.if-cp-heading .if-meta { width: 100%; min-width: 188px; gap: 0; }
.if-cp-heading .if-meta-row { font-size: 8.5px; line-height: 1.45; }
.if-cp-parties { margin-bottom: 8px; }
.if-cp-parties .if-client { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; column-gap: 10px; row-gap: 0; width: 100%; }
.if-cp-parties .if-client > * { grid-column: 2; }
.if-cp-parties .if-client > .if-client-label { grid-column: 1; grid-row: 1 / span 5; margin: 1px 0 0; }
.if-cp-parties .if-client-name { font-family: var(--if-font-body); font-size: 10.5px; line-height: 1.4; }
.if-cp-parties .if-contact { display: inline-flex; flex-wrap: wrap; gap: 0 8px; margin-top: 0; font-size: 8.5px; line-height: 1.45; }
.if-cp-parties .if-contact .if-field-shell { flex: 1 1 72px; }
.if-cp-parties .if-client-address { max-width: 520px; margin-top: 0; font-size: 8.5px; line-height: 1.4; }
.if-cp-parties .if-gst-line { margin-top: 0; font-size: 8.5px; line-height: 1.45; }
.if-l-compact .if-items th { padding: 0 5px 4px; font-size: 7.5px; letter-spacing: 0.04em; }
.if-l-compact .if-items td { padding-left: 5px; padding-right: 5px; }
.if-l-compact .if-items td.if-c-description { padding-left: 1px; }
.if-l-compact .if-items th.if-c-description { padding-left: 1px; }
.if-l-compact .if-row-handle, .if-l-compact .if-row-delete { width: 21px; height: 21px; }
.if-l-compact .if-row-handle { top: 1px; }
.if-l-compact .if-row-delete { top: 24px; }
.if-cp-tail { margin-top: 7px; }
.if-cp-summary { display: grid; grid-template-columns: minmax(0, 1fr) 205px; align-items: start; gap: 24px; }
.if-cp-side { min-width: 0; }
.if-cp-side .if-notes { gap: 5px; font-size: 8.5px; line-height: 1.45; }
.if-cp-side .if-payment { margin-top: 5px; }
.if-cp-side .if-payment-body { gap: 7px; }
.if-cp-side .if-qr, .if-cp-side .if-qr-svg { width: 54px; height: 54px; }
.if-cp-side .if-qr-empty { width: 54px; min-height: 54px; font-size: 7px; }
.if-cp-side .if-payment-details { font-size: 8px; line-height: 1.4; }
.if-cp-side .if-section-title { margin-bottom: 2px; font-size: 7.5px; }
.if-cp-totals { width: 205px; font-size: 9px; line-height: 1.4; }
.if-cp-totals .if-total-row { padding: 2px 0; }
.if-cp-totals .if-total-row--grand { padding-top: 5px; }
.if-cp-totals .if-total-row--grand .if-total-value { font-size: 13px; }
.if-cp-sign { width: 170px; margin-top: 7px; font-size: 8px; }
.if-cp-sign .if-signature,
.if-cp-sign.if-signature { width: 170px; margin-top: 7px; }

/* ---------- Bold Band and Boardroom editable logo plate fix ---------- */

.if-bd-brand .if-logo-wrap { align-items: center; min-height: 0; }
.if-bd-brand .if-logo-edit .if-upload-preview { display: inline-flex; }
.if-bd-brand .if-upload-remove { color: #101828; }
.if-br-brand .if-logo-wrap { align-items: center; }
.if-br-brand .if-upload-remove { color: #101828; }

/* ---------- Motion and print ---------- */

@media (prefers-reduced-motion: reduce) {
  .if-roll { animation: none; }
  .if-row-handle, .if-row-delete, .if-row-insert { transition: none; }
}

@media print {
  .if-doc { display: block; }
  .if-page { margin: 0 !important; box-shadow: none !important; break-after: page; page-break-after: always; }
  .if-page:last-child { break-after: auto; page-break-after: auto; }
  .if-row-handle, .if-row-delete, .if-row-insert, .if-add-item, .if-upload, .if-qr-empty, .if-upload-error, .no-print { display: none !important; }
  .if-field-shell:hover, .if-field-shell:focus-within { outline: none !important; background: transparent !important; }
}
`;
