# DESIGN.md — Warehouse & Retail Sales Dashboard

## Design Read
Reading this as: Public-data supply chain analytics dashboard for Montgomery County warehouse and retail sales, in a warm archival-editorial style, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## Three Dials
- **ENERGY 2 (Balanced):** Clear contrast between `#fffefa` data panels on `#f1eee7` archival paper canvas, with `#283630` deep sage for primary actions.
- **RHYTHM 2 (Structured Variation):** Asymmetric KPI hierarchy (`Penjualan gudang` emphasized as primary volume channel), paired with a 1.3fr/0.7fr monthly-and-channel row, 2-column supplier/category breakdown, and full-width detail table.
- **MOTION 1 (Calm):** Subtle hover/focus transitions only; disabled under `prefers-reduced-motion: reduce`.

## Color Palette (WCAG AA Verified)
- **Neutral Base:** `#f1eee7` (canvas), `#fffefa` (panel surface), `#faf8f2` (filter/table header surface), `#262824` (primary ink, 14.74:1), `#57574f` (secondary ink, 7.22:1 on `#fffefa`), `#dcd7ca` (hairline borders).
- **Core 1 (Deep Sage):** `#283630` (primary action button & links), `#4a6359` (retail series, 6.46:1).
- **Core 2 (Warm Umber):** `#8d5e37` (warehouse series, 5.49:1), `#7c6c46` (transfer series, 5.09:1).
- **Accent (Terracotta Clay):** `#9e4f38` (error/highlight accent, 5.73:1).

## Typography
- **Display & KPI Numerals:** `Manrope` (crisp tabular clarity for large `cases` figures).
- **Body & Controls:** `DM Sans` (high legibility at 12–14px for dense table rows, filters, and labels; normal letter-spacing without wide-tracked uppercase).

## Written Decisions (R-31)
- **KPI Hierarchy:** `Penjualan gudang` carries `.kpi-primary` (`1.3fr` width and umber border accent) because its volume (~3,7× retail/transfer) drives overall distribution.
- **UI States:** Every data panel (`monthly`, `suppliers`, `products`, `table`) renders explicit loading, empty-with-reset, and error states.
- **Accessibility:** All interactive controls meet `min-height: 44px` tap targets, carry `:focus-visible` outlines, `aria-pressed` on toggle filters, and `scope="col"` on table headers.
