<!-- Maintainer note: Every AI-assisted code change must update both
     problems and updates/problems.md and problems and updates/updates.md.
     Keep entries factual, dated, and limited to verified changes. -->
<div align="center">

<img src="public/icon.svg" alt="Deskmark icon" width="72" height="72" />

# Deskmark

**Type on the paper, not in a form.**

Deskmark is an invoice and quote studio for Indian freelancers and small shop owners. Type directly on an A4 sheet, pick one of 16 templates, download a matching PDF, or email the invoice with the PDF attached.

<br/>

![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs&logoColor=white)
![Vercel](https://img.shields.io/badge/deploy-Vercel-black?logo=vercel&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.9%2B-339933?logo=node.js&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)

[![See all updates](https://img.shields.io/badge/See%20all%20updates-changelog-6c63ff?style=for-the-badge)](problems%20and%20updates/updates.md)
[![Problems overcome](https://img.shields.io/badge/Problems%20overcome-read%20the%20log-8b5cf6?style=for-the-badge)](problems%20and%20updates/problems.md)

</div>

> **Note:** Deskmark was previously named **InvoiceFlow**. All documentation now uses **Deskmark**. Existing browser `localStorage` keys keep the `invoiceflow:v1:` prefix so saved data from earlier versions continues to load without migration.

## Start here

| Need | Go to |
|---|---|
| See what changed | [Updates](problems%20and%20updates/updates.md) |
| Understand the fixes | [Problems overcome](problems%20and%20updates/problems.md) |
| Run it on your computer | [Run locally](#run-locally) |
| Understand the code layers | [Architecture](ARCHITECTURE.md) |
| Read the design decisions | [Design plan](DESIGN_PLAN.md) |
| Security policy & reporting | [Security policy](SECURITY.md) |
| Contributing guide | [Contributing](CONTRIBUTING.md) |
| Set up email delivery | [Email setup](#email-setup-resend--cloudflare-turnstile) |
| API reference | [API reference](#api-reference) |
| Deploy to Vercel | [Deploy on Vercel](#deploy-on-vercel) |

### Latest update

The **January 2, 2027** documentation update aligns all project docs (`README.md`, `ARCHITECTURE.md`, `DESIGN_PLAN.md`, `SECURITY.md`, `.env.example`, and the problem/update logs) with the **Deskmark** name, refreshes the security policy with exact rate limits and CSP details, and documents the CI workflow added on January 1, 2027.

Previous highlights include **optional custom UPI QR image uploads**, copy summary and WhatsApp share in the editor, JSON backup export/import in Settings, GST rate chips for all items, and an amount cell on the phone documents list.

## Quick start (how to use Deskmark)

1. **Add your business details** in **Settings**. Enter your name, address, GSTIN, state, bank details, and UPI ID. Click **Save settings**. Changes sync to every invoice on this device, including invoices you already created.
2. **Choose your payment QR.** Enter a UPI ID such as `yourname@okhdfcbank` and Deskmark generates a live vector QR with the amount due. Or upload your own PhonePe, GPay, or Paytm QR screenshot and Deskmark prints that image instead. You can override payment details per invoice in the editor **Details** tab.
3. **Create a new invoice or quote.** Type directly on the paper. Pick any of the 16 templates on the left to change the look without losing entered data.
4. **Fill in the client and items.** Every text, number, and date on the paper is an inline input. Totals, GST split, and amount in words recalculate as you type.
5. **Send or keep it.** Use **Download PDF**, **Email now**, print, copy a text summary, or share on WhatsApp.

### What the paper shows

| Field | Meaning |
|---|---|
| **Balance due** | Total minus the advance or amount already paid |
| **CGST + SGST** | Business state and place of supply are the same (intra-state) |
| **IGST** | Business state and place of supply are different (inter-state) |
| **Paid stamp** | Invoice is marked paid; payment details are hidden |
| **Payment QR** | Uploaded custom QR image, otherwise a generated UPI QR (INR invoices only) |

## How it works

### 1. System architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (Next.js client)"]
        UI["Editor, Documents, Clients, Settings"]
        STATE["AppProvider<br/>state, autosave, undo/redo"]
        STORE[("localStorage<br/>documents · clients · settings")]
        PAPER["InvoiceDocument<br/>one renderer"]
        UI --> STATE
        STATE <--> STORE
        UI --> PAPER
    end

    subgraph Server["Vercel serverless (Node.js)"]
        CONFIG["/api/config"]
        PDF["/api/pdf"]
        SEND["/api/send-invoice"]
        CHROME["Headless Chromium<br/>@sparticuz/chromium"]
        PDF --> CHROME
        SEND --> CHROME
    end

    subgraph External["Third-party services (optional)"]
        RESEND["Resend"]
        TURNSTILE["Cloudflare Turnstile"]
    end

    STATE -->|"email keys set?"| CONFIG
    UI -->|"Download PDF"| PDF
    UI -->|"Email now"| SEND
    SEND --> TURNSTILE
    SEND --> RESEND
```

### 2. From paper to PDF or email

```mermaid
flowchart TD
    A(["Open or create an invoice"]) --> B["Type on the paper<br/>every field is an input"]
    B --> C["Totals and GST recalculate"]
    C --> D["Autosave to this device<br/>undo snapshot in memory"]
    D --> E{"What next?"}
    E --> F["Download PDF"]
    E --> G["Email now"]
    E --> H["Copy summary or share on WhatsApp"]
    E --> I["Print"]
    F --> J["/api/pdf builds HTML<br/>fonts inlined"]
    G --> K["/api/send-invoice validates input<br/>Turnstile check and rate limit"]
    J --> L["Chromium renders the pages"]
    K --> L
    L --> M["PDF bytes back to the browser"]
    K --> N["React Email HTML and plain text<br/>logo and QR as inline images"]
    N --> O["Resend sends the mail<br/>PDF attached"]
```

### 3. Which payment QR prints

```mermaid
flowchart TD
    A["Payment block on the invoice"] --> B{"Uploaded custom QR image?"}
    B -- Yes --> C["Print the uploaded image"]
    B -- No --> D{"UPI ID set?"}
    D -- No --> E["Show: Add a UPI ID to create the QR code"]
    D -- Yes --> F{"Invoice currency is INR?"}
    F -- No --> G["Show: UPI QR works for INR invoices"]
    F -- Yes --> H{"UPI ID looks valid?"}
    H -- No --> I["Show a UPI ID format hint"]
    H -- Yes --> J["Draw the QR from UPI ID, payee name,<br/>amount due and invoice number"]
```

The same rule applies in the editor, on the printed paper, and in the PDF. The email uses the same payment URI. When the amount due is zero, the UPI link omits the amount so the payer enters it.

### 4. Screen map

```mermaid
flowchart LR
    Editor["/ editor"] --> Documents["/documents"]
    Editor --> Clients["/clients"]
    Editor --> Settings["/settings"]
    Editor --> One["/editor/[id]"]
    One --> Templates["Templates panel<br/>16 presets"]
    One --> Customize["Customize tab<br/>colour, fonts, labels, columns"]
    One --> Details["Details tab<br/>client, dates, GST, payment, UPI"]
    One --> Email["Email dialog<br/>live preview and Turnstile"]
    One --> Share["Copy summary, WhatsApp,<br/>print, PDF, email"]
    Settings --> Backup["Export or import a JSON backup"]
```

## Screens overview

Deskmark ships its own icon and social preview image. Open the app locally or on Vercel to explore the editor, templates, documents, clients, and settings screens.

| Screen | What you see |
|---|---|
| **Editor** | Templates panel, A4 paper you type on, Customize and Details tabs, toolbar for document type, undo/redo, zoom, paid status, copy summary, WhatsApp, print, PDF, and email |
| **Documents** | Summary strip, search, status filter, and open, duplicate, download, email, mark paid, convert to invoice, reminder, and delete actions |
| **Clients** | Saved clients with email, address, GSTIN, and state, plus add/edit form |
| **Settings** | Business details, payment and UPI with QR preview and upload, logo, theme and defaults, email status, and JSON backup/restore |

---

## Features

- **16 invoice and quote templates** built from 11 layouts. Each template is data plus a layout component, so switching templates never loses entered data.

<details>
<summary><strong>View all 16 templates</strong></summary>

| Template | Category | Layout |
| --- | --- | --- |
| Classic | Invoice | `classic` |
| Ledger | Invoice | `grid` |
| Bold Band | Invoice | `band` |
| Sidebar | Invoice | `sidebar` |
| Boardroom | Invoice | `boardroom` |
| Compact | Invoice | `compact` |
| Retail Counter | Invoice | `grid` |
| Tax Invoice (GST) | GST | `grid` |
| Proforma | GST | `boardroom` |
| Quotation | Quote | `classic` |
| Studio | Service | `studio` |
| Hourly | Service | `hourly` |
| Amount Due First | Service | `due-first` |
| Whitespace | Minimal | `minimal` |
| Elegant | Minimal | `minimal` |
| Receipt | Minimal | `thermal` |

</details>
- **Edit on the paper.** One `InvoiceDocument` component renders the editor, gallery thumbnails, print view, and PDF. Every field is a borderless, auto-growing input in the same font, size, and position as the printed text.
- **Line items.** Edit description, HSN, SKU, quantity, rate, discount, and tax in place. `Tab` moves between cells, `Enter` adds a row at the end, a hover handle reorders rows, and totals update live.
- **Pagination.** Rows are measured from wrapped description length and pages are filled from the back, so totals and notes always fit on the last page. A row is never split across pages.
- **Undo and redo** with `Ctrl+Z` / `Ctrl+Shift+Z` (or `Cmd` on macOS), and autosave on every change.
- **Customize.** Accent colour (12 swatches plus a custom hex), font pair (6 bundled pairs), logo size and alignment, table columns, printed labels, date format, currency, page size, footer text, notes, terms, and signature upload.
- **Details tab.** Saved client picker, due-date presets, place of supply, business and client state, project name, billing period, proforma advance, history, per-invoice payment and UPI fields, and GST rate chips for all items.
- **GST.** Same state gives CGST + SGST; different states give IGST. GSTIN, state, and place of supply print on the paper.
- **Payment QR.** Upload your own UPI or merchant QR image, or let Deskmark draw a vector QR from your UPI ID, payee name, amount due, and invoice number. Uploaded images print instead of the generated QR; auto QR requires INR and a valid UPI ID format.
- **Share and print.** Copy a plain-text invoice summary, open a WhatsApp share link (uses the client phone number when it has at least 10 digits), or print from the browser.
- **Documents.** Search, status filter, summary strip for outstanding and paid this month, plus open, duplicate, download, email, mark paid, convert quote to invoice, send payment reminder, and delete with undo.
- **Clients and settings.** Save clients with email, address, GSTIN, and state. Manage the business profile, logo, custom QR image, bank details, theme, and defaults. Saving settings updates existing invoices on the device whose business profile changed.
- **Backup and restore.** Export all documents, clients, and settings to a JSON file and import it on another browser or device. Imports are validated with the same zod schemas used by the app.
- **Email now.** Dialog with To, CC, "Send me a copy", editable subject and message, attachment chip, and a live Desktop/Mobile preview. The server builds the email with React Email and sends it via Resend with the PDF attached.
- **Dark theme, print styles, responsive layout** for phones, tablets, and desktops, plus designed 404 and error screens.

---

## Run locally

Requires **Node.js 20.9 or newer** (pinned in `package.json`).

```bash
bun install
bun run dev
```

Or with npm:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Sample documents and clients are seeded on first run. After that, an empty documents list stays empty so the empty state is displayed.

## Scripts, build, and CI

| Script | Command | Purpose |
|---|---|---|
| `dev` | `npm run dev` | Start the Next.js development server |
| `build` | `npm run build` | Run the production build and TypeScript check |
| `start` | `npm run start` | Serve the production build |
| `typecheck` | `npm run typecheck` | Run `tsc --noEmit` |
| `lint` | `npm run lint` | Run ESLint 9 (`next/core-web-vitals` + `next/typescript`) |
| `test` | `npm test` | Run Vitest unit tests once |
| `test:watch` | `npm run test:watch` | Run Vitest in watch mode |
| `check` | `npm run check` | Run `typecheck`, `lint`, and `test` |
| `test:e2e` | `npm run test:e2e` | Playwright command (no specs checked in yet) |
| `fonts` | `npm run fonts` | Fetch bundled fonts into `public/fonts` |
| `og` | `npm run og` | Generate brand icons and social image (`scripts/make-brand-assets.mjs`) |

Unit tests use **Vitest** and sit next to the code they cover. There are **7 test files and 38 tests**: totals and GST, pagination, document actions, UPI links, share text, email builders, and the template registry (plus rate-limiter and PDF file-name checks).

GitHub Actions CI (`.github/workflows/ci.yml`) runs `typecheck`, `lint`, `test`, and `build` with Bun and Node.js 20 on pushes and pull requests to `main`.

## Where data is stored

Invoices, clients, settings, and the active document live in `localStorage` on the device. All reads and writes go through `src/lib/storage.ts`, so moving to a database later changes one module. Nothing is sent to a server except the invoice you choose to render as a PDF or email.

Storage keys (kept with the `invoiceflow:v1:` prefix for backwards compatibility with earlier saved data):

- `invoiceflow:v1:documents`
- `invoiceflow:v1:clients`
- `invoiceflow:v1:settings`
- `invoiceflow:v1:active-doc`
- `invoiceflow:v1:theme`
- `invoiceflow:v1:initialized`

## Environment variables

Copy `.env.example` to `.env.local` for local development, and add the same keys in Vercel. Only variables starting with `NEXT_PUBLIC_` are visible in the browser.

| Name | Scope | Use |
| --- | --- | --- |
| `RESEND_API_KEY` | Server-only | Resend API key used by `/api/send-invoice` |
| `MAIL_FROM_ADDRESS` | Server-only | Fixed sender address on a verified Resend domain; the business name is used as the display name |
| `TURNSTILE_SECRET_KEY` | Server-only | Cloudflare Turnstile secret for verifying the send action |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Cloudflare Turnstile site key rendered in the Email dialog |
| `NEXT_PUBLIC_SITE_URL` | Public | Public site URL (for example `https://deskmark.example.com`) used in metadata, `robots.txt`, and `sitemap.xml` |
| `CHROME_EXECUTABLE_PATH` | Local dev only | Optional path to a local Chrome or Chromium binary for PDF rendering |

When the email keys are missing, **Email now** is hidden and Settings shows setup guidance. Editing, saving, and PDF download still work.

## PDF rendering

`/api/pdf` and `/api/send-invoice` render the same `InvoiceDocument` and stylesheet as the screen inside headless Chromium (`puppeteer-core` with `@sparticuz/chromium` on Vercel). Fonts are bundled in `public/fonts` and inlined into the PDF HTML, so Chromium never fetches fonts over the network. `next.config.ts` includes the Chromium binary directory and font files in the serverless output trace for both routes.

Both routes use `runtime = 'nodejs'` and `maxDuration = 60`:

- Request body is validated with zod.
- PDF output is capped at **4 MB**.
- `/api/pdf` limits renders to **30 per IP per 10 minutes** (daily cap **2,000**) per warm instance and returns `429` with a `Retry-After` header.

On a local machine, set `CHROME_EXECUTABLE_PATH` if Chrome is not in a standard location. On Vercel, `@sparticuz/chromium` provides the binary.

**Trade-off:** headless Chromium produces PDFs that match the screen exactly with real vector text, using the same DOM and CSS. It adds about 50 MB to the serverless function and requires sufficient memory. If a Vercel plan hits a memory or timeout limit, the route returns a clear error while editing, saving, and browser printing remain available.

## Email setup (Resend + Cloudflare Turnstile)

1. Create a free Resend account and add your sending domain under **Domains**.
2. Add the DNS records Resend shows and verify **SPF and DKIM** so mail does not land in spam.
3. Create an API key and set `RESEND_API_KEY`. Set `MAIL_FROM_ADDRESS` to an address on that verified domain (for example `invoices@yourdomain.com`). The sender is always fixed by the server.
4. **Unverified Resend accounts can only send to their own signup address.** Verify a domain before sending to clients.
5. Create a free Cloudflare Turnstile widget for your domain and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
6. Set `NEXT_PUBLIC_SITE_URL` to your deployed URL and redeploy.

Server rules in `/api/send-invoice`:

- Validates the entire request with zod: one `To` address and at most one `CC`.
- Verifies the Turnstile token (aborts after **8 seconds** and treats timeouts as failures).
- Rate limits by IP (**8 sends per 10 minutes** per warm instance, with `Retry-After` on `429`) and applies a daily cap (**200 sends** per warm instance).
- Builds HTML, plain-text body, and attachments on the server from validated invoice data. Client-supplied HTML is never used.
- Sends from `Business name <MAIL_FROM_ADDRESS>` with `Reply-To` set to the business email.
- Embeds the logo and payment QR as inline CID attachments. Only PNG, JPG, WebP, and GIF logos are attached; SVG is skipped.
- Caps the PDF attachment at **4 MB**.
- Does not log email addresses, message text, or invoice content.
- In-memory rate limits are best effort across serverless instances; use a shared store for strict global caps.

## API reference

All API routes return JSON with `Cache-Control: no-store` (except successful PDF responses, which return `application/pdf`).

| Route | Method | Purpose | Validation & Limits | Responses |
| --- | --- | --- | --- | --- |
| `/api/config` | `GET` | Reports `{ emailConfigured: boolean }` | None | `200` |
| `/api/pdf` | `POST` | Renders `{ invoice }` to PDF bytes | `.strict()` zod schema, **30 req / 10 min / IP**, **2,000 / day**, **4 MB** PDF cap | `200` PDF, `400`, `413`, `429` (`Retry-After`), `500` |
| `/api/send-invoice` | `POST` | Sends invoice email with inline images & PDF attachment | `.strict()` zod schema, Turnstile (8 s timeout), **8 req / 10 min / IP**, **200 / day**, **4 MB** PDF cap | `200`, `400`, `403`, `413`, `429` (`Retry-After` on window), `500`, `503` (`not_configured`) |

## Troubleshooting & FAQ

- **PDF download fails locally:** Set `CHROME_EXECUTABLE_PATH` in `.env.local` to your local Chrome or Chromium binary and restart the dev server.
- **Email now button is hidden:** One or more of `RESEND_API_KEY`, `MAIL_FROM_ADDRESS`, `TURNSTILE_SECRET_KEY`, or `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is missing. Check `.env.local` or Vercel environment variables.
- **Turnstile fails on deployed site:** Add your exact production domain (including preview domains if needed) to the Cloudflare Turnstile widget allowlist.
- **Email only reaches your own address:** Unverified Resend accounts are in sandbox mode. Verify your sending domain with SPF and DKIM in Resend.
- **QR code shows a format or currency hint:** Generated UPI QRs require currency `INR` and a valid `name@bank` UPI ID. Upload a custom QR image in Settings or the editor Details tab to print a QR for any currency.
- **Browser save error toast:** `localStorage` may be full (large logos, signatures, or QR images count toward the browser quota). Export a backup, shrink images under 1.2 MB, or clear unused documents.

## Money and rounding rules

- Every amount is stored as an integer number of **paise**. Conversion happens only at display or API edges.
- Quantity supports up to three decimals. Discount and tax rates are percentages with up to two decimals.
- Rounding is **half up at line level, then sum**:
  - `gross = round(qty × rate)`
  - `discount = round(gross × discount%)`
  - `taxable = gross − discount`
  - Intra-state: `CGST = SGST = round(taxable × rate / 200)`
  - Inter-state: `IGST = round(taxable × rate / 100)`
  - `line total = taxable + tax`
- Same business state and place of supply produces CGST + SGST. Different states produce IGST. Missing state data defaults to CGST + SGST.

## Data and privacy

Read the [Security policy](SECURITY.md) for reporting, headers, rate limits, and the full security model.

- Invoices, clients, settings, logos, signatures, and custom QR images stay in your browser's `localStorage`. There is no account system and no server database.
- Use **Settings → Export backup** to keep a copy. Backup files contain business and client data; store them securely.
- Only the invoice you render leaves the browser: to `/api/pdf` for PDF generation, or to `/api/send-invoice` when emailing.
- `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, and `MAIL_FROM_ADDRESS` are server-side only. Never expose secrets in `NEXT_PUBLIC_` variables.
- Fonts are bundled locally. No analytics load in the browser; the only third-party script is Cloudflare Turnstile on the Email dialog.
- Security headers, including a Content-Security-Policy allowing Cloudflare Turnstile, are configured in `next.config.ts`.

## Deploy on Vercel

1. Import the GitHub repository (`chandanabm7/Deskmark`) using the default Next.js settings. No `vercel.json` is needed.
2. Add the environment variables from `.env.example`.
3. Ensure the project uses Node.js 20.9 or newer (`package.json` specifies it in `engines`).
4. Deploy. Test the live URL on both phone and desktop, hard-refresh a deep link such as `/documents`, and test one PDF download.
5. To enable **Email now**, add the Resend and Turnstile keys, add your deployed domain to the Turnstile widget, and redeploy.

## Known limitations

- **One device only.** Data lives in `localStorage` for one browser profile. Export a JSON backup to move data across devices.
- **No accounts or access control.** Anyone with access to a browser profile can read its data. Do not share one browser profile for multiple people's private invoices.
- **Storage quota.** Logos, signatures, and custom QR images are stored as data URLs (each up to 1.2 MB) in `localStorage`. Many large images can fill the browser quota.
- **Email requires live keys.** Unit tests cover email builders and plain-text output; live Resend + Turnstile delivery should be verified after adding production keys.
- **Resend sandbox.** Unverified Resend accounts can send only to their own signup address.
- **PDF memory.** Headless Chromium needs sufficient memory and timeout headroom on Vercel. Low limits return an error while editing and printing still work.
- **Rate limits are per instance.** In-memory rate limits in `/api/pdf` and `/api/send-invoice` are best effort across serverless instances.
- **UPI QR rules.** Generated QR codes require INR and a valid `name@bank` UPI ID. Uploaded custom QR images print for any currency.
- **No Playwright specs.** The `test:e2e` script exists in `package.json`, but no E2E spec files are checked in yet.

---

## Project layout

```
src/
  app/                         Next.js App Router pages, routes, and API routes
    api/config/                Reports whether email keys are configured
    api/pdf/                   Renders a PDF from an invoice
    api/send-invoice/          Validates, renders, and sends mail with Resend
    editor/[id]/               Editor for one document, plus /editor/new
  components/                  App shell and shared dialog
  features/
    app/                       App state, storage calls, toasts, theme, backup import
    editor/                    Editor workspace, template panel, inspector, undo/redo
    templates/                 InvoiceDocument, 16 presets, 11 layouts, editable parts
    pdf/                       PDF HTML, Chromium pool, render, and browser download
    email/                     Email builders, React Email component, dialog, Turnstile
    documents/                 Documents list, summary, and actions
    clients/                   Client list and form
    settings/                  Business, payment and UPI, branding, theme, and backup
  lib/                         Pure logic: totals, money, pagination, document actions,
                               dates, numbering, QR, UPI, share text, storage, seed,
                               HTTP helpers, rate limiter, and PDF file name
  types/                       Shared TypeScript types and zod schemas
public/                        Icons, manifest, social image, and bundled fonts
scripts/                       Font fetch and brand asset builders
problems and updates/          Problems and updates logs (see maintainer note)
```

## Documentation

| Document | What it covers |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Folder map, data flow, and where to add a feature |
| [DESIGN_PLAN.md](DESIGN_PLAN.md) | Design principles, colour tokens, typography, layout, and rules |
| [SECURITY.md](SECURITY.md) | Reporting, threat model, controls, headers, rate limits, and checklists |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Setup, layer rules, checks, and pull request checklist |
| [Updates](problems%20and%20updates/updates.md) | Dated list of features and improvements |
| [Problems overcome](problems%20and%20updates/problems.md) | Dated list of problems and how they were fixed |
| [.env.example](.env.example) | Environment variable names and notes |

---

<div align="center">

### Project history

[Read the problems and stability log →](problems%20and%20updates/problems.md) · [View all updates →](problems%20and%20updates/updates.md)

</div>
