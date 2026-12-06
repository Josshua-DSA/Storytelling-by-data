# DESIGN.md — Poster UAS Dashboard Storytelling

## Design Read
Reading this as: Academic data storytelling poster (A-series print, 2480×3508 px) for PENS Applied Data Science lecturers and reviewers, in a warm archival-editorial style matching the live React dashboard, dial **ENERGY 2 / RHYTHM 3 / MOTION 1**.

## Three Dials
- **ENERGY 2 (Balanced):** Clear contrast between the deep sage masthead and warm archival paper surface, with one focal terracotta accent for statistical/peak highlights.
- **RHYTHM 3 (Asymmetric / Varied):** Sections deliberately vary in proportion and internal structure (editorial masthead → asymmetric context + hero-vs-secondary KPI split → 1.55fr/0.85fr chart-and-architecture split → 2-column supplier/category comparison → sage-tinted inferential spotlight → 2-column conclusion/limitation footer).
- **MOTION 1 (Static Print):** Zero animations; static print/image deliverable.

## Color Palette (2 Core + 1 Accent + Neutral Base, WCAG AA Verified)
- **Neutral Base:** `#f1eee7` (archival paper canvas), `#fffefa` (card surface), `#f5f2eb` (recessed callout surface), `#262824` (primary ink, 14.74:1), `#57574f` (secondary ink, 7.22:1), `#dcd7ca` (hairline borders).
- **Core 1 (Deep Sage):** `#283630` (masthead background), `#4a6359` (retail series & positive Wilcoxon bars, 6.46:1).
- **Core 2 (Warm Umber):** `#8d5e37` (warehouse series, 5.49:1), `#7c6c46` (transfer series, 5.09:1), `#80532e` (umber headings, 6.51:1).
- **Accent (Terracotta Clay):** `#9e4f38` (used sparingly for peak callouts and negative Wilcoxon bars, 5.73:1).

## Typography
- **Display & Numerals:** `Manrope` (geometric clarity and crisp tabular-numeral alignment for large `cases` totals).
- **Body & Labels:** `DM Sans` (legible humanist sans for dense Indonesian analytical prose and SVG axis labels; normal tracking `0`–`0.4px`, no wide-tracked uppercase boilerplate).

## Written Decisions (R-31)
- **Palette:** Warm paper + deep sage + umber inherits the live dashboard's identity while darkening secondary text and bars to pass WCAG AA ≥4.5:1 / ≥3:1.
- **Layout:** Asymmetric KPI split elevates `Penjualan Gudang (64,9%)` as the dominant metric instead of four equal boxes; non-metric `138.638 baris` moves to scope metadata.
- **Badges & Stripes:** Decorative radial orbs, colored card stripes, and redundant capsule pills are removed so every visual mark carries data meaning.
- **Copywriting:** Chart titles state the analytical question/finding directly instead of generic labels.
