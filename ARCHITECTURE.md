# Architecture

Deskmark keeps calculation, storage and UI in separate layers so each part can change or be tested without touching the rest.

> **Rename note:** Deskmark was previously named InvoiceFlow. Existing `localStorage` keys keep the `invoiceflow:v1:` prefix in `src/lib/storage.ts` so saved user data stays compatible.

## Layer boundaries

```mermaid
flowchart TD
    TYPES["src/types/<br/>TypeScript types + strict zod schemas"]
    LIB["src/lib/<br/>Pure logic, calculations, storage adapter, rate limiter"]
    FEAT["src/features/<br/>Domain UI, PDF builder, email builder, templates"]
    COMP["src/components/<br/>Shared AppShell and Modal"]
    APP["src/app/<br/>Next.js pages and API routes"]

    TYPES --> LIB
    TYPES --> FEAT
    LIB --> FEAT
    FEAT --> COMP
    COMP --> APP
    FEAT --> APP
    LIB --> APP
```

Rules:

- `src/lib/` stays free of React and DOM imports (except `storage.ts` and `imageFile.ts` which isolate browser APIs).
- Only `src/lib/storage.ts` touches `localStorage`.
- `src/types/schemas.ts` is the single validation source of truth for API routes and backup imports.

## Folder map

```
src/
  app/                         Next.js App Router
    layout.tsx                 Metadata, icons, manifest, bundled fonts, providers
    page.tsx                   Editor for the active document
    editor/[id]/page.tsx       Editor for one document, plus /editor/new
    documents/page.tsx         Documents list
    clients/page.tsx           Clients list and form
    settings/page.tsx          Business profile, payment, defaults and backup
    not-found.tsx              404 page
    error.tsx                  Error boundary screen
    robots.ts, sitemap.ts      Metadata routes (read NEXT_PUBLIC_SITE_URL)
    globals.css                App styles and tokens
    api/
      config/route.ts          Tells the client whether email keys are set
      pdf/route.ts             Renders a PDF from an invoice
      send-invoice/route.ts    Validates, renders the email and PDF, sends with Resend
  components/
    app/AppShell.tsx           Top navigation and page shell
    ui/Modal.tsx               Dialog on desktop, bottom sheet on phones
  features/
    app/
      AppProvider.tsx          Client state, storage calls, toasts, theme, backup import
      ToastViewport.tsx        Toast list
    editor/
      EditorScreen.tsx         Editor workspace, canvas zoom, drawers, undo/redo, share
      TemplatePanel.tsx        Template gallery with live thumbnails
      InspectorPanel.tsx       Customize and Details tabs, UPI QR preview and upload
      useDocumentHistory.ts    Local undo/redo with coalesced typing
    templates/
      InvoiceDocument.tsx      The one renderer for editor, thumbnails, print and PDF
      registry.ts              16 template presets
      fontPairs.ts             Six bundled font pairs
      documentStyles.ts        All paper CSS as one string
      fontFaces.ts             Generated font file list
      mutations.ts             Small pure document helpers for the editor
      parts/                   Editable fields, table cells, totals, payment block,
                               logo and signature views, UpiQr, UpiQrUploader
      layouts/                 11 layout components
    pdf/
      buildPdfHtml.ts          Server HTML for PDF, fonts inlined
      browser.ts               Headless Chromium pool (local and Vercel)
      renderPdf.ts             PDF render and filename
      clientDownload.ts        Browser download helper
    email/
      buildEmail.ts            Pure email defaults, props and plain-text builder
      InvoiceEmail.tsx         React Email component
      EmailDialog.tsx          Send dialog with live preview
      TurnstileWidget.tsx      Human check
      turnstile.ts             Server token check with an 8 second timeout
    documents/
      DocumentsScreen.tsx      Documents table, summary, actions
    clients/
      ClientsScreen.tsx        Client list and form
    settings/
      SettingsScreen.tsx       Business, payment, UPI QR, branding, theme, email, backup
  lib/                         Pure logic, no React or DOM (share text uses no DOM)
    totals.ts                  Line and document totals, GST split
    money.ts                   Paise parsing, formatting, half-up rounding
    pagination.ts              Row heights and page filling
    document.ts                Create, duplicate, convert, type change, statuses
    dates.ts                   ISO dates and display formats
    labels.ts                  Default labels, states, swatches
    numbering.ts               INV- / QT- auto numbering
    qr.ts                      Vector QR path and PNG buffer
    upi.ts                     UPI URI builder and UPI ID format check
    share.ts                   Plain-text invoice summary and WhatsApp share URL
    imageFile.ts               Image file check and data URL reader (1.2 MB cap)
    storage.ts                 The only module that touches localStorage
    seed.ts                    First-run sample data
    words.ts                   Amount in words
    ids.ts                     ID generator
    cn.ts                      Class name merge helper
    http.ts                    JSON responses and client IP
    rateLimit.ts               In-memory limiter for PDF and email routes
    pdfFileName.ts             Safe PDF file name shared by server and client
  types/                       Shared TypeScript types and zod schemas
public/                        icon.svg, PNG icons, og.png, manifest, bundled fonts
scripts/                       Font fetch and brand asset builders
problems and updates/          Problems and updates logs
```

## Where to add a feature

1. **Pure rule or calculation:** add a function in `src/lib/` and a test next to it. No React or DOM imports.
2. **New data field:** add it to `src/types/document.ts`, then to `src/types/schemas.ts`, then to defaults in `lib/document.ts` and `lib/seed.ts`. Make it optional if old stored data must still load. For business fields, check that `updateSettings` in `AppProvider` copies it to existing documents when it should.
3. **New template:** add a preset to `src/features/templates/registry.ts`. Reuse a layout, or add a layout component under `layouts/` and register it in `InvoiceDocument.tsx` and `lib/pagination.ts` metrics.
4. **New app screen:** add a route folder under `src/app/` and a feature folder under `src/features/`. Wrap the screen in `AppShell` and use `useApp()` for saved data.
5. **New server route:** add `route.ts` under `src/app/api/`, validate the body with a zod schema from `src/types/schemas.ts`, and return responses with `jsonResponse` from `lib/http.ts`.
6. **Any code change:** add one dated entry to `problems and updates/problems.md` and one to `problems and updates/updates.md`.

## Data flow

- `storage.ts` reads and writes `localStorage`.
- `AppProvider` loads storage once, keeps documents, clients and settings in state, and saves every change. `updateSettings` writes the new business profile only into documents whose business profile actually changed, preserving `updatedAt` on untouched invoices.
- Storage write failures (for example quota errors) surface an error toast instead of failing silently.
- The editor keeps the open document in `useDocumentHistory`, saves every change through `AppProvider`, and records undo snapshots locally.
- `InvoiceDocument` is pure UI over one `InvoiceDoc`. The screen, thumbnails, print and the server PDF all use it.
- Payment block: if `business.upiQrDataUrl` is set, that image prints. Else a vector QR is drawn from `upiId` when the currency is INR and the UPI ID format is valid. Else the paper shows a short hint. `lib/share.ts` builds the plain-text summary and WhatsApp URL without DOM APIs.
- Backup: `SettingsScreen` exports documents, clients and settings as JSON. Import checks each part with the zod schemas, then `AppProvider.importBackup` replaces state and storage.
- `/api/pdf` and `/api/send-invoice` validate input, enforce per-instance in-memory rate limits (`lib/rateLimit.ts`), render the same document in Chromium, and return bytes or send mail. The send route verifies the Turnstile token (8-second timeout), builds email HTML, plain text, and CID image attachments on the server (skipping SVG logos), and uses the shared `pdfFileName` helper.

## API contracts

- **`GET /api/config`** — Dynamic route returning `{ emailConfigured: boolean }`. Never exposes secret values.
- **`POST /api/pdf`** — Node.js runtime (`maxDuration = 60`). Rate-limited (`30 / 10 min / IP`, `2,000 / day`). Validates `{ invoice }` with `pdfRequestSchema`, renders via headless Chromium, enforces `MAX_PDF_BYTES` (`4 MB`), returns `application/pdf` with `Content-Disposition: attachment` using `pdfFileName()`.
- **`POST /api/send-invoice`** — Node.js runtime (`maxDuration = 60`). Checks required env keys first (`503 not_configured`), applies rate limiter (`8 / 10 min / IP`, `200 / day`), validates body with `emailSendRequestSchema`, verifies Turnstile (`8 s` timeout, fail-closed), renders PDF (`4 MB` cap), builds React Email HTML + plain text, attaches raster logo/QR as inline CID attachments (skipping SVG), and sends via Resend.

## Tests

Vitest unit tests sit next to the code: `totals`, `pagination`, `document`, `upi`, `share`, `buildEmail`, and the template `registry` (7 files, 38 tests). Run them with `npm test` or `bun run test`.

GitHub Actions CI (`.github/workflows/ci.yml`) runs `typecheck`, `lint`, `test`, and `build` on pushes and pull requests to `main`.
