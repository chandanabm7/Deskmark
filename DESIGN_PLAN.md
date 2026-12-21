# InvoiceFlow design plan

## What this is

InvoiceFlow is an invoice and quote studio for Indian freelancers and small shop owners. The document is not a preview of a form. The document is the editor. A person opens a new invoice, types on the paper, picks a template if they want one, and sends the invoice as a branded email with the PDF attached.

The first job is speed: new invoice to the client's inbox in under two minutes.

## Design principles

1. **The paper is the product.** The A4 sheet is the brightest, sharpest object on screen. App chrome stays flat, quiet and low-contrast compared with the paper.
2. **Show the result, not a description of it.** Every editable value is printed in its final font, size, colour and position. No separate form, no separate preview, no "edit" mode that looks different from the PDF.
3. **Calm desk, loud document.** The app uses five core colours and one action colour. Templates own their colour, type and structure, so switching a template changes the document, not the workspace.
4. **Print-shop precision.** Rules, page counts, registration marks and a measuring grid on the desk make the workspace feel like a print desk. Nothing glows, floats or decorates for its own sake.
5. **Words do the work.** Buttons name the result. Empty and error states say what to do next. No filler, no invented social proof, no emoji.

## Colour tokens

### App (CSS variables, also mapped in Tailwind)

| Token | Light | Dark | Use |
|---|---|---|---|
| `desk` | `#E4E8EF` | `#0D1422` | App background, canvas |
| `panel` | `#FFFFFF` | `#192231` | Header, side panels, dialogs |
| `ink` | `#101828` | `#F2F4F7` | Primary text |
| `ink-muted` | `#475467` | `#A7B3C5` | Secondary text, labels |
| `hairline` | `#D0D5DD` | `#2E3B4F` | Borders, rules |
| `desk-line` | `#CFD6E2` | `#1C2A3E` | Measuring grid on the canvas |
| `ultramarine` | `#2D3BE0` | `#3B4AF0` | Primary buttons, active states |
| `focus` | `#2D3BE0` | `#93A0FF` | Focus ring, hover outline on fields |
| `paid` | `#1E8E5A` | `#4CC38A` | Paid status |
| `overdue` | `#B54708` | `#F79009` | Overdue status, warnings |
| `panel-muted` | `#F4F6FA` | `#141D2B` | Inputs, wells, disabled areas |

The paper never uses app tokens. It is always white with template colours. In dark mode the desk goes deep slate and the paper stays white, like a sheet under a lamp.

### Template defaults

Twelve accent swatches: `#1D3557`, `#14532D`, `#0F766E`, `#C2410C`, `#B91C1C`, `#7A1F2B`, `#6B1F2A`, `#5B21B6`, `#1E40AF`, `#0B3B60`, `#111827`, `#7C4A03`. A custom hex field sits beside them. Every default has at least 4.5:1 contrast with white text.

## Type

- **App interface:** Hanken Grotesk, 400, 500 and 700, self-hosted in `public/fonts`. Amounts use `font-variant-numeric: tabular-nums`.
- **Template font pairs (6 options):**
  - Modern: Space Grotesk / DM Sans
  - Editorial: Fraunces / Karla
  - Formal: Libre Baskerville / Public Sans
  - Ledger: IBM Plex Serif / IBM Plex Sans
  - Mono: IBM Plex Mono / IBM Plex Mono
  - Geometric: Bricolage Grotesque / Hanken Grotesk
- No Inter, no Roboto. All template fonts are bundled by `scripts/fetch-fonts.mjs`, not fetched from Google Fonts at render time.

## Scale and shape

- Spacing is a 4px scale. Controls are at least 44px on touch screens.
- Radii: paper `2px`; inputs and small controls `8px`; buttons and panels `10px`; dialogs `16px`; mobile bottom sheets `20px` at the top only. The paper is never rounded.
- Elevation: paper has a two-layer shadow like a sheet on a desk. Panels use hairline borders, not shadows. Only dialogs and toasts lift.
- Headings and the two large amounts on the paper use `clamp()` where they are app-side; the paper itself uses a fixed 794 x 1123 layout scaled as one piece.
- Motion only answers a person: a sheet opens, a toast arrives, a row leaves, or a total rolls after a value changes. `prefers-reduced-motion` removes it.

## The desk

The canvas background is `desk` with a 24px fine grid of 1px lines (`desk-line`). Above the sheet sits a slim toolbar. At the left and right edges of the first page are small printer's registration crosses. A page marker reads `Page 1 of 2`. This is the one decorative idea in the app, and it comes from print production, not from a gradient or a glow.

## Wireframes

### Desktop editor, 1280px and up

```
+----------------------------------------------------------------------------------+
| [mark] InvoiceFlow     Documents  Clients  Settings     [Download PDF] [Email now]|
+--------------+-----------------------------------------------+-------------------+
| TEMPLATES    | Invoice | Quote     [fit width][fit page][100%]  1 of 2 pages    |
| [All][Invoice]|  [undo][redo]                                | CUSTOMIZE  Details|
| [Quote][GST] |   +------------------------------------+       | Accent  ●●●●●●●   |
| [Service]    |   | +                                + |       | ●●●●●  #1D3557    |
| [Minimal]    |   |                                    |       | Font pair [Formal v]|
|              |   |        A4 paper, 794 x 1123        |       | Logo size -------- |
| [thumb][thumb]|  |        fields edit in place        |       | Columns [x] HSN   |
| [thumb][thumb]|  |                                    |       | [ ] Discount      |
| [thumb][thumb]|  +                                    + |       | Labels ...        |
| [thumb][thumb]|   +------------------------------------+       | Notes / terms     |
|              |                                               |                   |
| [+ 8 more]   |                                               |                   |
+--------------+-----------------------------------------------+-------------------+
```

### Desktop documents

```
+----------------------------------------------------------------------------------+
| InvoiceFlow     Documents  Clients  Settings                                      |
+----------------------------------------------------------------------------------+
| Documents                                        [New quote] [New invoice]        |
|                                                                                  |
| Outstanding  Rs 11,800.00  |  Paid this month  Rs 24,780.00  |  4 documents        |
|                                                                                  |
| [Search documents...]                  Status [All v]                             |
| +------------------------------------------------------------------------------+ |
| | Document        Client             Issued     Due        Amount     Status   | |
| | INV-0042        Nimbus Foods      21 Dec     5 Jan      Rs 11,800   Draft    | |
| | Classic         riya@nimbus...                         [open][copy][pdf]...  | |
| +------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------+
```

### Desktop clients and settings

```
+--------------------------------+   +---------------------------------------------+
| Clients          [Add client]  |   | Settings                                    |
| [Search clients.............]  |   | Business details   [name] [email] [phone]   |
| +----------------------------+ |   | Address [................] GSTIN [......]   |
| | Nimbus Foods  Karnataka    | |   | Payment  UPI ID [......] Bank [......... ]  |
| | Riya Shah · riya@...    >  | |   | Branding  Logo [upload] Signature [upload]  |
| +----------------------------+ |   | Appearance  ( ) Light  ( ) Dark             |
| | Meridian Yoga Studio       | |   | Email setup  Not configured                 |
| +----------------------------+ |   |                           [Save settings]    |
+--------------------------------+   +---------------------------------------------+
```

### Tablet, 768px to 1279px

```
+--------------------------------------------------------------+
| InvoiceFlow   Documents Clients Settings    [Download] [Email]|
+--------------------------------------------------------------+
| [Templates]  Invoice|Quote  zoom  undo redo                   |
|                 +--------------------------+                 |
|                 |                          |                 |
|                 |      paper, fit width    |                 |
|                 |                          |                 |
|                 +--------------------------+                 |
+--------------------------------------------------------------+
   Templates and Customize open as slide-over drawers from the side.
```

### Mobile, 360px to 767px

```
+--------------------------------------+
| InvoiceFlow  Documents Clients Settings |
+--------------------------------------+
| Invoice|Quote   [fit][100%]  1 of 2  |
|   +------------------------------+   |
|   |                              |   |
|   |     paper, fit width         |   |
|   |     tap a field: paper zooms |   |
|   |     around that field        |   |
|   +------------------------------+   |
|                                      |
+--------------------------------------+
| [Templates] [Customize]              |
| [Download PDF]      [Email now]      |  <- sticky bottom bar, safe-area padding
+--------------------------------------+
```

The email dialog is a two-column editor plus live preview on desktop and a full-height bottom sheet on mobile. Templates and Customize are bottom sheets on mobile.

## Template system

- `TemplateConfig` holds identity, layout id, font pair, default accent, density, table style, header style, totals style, default columns, default labels and supported filters/features.
- Eleven layout components: Classic, Grid, Minimal, Band, Sidebar, Boardroom, Studio, Thermal, Hourly, Due First, Compact. Sixteen presets are built from them. Presets that share a layout differ structurally: GST adds the HSN and tax split, Retail adds SKU/MRP/Net, Quotation adds validity and an acceptance block, Proforma adds a banner and advance block, Elegant adds serif hairlines and wide margins, Ledger uses a full accounting grid.
- One `InvoiceDocument` renders edit mode, thumbnails, print and PDF. When `editable` is false it renders plain text. When true, leaf field components render borderless, auto-growing inputs and textareas in the same positions.
- The fixed page matters more than a responsive reflow on paper. A single zoom transform scales each page. Inputs keep an unscaled 16px font size and use a compensating CSS transform when the printed size is smaller, so iOS does not auto-zoom and the visible text still matches the PDF.

## Critique of the first plan

The first version of this plan used a warm grey desk, generic icon-only toolbar, rounded white cards for every panel, and a soft drop shadow on each template thumbnail. That is what any document builder would look like. I changed these choices:

1. **Cream desk and a serif app heading -> cool blue-grey desk and Hanken Grotesk.** A warm cream desk with a serif title is the default "tasteful template" look; a cool measuring desk fits a print studio and keeps the paper white.
2. **Panels as cards -> flat panels separated by hairlines.** Cards everywhere flatten hierarchy. Flat side panels let the one elevated object, the paper, read as the place where work happens.
3. **Icon-only toolbar -> text zoom controls and undo/redo with labels.** A row of ambiguous icons is a generic editor tell. Text controls are faster to learn and easier to reach by keyboard.
4. **Rounded thumbnails with hover lift -> sharp-cornered miniature sheets that show the real document.** A lift on every thumbnail says "marketing card". A true miniature of the paper says "this is what you get".
5. **Same header arrangement for every template -> structurally different headers, table rules and totals.** Recolouring one layout is not a template family. Each preset changes the reading order of the page: band, sidebar, ticket, ledger grid, oversized wordmark, and so on.
6. **A separate mobile preview mode -> the same paper with focused zoom.** Splitting phone into preview and edit would break the one-renderer promise. On phones the paper stays the editor and zooms around the tapped field.

## Data and rules (fixed before code)

- Every stored amount is an integer number of paise. Quantity is stored with up to three decimals; discount and tax rates are stored as percentages with up to two decimals.
- Rounding is half up at **line level**, then sums. Gross = round(qty x rate), discount = round(gross x discount%), taxable = gross - discount, tax = round(taxable x rate%). Intra-state tax is split with each component rounded half up: CGST = round(taxable x rate / 200), SGST the same. Inter-state uses IGST = round(taxable x rate / 100). The line total is taxable plus its tax components.
- GST split: same business state and place of supply gives CGST + SGST. Different states give IGST. Missing state data defaults to CGST + SGST.
- Pagination is a pure function. Row height comes from the wrapped line count of the description and the row padding for the layout. Pages are filled from the back so the totals tail always fits on the last page. A row is never split.
- Storage: one module, `src/lib/storage.ts`, wraps `localStorage`. It owns documents, clients, settings and the active document id.

## Screen checklist

| Screen | 390px | 1440px | Empty state |
|---|---|---|---|
| Editor | paper full width, bottom sheet pickers, sticky Download / Email now | 3 columns, collapsible panels | sample invoice on first run; field placeholders on new paper |
| Documents | stacked rows, summary strip wraps, scrollable actions | table with row actions | "No invoices yet. Create your first one." |
| Clients | stacked list, full-width form | list plus form/panel | "No clients yet. Add your first client." |
| Settings | single column, full-width inputs | two-column fields inside 880px column | email callout when keys are missing |
| Email dialog | bottom sheet, sticky footer | editor left, live preview right | missing keys hides Email now |
| 404 / error | paper-style message and one clear way back | same, centred | n/a |
