# 02 — Design

## Stack
Plain HTML, CSS and JavaScript, served as-is by GitHub Pages (R-48). No framework, no package manager, no build,
no third-party scripts or fonts (R-40). One IIFE in `app.js`; all state lives in one object saved to
`localStorage` under `simple-monthly-budget-v1` (R-39). The image export draws on a `<canvas>` by hand rather than
using a screenshot library, so nothing is loaded from elsewhere.

## Files
```
index.html          the page
style.css           all styles
app.js              state, math, rendering, animations, image export
assets/icon.svg     money-bag icon: favicon and top bar (R-43, R-45)
assets/favicon.svg  CG monogram for the footer button (R-51)
assets/bean.svg     drawn bean, used where the 🫘 emoji is missing (R-36)
assets/screenshot.png  README picture: the homepage card's still (cghyzel.github.io images/budget-calculator.png)
LICENSE             MIT License (R-50)
README.md           what it is and how the split works
specs/              this spec
```

## Page structure
```
header.topbar                 brand (icon + name) → ./ ; "Clear all" pill (R-43)
section.intro                 h1, one-line intro
main.layout                   2 columns at >= 960px, stacked below (R-42)
  div.inputs
    section 01 Take-home pay   pay, frequency pills, "Already in savings" (R-01, R-02)
    section 02 Bills & needs   ul#expense-list rows, Add expense, quick-add chips, total (R-03)
    section 03 Groceries       household counts, scale, plan table, verdict, source (R-19 – R-21)
    section 04 Debts           ul#debt-list rows, summary table, strategy pills, payoff box (R-14 – R-18)
    section 05 Retirement      settings, 3 account rows, total, chart, table, notes, source (R-22 – R-30)
  aside.results (sticky)       Needs/Save/Fun, bar, verdict, slider, save split, notes, Save as image
footer.site-footer             "Chris Ghyzel" pill → homepage; disclaimer; © line with Source link (R-51)
div#fx                         fixed layer for emoji animations (R-31 – R-34)
```

## Look (R-41)
Same tokens as https://cghyzel.github.io/ (`style.css` there):

| Token | Light | Dark |
|---|---|---|
| `--paper` | `#f7f2e8` | `#1b1916` |
| `--ink` | `#231f1a` | `#eee6d8` |
| `--muted` | `#6b635a` | `#a59b8d` |
| `--seal` | `#7a1f1f` | `#c0504d` |
| `--line` | `#d9cfbf` | `#3a352e` |
| `--card` | `#fffdf8` | `#24211d` |
| `--link` | `#9e2a2b` | `#e07a76` |

Calculator accents, tuned to that palette: needs `#6b635a`/`#a59b8d`, save `#3f6f4a`/`#86c095`,
fun `#b06d12`/`#e5a64a`.
Chart (R-47): put in `#5b6fd0` / dark `#7488e0`, growth `#2e9a5a` / dark `#46b574`. Both pairs pass the dataviz
skill's `validate_palette.js` (lightness band, chroma, CVD ΔE, normal-vision ΔE, contrast vs. `--card`). Tritan
ΔE is 6.7 (light) / 7.6 (dark), in the 6–8 band that needs a second cue, so the chart also has a legend, labels
at the right end, a 2px gap between the areas, and a table view.

Type: system sans; h1 2.6rem/800; h2 1.35rem/700; monospace for small labels, step numbers ("01") and units.
Cards: 1px `--line` border, 8px radius, border turns `--seal` while something inside has focus. Buttons and
choices are pills (999px radius). Top bar: `--card` with a 2px `--seal` underline.

## Formulas
**Pay** (R-01): monthly = amount × {weekly 52/12, every 2 weeks 26/12, monthly 1, yearly 1/12}.

**Split** (R-05 – R-08):
```
needs    = bills + debt minimums (debts with a balance)
leftover = pay − needs
save     = min( max(20% of pay, 40% of leftover), 70% of leftover )   (0 if leftover ≤ 0)
fun      = leftover − save
```
At needs = 50% of pay this is exactly 50/30/20. The slider replaces the save share of leftover (0–100%).

**Bands** (R-11, R-31): over = needs ≥ pay; high = needs ≥ 70% of pay; normal = 50–70%; low = under 50%.
No band while pay or needs is 0.

**Emergency fund** (R-12): target = 3 × needs; months = (target − savings) ÷ monthly to-savings amount.

**Debts** (R-15 – R-18), month by month, capped at 600 months:
- Minimum only: interest = balance × APR/1200 each month; "never" if the minimum ≤ the first month's interest.
- Plan: every debt gets its minimum; a paid-off debt's minimum rolls over to the others. Debts at **8% APR or
  more** are high-interest. Until savings reach a **$1,000 starter fund**, all of Save goes to savings; after
  that, **75%** of Save goes to high-interest debt and 25% to savings. Extra money goes to high-interest debts
  first, then the rest, in the chosen order: highest APR first (ties: smaller balance) or smallest balance first
  (ties: higher APR). With no high-interest debt, all of Save goes to savings.

**Groceries** (R-20): per-person monthly cost = average of the USDA groups below; household cost = sum ×
size factor: 1 person +20%, 2 +10%, 3 +5%, 4 ±0, 5–6 −5%, 7+ −10%. Two adults and two kids (6–11) equal USDA's
reference family of four exactly.

USDA Food Plans: Cost of Food, U.S. average, **October 2026**, monthly $
(https://www.fna.usda.gov/research/cnpp/usda-food-plans/cost-food-monthly-reports):

| Group | Thrifty | Low-cost | Moderate | Liberal |
|---|---|---|---|---|
| Child 1 | 114.20 | 165.80 | 186.90 | 227.10 |
| Child 2–3 | 172.60 | 173.80 | 207.70 | 252.80 |
| Child 4–5 | 188.50 | 179.50 | 222.40 | 268.80 |
| Child 6–8 | 209.30 | 262.10 | 305.60 | 357.80 |
| Child 9–11 | 242.00 | 271.40 | 351.20 | 409.80 |
| Male 12–13 | 258.60 | 317.20 | 393.50 | 462.00 |
| Male 14–18* | 326.50 | 323.00 | 403.70 | 475.00 |
| Female 12–13 | 223.90 | 269.90 | 322.90 | 401.70 |
| Female 14–18* | 260.50 | 271.40 | 322.70 | 399.80 |
| Male 19–50* | 319.10 | 318.50 | 398.90 | 486.80 |
| Female 19–50* | 254.20 | 277.00 | 337.00 | 430.20 |

\* The Thrifty report uses 14–19 and 20–50. Groups used: adults = average of male and female 19–50; teens = average
of the four 12–18 groups; kids = average of 6–8 and 9–11; little kids = average of 1, 2–3 and 4–5.

**Retirement** (R-24 – R-27): monthly rate r = (1 + yearly)^(1/12) − 1; each month total = total × (1 + r) +
monthly amount. Today's dollars = total ÷ 1.03^years. 4% rule = total × 4% ÷ 12. After tax = total − Traditional
× tax rate (Roth tax-free; brokerage taxes on gains not modelled). IRA limit 2026: **$7,500** a year across Roth
and Traditional, **+$1,100** at 50+ (IRS IR-2025-111). Roth income limits shown as text only: phase-out
$153,000–$168,000 single, $242,000–$252,000 married filing jointly.

## Chart (R-25)
Inline SVG drawn at the container's real width (300–720px) so text stays readable; redrawn on resize. Stacked
areas (put in, then growth) with a 2px `--card` line between them; 3–5 gridlines at round steps (1, 2, 2.5 or 5
× 10ⁿ); age ticks every 5 or 10 years; right-end labels kept ≥ 26px apart. Hover: crosshair, a dot on each layer,
tooltip with age, growth, put in and total. "Show as a table" lists every 5th year.

## Animations (R-31 – R-36)
CSS keyframes on emoji `<span>`s in `#fx`, removed when done (rain 7.5s, confetti 2.4s, caption 3.4s). Band
changes are debounced 600 ms and never fire on first paint. Everything is turned off by
`@media (prefers-reduced-motion: reduce)` and a matching JS check. 🫘 support is detected by drawing it on a
canvas and comparing with an unassigned code point; if they match, `assets/bean.svg` is used.

## Save as image (R-37, R-38)
Canvas 600px wide at 2× (1200px PNG), height measured by a first drawing pass. Always the light palette.
Touch screen (`pointer: coarse`) + `navigator.canShare({files})` → `navigator.share`; otherwise a download link.
