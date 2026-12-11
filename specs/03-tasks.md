# 03 — Tasks

Work top to bottom. A task is done when its checks in `manual-checks.md` pass and it's ticked here.

## v1 — built 2026-12-11
- [x] T-01 Page, styles and split math: pay, bills, Save/Fun, bar, verdict, slider, notes — R-01 – R-13
- [x] T-02 Debts: rows, minimum-only table, payoff plan, strategy, debt-free date — R-14 – R-18
- [x] T-03 Grocery benchmark from USDA's October 2026 report — R-19 – R-21
- [x] T-04 Animations: rice and beans, confetti, nod, shake, badges, bean fallback — R-31, R-32, R-35, R-36
- [x] T-05 `localStorage`, Clear all, no network requests — R-39, R-40
- [x] T-06 Restyle on the cghyzel.github.io design system; money-bag icon; homepage-only footer — R-41 – R-45
- [x] T-07 Remove the animations on/off button (reduced motion still honoured) — R-35
- [x] T-08 Save as image — R-37, R-38
- [x] T-09 Retirement & investing: settings, accounts, projection, chart, notes, millionaire pop — R-22 – R-30, R-34, R-47
- [x] T-10 Spec: `00-vision.md`, `01-requirements.md`, `02-design.md`, this file, `manual-checks.md`

- [x] T-18 MIT License, and a © line with a Source link in the footer — R-50, R-51

## Publish — live 2026-12-11 at https://cghyzel.github.io/budget-calculator/
- [x] T-11 Create public repo `cghyzel/budget-calculator`, push `main`, enable Pages from `main` / root — R-48
- [x] T-12 Add a card to the homepage's Projects section (in `cghyzel/cghyzel.github.io`)

## Later
- [ ] T-13 Try Save as image on a real phone (share sheet) and a real desktop download — R-38
- [ ] T-14 Check with reduced motion turned on in the operating system, not just emulated — R-35
- [ ] T-15 Update the USDA grocery figures when a newer Cost of Food report is worth switching to — R-20
- [ ] T-16 Each year when the IRS announces next year's figures (usually November), update the IRA limit, catch-up
  and Roth income limits — R-27, R-29
- [ ] T-17 Gather the friend's feedback and turn it into new requirements

## Decisions log
The decisions behind v1, as they stand. Earlier versions of these choices are in the git history.

| Area | Decision | Why |
|------|----------|-----|
| Stack | Plain HTML/CSS/JS, no build, no dependencies; separate repo `cghyzel/budget-calculator` on GitHub Pages | Same approach as the other portfolio sites; nothing to install or maintain. |
| Stack | Spec in `specs/`, same format as cghyzel.github.io | Every decision written down and reviewable. |
| Name | "Simple Monthly Budget" | Owner's request (replaced the working name "Save or Splurge"). |
| Privacy | All data stays in `localStorage`; no analytics or third-party requests (R-39, R-40) | It's people's money; nothing should leave the browser. |
| Split | `save = min(max(20% of pay, 40% of leftover), 70% of leftover)` (R-06) | Matches 50/30/20 at 50% needs; grows savings when needs are low; always leaves some fun when needs are high. |
| Split | Slider overrides the recommendation (R-07) | People disagree with rules of thumb; let them tune it. |
| Debts | Owner asked for an outstanding-debts section; minimums count as needs (R-05, R-14) | Debt payments aren't optional, so they belong with bills. |
| Debts | $1,000 starter fund first, then 75% of Save to debts ≥ 8% APR; highest APR first by default (R-16, R-17) | Common payoff advice: a small cushion, then attack expensive debt. Snowball offered for those who prefer quick wins. |
| Groceries | USDA Cost of Food, October 2026, read from the official PDFs (R-20) | Owner asked for the expected US grocery budget; USDA is the standard source. Consumer sites disagreed with each other. |
| Groceries | Kids split into 6–11 and 1–5 (R-19) | With one "kids 1–11" group, a family of four came out $81 below USDA's reference family; the split makes it match exactly. |
| Fun | Rice and beans rain when needs ≥ 70% or over budget; confetti under 50% (R-31) | Owner's request: "funny animations… high needs gets you a rice and beans emoji". |
| Fun | Drawn bean image where 🫘 is missing (R-36) | 🫘 (Emoji 14) shows as an empty box on Windows 10. |
| Fun | No animations off switch; reduced motion still turns them off (R-35) | Owner: "you can't opt out of animations". Reduced motion is an accessibility setting for people who get motion sick, so it's kept. |
| Look | Design system of cghyzel.github.io (R-41) | Owner's request; the portfolio should look like one person's work. |
| Look | Money-bag icon on red, no pig (R-43, R-45) | Owner's request. Red is the homepage's link red `#9e2a2b`. |
| Footer | A "Chris Ghyzel" button to the homepage, the disclaimer, and "© 2026 Chris Ghyzel · MIT License · Source" (R-51; replaces R-44 and R-49) | Owner's requests: first only the homepage link, then a © line, then a Source link, matching the homepage's "© · Source" footer. Still no LinkedIn link. |
| License | MIT (R-50) | Owner's choice: a portfolio project others may learn from and reuse, with credit. |
| Export | Save as image drawn on a canvas, no library (R-37) | Owner's request; a library would mean a third-party download (R-40). Share sheet on phones so it can go straight to Photos. |
| Retirement | Roth IRA, Traditional IRA and Brokerage, all assumed in an S&P 500 index fund at 8% a year, editable (R-22, R-23) | Owner's request. 8% is below the long-run ~10% nominal average, as a cautious assumption. |
| Retirement | Monthly compounding at the equivalent monthly rate (R-24) | 8% a year compounds to exactly 8% a year; matches the closed-form annuity formula to the dollar. |
| Retirement | Show today's dollars (3% inflation), the 4% rule and Traditional after-tax (R-26) | A big nominal number misleads without context. |
| Retirement | 2026 IRA limit $7,500 (+$1,100 at 50+), warning only (R-27) | Figures from IRS IR-2025-111. Roth income limits shown as text: take-home pay can't tell us MAGI. |
| Chart | Stacked area of put in vs. growth; colours validated for colour blindness (R-25, R-47) | Shows how much of the total is growth; validated rather than eyeballed. |

## Open questions
- Should retirement contributions be taken out of the Save amount automatically, instead of only compared with it?
- Add a 401(k) account (with employer match)?
