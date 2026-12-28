<!-- Maintainer note: Every AI-assisted code change must update both
     problems and updates/problems.md and problems and updates/updates.md.
     Keep entries factual, dated, and limited to verified changes. -->
<div align="center">

<img src="public/icon.svg" alt="InvoiceFlow icon" width="72" height="72" />

# InvoiceFlow

**Type on the paper, not in a form.**

InvoiceFlow is an invoice and quote studio for Indian freelancers and small shop owners. You type directly on an A4 invoice, pick one of 16 templates, download a matching PDF, or email the invoice with the PDF attached.

<br/>

![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs&logoColor=white)
![Vercel](https://img.shields.io/badge/deploy-Vercel-black?logo=vercel&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.9%2B-339933?logo=node.js&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)

[![See all updates](https://img.shields.io/badge/See%20all%20updates-changelog-6c63ff?style=for-the-badge)](problems%20and%20updates/updates.md)
[![Problems overcome](https://img.shields.io/badge/Problems%20overcome-read%20the%20log-8b5cf6?style=for-the-badge)](problems%20and%20updates/problems.md)

</div>

## Start here

| Need | Go to |
|---|---|
| See what changed | [Updates](problems%20and%20updates/updates.md) |
| Understand the fixes | [Problems overcome](problems%20and%20updates/problems.md) |
| Run it on your computer | [Run locally](#run-locally) |
| Understand the code layers | [Architecture](ARCHITECTURE.md) |
| Read the design decisions | [Design plan](DESIGN_PLAN.md) |
| Security reporting and guidance | [Security policy](SECURITY.md) |
| Set up email | [Email setup](#email-setup-resend--cloudflare-turnstile) |
| Deploy | [Deploy on Vercel](#deploy-on-vercel) |

### Latest update

The December 26, 2026 update adds an **optional custom UPI QR image**. You can now upload your own PhonePe, GPay or Paytm QR screenshot in Settings or in the editor Details tab, and it prints on the invoice in place of the generated QR. The same update adds copy summary and WhatsApp share in the editor, JSON backup export and import in Settings, GST rate chips for all items, and an amount cell on the phone documents list.

## How to use it

1. **Add your business details** in **Settings**. Enter your name, address, GSTIN, state, bank details and UPI ID. Click **Save settings**. The details fill every invoice on this device, including invoices you already made.
2. **Choose your payment QR.** Enter a UPI ID such as `yourname@okhdfcbank` and InvoiceFlow draws the QR from it, with the live amount due. Or upload your own QR image and InvoiceFlow prints that image instead. The last option in the editor **Details** tab can differ per invoice.
3. **Create a new invoice or quote.** Type directly on the paper. Pick a template on the left if you want a different look. Your data stays when you switch templates.
4. **Fill in the client and items.** Every text, number and date on the paper is an input. Totals, GST and the amount in words update as you type.
5. **Send or keep it.** Use **Download PDF**, **Email now**, print, copy a text summary, or share on WhatsApp.

### What the paper shows

| Field | Meaning |
|---|---|
| **Balance due** | Total minus the advance or amount already paid |
| **CGST + SGST** | The business state and the place of supply are the same |
| **IGST** | The business state and the place of supply are different |
| **Paid stamp** | The invoice is marked paid; payment details are hidden |
| **Payment QR** | Uploaded QR image, else a QR made from the UPI ID (INR invoices only) |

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

The same rule applies in the editor, on the printed paper and in the PDF. The email uses the same payment URI. When the amount due is zero, the UPI link leaves out the amount so the payer types it.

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

## UI preview

The app ships its own icon and social image. Open the app locally or on Vercel to see the editor, templates, documents, clients and settings screens.

| Screen | What you see |
|---|---|
| **Editor** | Templates panel, A4 paper you type on, Customize and Details tabs, toolbar for type, undo/redo, zoom, paid, copy summary, WhatsApp, print, PDF and email |
| **Documents** | Summary strip, search, status filter, and open, duplicate, download, email, mark paid, convert to invoice, reminder and delete actions |
| **Clients** | Saved clients with email, address, GSTIN and state, plus add and edit form |
| **Settings** | Business details, payment and UPI with QR preview and upload, logo, theme and defaults, email status, backup and restore |

---

## Features

- **16 invoice and quote templates** built from 11 layouts: Classic, Ledger, Whitespace, Bold Band, Sidebar, Boardroom, Studio, Receipt, Hourly, Tax Invoice (GST), Quotation, Proforma, Amount Due First, Elegant, Compact and Retail Counter. Each template is data plus a layout component, so switching templates never loses entered data.
- **Edit on the paper.** One `InvoiceDocument` component draws the editor, gallery thumbnails, print and the PDF. Every field is a borderless, auto-growing input in the same font, size and position as the printed text.
- **Line items.** Edit description, HSN, SKU, quantity, rate, discount and tax in place. Tab moves between cells, Enter adds a row at the end, a hover handle reorders rows, and totals update live.
- **Pagination.** Rows are measured from wrapped description length and pages are filled from the back, so totals and notes always fit on the last page. A row is never split.
- **Undo and redo** with `Ctrl+Z` / `Ctrl+Shift+Z` (or `Cmd`), and autosave on every change.
- **Customize.** Accent colour (12 swatches plus a custom hex), font pair (6 bundled pairs), logo size and alignment, table columns, every printed label, date format, currency, page size, footer text, notes, terms and signature upload.
- **Details tab.** Saved client picker, due-date presets, place of supply, business and client state, project name, billing period, proforma advance, history, payment and UPI fields for one invoice, and GST rate chips for all items.
- **GST.** Same state gives CGST + SGST. A different state gives IGST. GSTIN, state and place of supply are printed on the paper.
- **Payment QR.** Upload your own UPI or merchant QR image, or let InvoiceFlow draw a vector QR from your UPI ID, payee name, amount due and invoice number. An uploaded image prints instead of the generated QR. Auto QR needs INR and a valid UPI ID format.
- **Share and print.** Copy a plain-text invoice summary, open a WhatsApp share link (it uses the client phone number when it has at least 10 digits), or print from the browser.
- **Documents.** Search, status filter, summary strip for outstanding and paid this month, plus open, duplicate, download, email, mark paid, convert quote to invoice, send payment reminder and delete with undo.
- **Clients and settings.** Save clients with email, address, GSTIN and state. Save the business profile, logo, custom QR image, bank details, theme and defaults. Saving settings updates every invoice on the device.
- **Backup and restore.** Export all documents, clients and settings to a JSON file and import it on another browser or device. The import is checked with the same schemas as the app.
- **Email now.** A dialog with To, CC, "Send me a copy", editable subject and message, attachment chip and a live Desktop/Mobile preview. The server builds the email with React Email and Resend and attaches the PDF.
- **Dark theme, print styles, responsive layout** for phones, tablets and desktops, plus a designed 404 and error screen.

---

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

`npm run build` runs the production build and TypeScript checks. Unit tests use Vitest. Tests sit next to the code they cover. There are 7 test files and 38 tests: totals and GST, pagination, document actions, UPI links, share text, email builders, the rate limiter, the PDF file name and the template registry. The `test:e2e` script is in `package.json`, but no Playwright specs are checked in yet.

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

The route uses `runtime = 'nodejs'` and `maxDuration = 60`. The PDF is capped at 4 MB and the request body is validated with zod. The route limits renders to 30 per IP in 10 minutes per warm instance and returns 429 with a `Retry-After` header when the limit is hit.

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
- Rate limits by IP (8 sends per 10 minutes per warm instance) and caps sends per day. A 429 response includes a `Retry-After` header.
- Builds the HTML, plain-text body and attachments on the server from the invoice data. Client-supplied HTML is never used.
- Sends from `Business name <MAIL_FROM_ADDRESS>` with Reply-To set to the business email.
- Embeds the logo and payment QR as inline CID attachments, not data URLs. Only PNG, JPG, WebP and GIF logos are attached; SVG is skipped.
- Stops the Turnstile check after 8 seconds and treats a timeout as a failed check.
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

## Data and privacy

Read the [Security policy](SECURITY.md) for reporting and the security design.

- Invoices, clients, settings, logos, signatures and any custom QR image stay in this browser's `localStorage`. There is no account and no server database.
- Use **Settings → Export backup** to keep a copy. A backup file holds your business and client data; store it with care.
- Only the invoice you choose to render leaves the browser: as PDF input to `/api/pdf`, or to `/api/send-invoice` when you send an email. The send route checks the request with Turnstile, then sends through Resend.
- `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY` and `MAIL_FROM_ADDRESS` are server-side only. Never put a server secret in a `NEXT_PUBLIC_` variable.
- Fonts are bundled. No analytics and no third-party scripts load in the browser, except the Cloudflare Turnstile widget on the Email dialog.
- Security headers, including a Content-Security-Policy that allows Cloudflare Turnstile, are set in `next.config.ts`.

## Deploy on Vercel

1. Import the GitHub repository. Use the default Next.js settings. No `vercel.json` is needed.
2. Add the environment variables from `.env.example`.
3. Set the project Node version to 20.9 or newer (the `engines` field already asks for it).
4. Deploy. Open the live URL on a phone and a desktop, hard refresh a deep link such as `/documents`, and test one PDF download.
5. To turn on **Email now**, add the Resend and Turnstile keys and redeploy. The Email dialog also needs the site's domain added to the Turnstile widget.

## Known limitations

- **One device only.** Data lives in `localStorage` of one browser. It does not sync between devices or browsers. Export a JSON backup to move it.
- **No accounts or access control.** Anyone who can open the deployed app in a browser uses their own local data. Do not use one browser profile for several people's private invoices.
- **Storage quota.** Logos, signatures and custom QR images are saved as data URLs (each up to 1.2 MB) inside local storage. Very large or many images can fill the browser quota.
- **Email needs live keys.** The unit tests cover the email builders and plain-text output. Live delivery through Resend and Turnstile was not tested in this repository; verify one send after you add real keys.
- **Resend sandbox.** Unverified Resend accounts can send only to their own signup address.
- **PDF memory.** Headless Chromium needs enough memory and time on the Vercel plan. A low limit returns an error; editing and printing still work.
- **Rate limits are per instance.** The in-memory limiter in `/api/pdf` and `/api/send-invoice` is best effort across serverless instances.
- **UPI QR rules.** The generated QR needs an INR invoice and a UPI ID in `name@bank` format. An uploaded custom QR image prints for any currency.
- **No Playwright tests.** The `test:e2e` script exists, but there are no spec files yet.

---

## Project layout

```
src/
  app/                         Next.js App Router pages, routes and API routes
    api/config/                Tells the client whether email keys are set
    api/pdf/                   Renders a PDF from an invoice
    api/send-invoice/          Validates, renders and sends mail with Resend
    editor/[id]/               Editor for one document, plus /editor/new
  components/                  App shell and shared dialog
  features/
    app/                       App state, storage calls, toasts, theme, backup import
    editor/                    Editor workspace, template panel, inspector, undo/redo
    templates/                 InvoiceDocument, 16 presets, 11 layouts, editable parts
    pdf/                       PDF HTML, Chromium pool, render and browser download
    email/                     Email builders, React Email component, dialog, Turnstile
    documents/                 Documents list, summary and actions
    clients/                   Client list and form
    settings/                  Business, payment and UPI, branding, theme, backup
  lib/                         Pure logic: totals, money, pagination, document actions,
                               dates, numbering, QR, UPI, share text, storage, seed
  types/                       Shared TypeScript types and zod schemas
public/                        Icons, manifest, social image and bundled fonts
scripts/                       Font fetch and brand asset builders
problems and updates/          Problems and updates logs (see maintainer note)
```

## Documentation

| Document | What it covers |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Folder map, data flow and where to add a feature |
| [DESIGN_PLAN.md](DESIGN_PLAN.md) | Design principles, colour tokens, type, layout and rules |
| [SECURITY.md](SECURITY.md) | Reporting, scope, security design and limits |
| [Updates](problems%20and%20updates/updates.md) | Dated list of features and fixes |
| [Problems overcome](problems%20and%20updates/problems.md) | Dated list of problems and how they were fixed |
| [.env.example](.env.example) | Environment variable names and notes |

---

<div align="center">

### Project history

[Read the problems and stability log →](problems%20and%20updates/problems.md) · [View all updates →](problems%20and%20updates/updates.md)

</div>
