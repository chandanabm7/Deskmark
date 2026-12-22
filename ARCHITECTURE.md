# Architecture

InvoiceFlow keeps calculation, storage and UI in separate layers so each part can change or be tested without touching the rest.

## Folder map

```
src/
  app/                         Next.js App Router
    layout.tsx                 Metadata, bundled font preload, document CSS, providers
    page.tsx                   Editor for the active document
    editor/[id]/page.tsx       Editor for one document, plus /editor/new
    documents/page.tsx         Documents list
    clients/page.tsx           Clients list and form
    settings/page.tsx          Business profile and defaults
    not-found.tsx              404 page
    error.tsx                  Error boundary screen
    robots.ts, sitemap.ts      Metadata routes
    icon.svg                   Favicon
    api/
      config/route.ts          Tells the client whether email keys are set
      pdf/route.ts             Renders a PDF from an invoice
      send-invoice/route.ts    Validates, renders the email and PDF, sends with Resend
    globals.css                App styles and tokens
  components/
    app/AppShell.tsx           Top navigation and page shell
    ui/Modal.tsx               Dialog on desktop, bottom sheet on phones
  features/
    app/
      AppProvider.tsx          Client state, storage calls, toasts, theme, document actions
      ToastViewport.tsx        Toast list
    editor/
      EditorScreen.tsx         Editor workspace, canvas zoom, drawers, undo/redo
      TemplatePanel.tsx        Template gallery with live thumbnails
      InspectorPanel.tsx       Customize and Details tabs
      useDocumentHistory.ts    Local undo/redo with coalesced typing
    templates/
      InvoiceDocument.tsx      The one renderer for editor, thumbnails, print and PDF
      registry.ts              16 template presets
      fontPairs.ts             Six bundled font pairs
      documentStyles.ts        All paper CSS as one string
      fontFaces.ts             Generated font file list
      parts/                   Editable fields, table cells, totals, payment, signature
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
      rateLimit.ts             In-memory limiter
      turnstile.ts             Server token check
    documents/
      DocumentsScreen.tsx      Documents table, summary, actions
    clients/
      ClientsScreen.tsx        Client list and form
    settings/
      SettingsScreen.tsx       Business, payment, branding, theme, email status
  lib/                         Pure logic, no React or DOM
    totals.ts                  Line and document totals, GST split
    money.ts                   Paise parsing, formatting, half-up rounding
    pagination.ts              Row heights and page filling
    document.ts                Create, duplicate, convert, type change, statuses
    dates.ts                   ISO dates and display formats
    labels.ts                  Default labels, states, swatches
    numbering.ts               INV- / QT- auto numbering
    qr.ts                      Vector QR path and PNG buffer
    upi.ts                     UPI URI builder
    storage.ts                 The only module that touches localStorage
    seed.ts                    First-run sample data
    words.ts                   Amount in words
    http.ts                    JSON responses and client IP
  types/                       Shared TypeScript types and zod schemas
```

## Where to add a feature

1. **Pure rule or calculation:** add a function in `src/lib/` and a test next to it. No React or DOM imports.
2. **New data field:** add it to `src/types/document.ts`, then to `src/types/schemas.ts`, then to defaults in `lib/document.ts` and `lib/seed.ts`.
3. **New template:** add a preset to `src/features/templates/registry.ts`. Reuse a layout, or add a layout component under `layouts/` and register it in `InvoiceDocument.tsx` and `lib/pagination.ts` metrics.
4. **New app screen:** add a route folder under `src/app/` and a feature folder under `src/features/`. Wrap the screen in `AppShell` and use `useApp()` for saved data.
5. **New server route:** add `route.ts` under `src/app/api/`, validate the body with a zod schema from `src/types/schemas.ts`, and return responses with `jsonResponse` from `lib/http.ts`.

## Data flow

- `storage.ts` reads and writes `localStorage`.
- `AppProvider` loads storage once, keeps documents/clients/settings in state, and saves every change.
- The editor keeps the open document in `useDocumentHistory`, saves every change through `AppProvider`, and records undo snapshots locally.
- `InvoiceDocument` is pure UI over one `InvoiceDoc`. The screen, thumbnails, print and the server PDF all use it.
- `/api/pdf` and `/api/send-invoice` validate input, render the same document in Chromium, and return bytes or send mail.
