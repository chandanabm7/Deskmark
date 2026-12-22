# InvoiceFlow

InvoiceFlow is an invoice and quote studio for Indian freelancers and small shop owners. The paper is the editor: you type directly on an A4 invoice, pick one of 16 templates, download a matching PDF, or email the invoice with the PDF attached.

## What it does

- **16 invoice and quote templates** built from 11 layouts: Classic, Ledger, Whitespace, Bold Band, Sidebar, Boardroom, Studio, Receipt, Hourly, Tax Invoice (GST), Quotation, Proforma, Amount Due First, Elegant, Compact and Retail Counter. Each template is data plus a layout component, so switching templates never loses entered data.
- **Edit on the paper.** One `InvoiceDocument` component draws the editor, gallery thumbnails, print and the PDF. Every field is a borderless, auto-growing input in the same font, size and position as the printed text.
- **Line items.** Edit description, HSN, SKU, quantity, rate, discount and tax in place. Tab moves between cells, Enter adds a row at the end, a hover handle reorders rows, and totals update live.
- **Pagination.** Rows are measured from wrapped description length and pages are filled from the back, so totals and notes always fit on the last page. A row is never split.
- **Undo and redo** with `Ctrl+Z` / `Ctrl+Shift+Z` (or `Cmd`), and autosave on every change.
- **Customize.** Accent colour (12 swatches plus a custom hex), font pair (6 bundled pairs), logo size and alignment, table columns, every printed label, date format, currency, page size, footer text, notes, terms and signature upload.
- **Details tab.** Saved client picker, due-date presets, place of supply, business and client state, project name, billing period, proforma advance and history.
- **GST.** Same state gives CGST + SGST. A different state gives IGST. GSTIN, state and place of supply are printed on the paper.
- **UPI QR.** Built from the business UPI ID, payee name, amount and invoice number. The UPI ID prints next to the QR.
- **Documents.** Search, status filter, summary strip for outstanding and paid this month, plus open, duplicate, download, email, mark paid, convert quote to invoice, send payment reminder and delete with undo.
- **Clients and settings.** Save clients with email, address, GSTIN and state. Save the business profile, logo, bank details, theme and defaults.
- **Email now.** A dialog with To, CC, "Send me a copy", editable subject and message, attachment chip and a live Desktop/Mobile preview. The server builds the email with React Email and Resend and attaches the PDF.
- **Dark theme, print styles, responsive layout** for phones, tablets and desktops, plus a designed 404 and error screen.

## Run locally

Requires Node.js 20.9 or newer (pinned in `package.json`).

```bash
bun install
bun run dev
```

Or with npm:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Sample documents and clients are written on first run. After that, an empty documents list stays empty so the empty state shows.

## Build and test

```bash
npm run build
npm test
```

`npm run build` runs the production build and TypeScript checks. Unit tests use Vitest. Tests sit next to the code they cover.

## Where data is stored

Invoices, clients, settings and the active document live in `localStorage` on the device. All reads and writes go through `src/lib/storage.ts`, so moving to a database later changes one file. Nothing is sent to a server except the invoice you choose to render as a PDF or email.

Storage keys:

- `invoiceflow:v1:documents`
- `invoiceflow:v1:clients`
- `invoiceflow:v1:settings`
- `invoiceflow:v1:active-doc`
- `invoiceflow:v1:theme`
- `invoiceflow:v1:initialized`

## Environment variables

Copy `.env.example` to `.env.local` for local development, and add the same keys in Vercel. Only variables starting with `NEXT_PUBLIC_` are visible in the browser.

| Name | Use |
| --- | --- |
| `RESEND_API_KEY` | Resend API key used by `/api/send-invoice`. Keep this server-only. |
| `MAIL_FROM_ADDRESS` | Fixed sender address on a verified Resend domain. The business name is used as the display name. |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret for the send action. Server-only. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key shown in the Email dialog. |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, for example `https://your-domain.vercel.app`, used in metadata and robots/sitemap. No hard-coded domain is needed. |
| `CHROME_EXECUTABLE_PATH` | Optional, local development only. Path to a local Chrome or Chromium binary for PDF rendering. |

When the email keys are missing, **Email now** is hidden and Settings shows "Set up email in the README". Editing, saving, and PDF download still work.

## PDF rendering

`/api/pdf` and `/api/send-invoice` render the same `InvoiceDocument` and stylesheet as the screen in headless Chromium (`puppeteer-core` with `@sparticuz/chromium` on Vercel). Fonts are bundled in `public/fonts` and inlined into the PDF HTML, so Chromium never fetches a font over the network. `next.config.ts` includes the Chromium binary directory and font files in the serverless output trace for both routes.

The route uses `runtime = 'nodejs'` and `maxDuration = 60`. The PDF is capped at 4 MB and the request body is validated with zod.

On a local machine, set `CHROME_EXECUTABLE_PATH` if Chrome is not in a standard location. On Vercel, `@sparticuz/chromium` provides the binary.

**Trade-off:** headless Chromium makes the PDF match the screen exactly, because it uses the same DOM and CSS, with real vector text. It also adds about 50 MB to the serverless function and needs enough memory. If a Vercel plan cannot run it reliably (for example a low memory limit or short timeout), the route returns a clear error and the editor still edits, saves and prints. The fallback is `@react-pdf/renderer` with every template built from shared token objects; the cost is a second renderer that can drift from the on-screen paper and needs its own visual parity tests.

## Email setup (Resend + Cloudflare Turnstile)

1. Create a free Resend account and add your sending domain under **Domains**.
2. Add the DNS records Resend shows. Verify the domain with **SPF and DKIM** so mail does not land in spam. Wait for Resend to show the domain as verified.
3. Create an API key and set `RESEND_API_KEY`. Set `MAIL_FROM_ADDRESS` to an address on that verified domain, for example `invoices@yourdomain.com`. The sender is always fixed by the server; the browser cannot choose it.
4. **Unverified Resend accounts can only send to their own signup address.** Verify a domain before sending to clients.
5. Create a free Cloudflare Turnstile widget for your domain. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
6. Set `NEXT_PUBLIC_SITE_URL` to your deployed URL and redeploy.

Server rules in `/api/send-invoice`:

- Validates the whole request with zod. One To address and at most one CC.
- Verifies the Turnstile token.
- Rate limits by IP (8 sends per 10 minutes per warm instance) and caps sends per day.
- Builds the HTML, plain-text body and attachments on the server from the invoice data. Client-supplied HTML is never used.
- Sends from `Business name <MAIL_FROM_ADDRESS>` with Reply-To set to the business email.
- Embeds the logo and UPI QR as inline CID attachments, not data URLs.
- Caps the PDF at 4 MB.
- Does not log email addresses, message text or invoice content.
- In-memory limits are best effort because serverless instances do not share memory. Use a shared store if you need a strict global cap.

## Money and rounding rules

- Every amount is stored as an integer number of **paise**. Conversion happens only at display or API edges.
- Quantity is stored with up to three decimals. Discount and tax rates are percentages with up to two decimals.
- Rounding is **half up at line level, then sum**:
  - gross = round(qty x rate)
  - discount = round(gross x discount%)
  - taxable = gross - discount
  - intra-state: CGST = SGST = round(taxable x rate / 200)
  - inter-state: IGST = round(taxable x rate / 100)
  - line total = taxable + tax
- Same business state and place of supply gives CGST + SGST. Different states give IGST. Missing state data defaults to CGST + SGST.

## Deploy on Vercel

1. Import the GitHub repository. Use the default Next.js settings. No `vercel.json` is needed.
2. Add the environment variables from `.env.example`.
3. Set the project Node version to 20.9 or newer (the `engines` field already asks for it).
4. Deploy. Open the live URL on a phone and a desktop, hard refresh a deep link such as `/documents`, and run Lighthouse.

Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and a Content-Security-Policy that allows Cloudflare Turnstile) are set in `next.config.ts`.
