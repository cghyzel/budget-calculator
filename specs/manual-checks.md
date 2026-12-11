# Manual checks

No build means no test runner: these are checked by hand before each publish. One check per requirement.
`[x]` pass · `[ ]` not checked yet.
Last run: 2026-12-11, in the Claude desktop browser pane against a local server (1280px and 375px, light and
dark emulated), plus math checks in the console via `window.budgetMath`.
Open `index.html` through a local server (`python -m http.server`), light theme, desktop width, unless the check
says otherwise.

| ID   | Check | Pass |
|------|-------|------|
| R-01 | $2,000 every 2 weeks shows "That's about $4,333 a month". | [x] |
| R-02 | "Already in savings" is saved and changes the emergency-fund and payoff notes. | [x] |
| R-03 | Seven default rows; Add expense and a chip add rows; × removes one; bills total updates. | [x] |
| R-04 | Typing `$1,500` and `1500` give the same result; leaving the field shows `1,500`. | [x] |
| R-05 | Rent $1,350 + groceries $400 + utilities $100 + a debt minimum of $150 → Needs $2,000. | [x] |
| R-06 | Pay $4,000, needs $2,000 → Save $800, Fun $1,200; needs $3,000 → Save $700, Fun $300; needs $1,000 → Save $1,200. | [x] |
| R-07 | Moving the slider changes Save/Fun and shows "Reset to recommended"; reset restores the recommendation. | [x] |
| R-08 | Pay $4,000, rent $4,500 → Save and Fun $0, slider hidden, "short $1,000", biggest bill named. | [x] |
| R-09 | Needs/Save/Fun show "% of pay"; Fun shows "≈ $X a week". | [x] |
| R-10 | Bar widths match the percentages; dashed lines at 50% and 70%; over budget → full red bar. | [x] |
| R-11 | Verdict text changes across 25%, 60%, 75% and 110% needs. | [x] |
| R-12 | Notes show the 50% guideline, emergency-fund months and date, debt minimums, debt-free date, investing, fun. | [x] |
| R-13 | With pay blank, the plan shows "Add your take-home pay…". | [x] |
| R-14 | Add debt adds a row; Tab moves name → balance → APR → minimum without losing focus; × removes it. | [x] |
| R-15 | $5,000 at 24% with $150 minimum → 4 yrs 8 mos, $3,322 interest; $50 minimum → "Never" + warning. | [x] |
| R-16 | Savings $0 → all $800 to savings with the starter-fund note; savings $1,000 → $200 savings, $600 to debt. | [x] |
| R-17 | Two debts ($3,000 at 25%, $500 at 10%): highest-interest-first costs less interest than smallest-first. | [x] |
| R-18 | The plan above shows debt-free in 8 months, $421 interest, about $2,900 less than minimums. | [x] |
| R-19 | Four household counters; values persist after reload. | [x] |
| R-20 | 2 adults + 2 kids → $1,025 / $1,129 / $1,393 / $1,685; 1 adult → $344 / $357 / $442 / $550; source link shown. | [x] |
| R-21 | Groceries $400 for 1 adult → "between Low-cost and Moderate"; $1,000 for a family of four → below Thrifty. | [x] |
| R-22 | Defaults: retire 65, return 8%, tax 12%; age blank. | [x] |
| R-23 | Three account rows with balance and monthly fields, each with an accessible name. | [x] |
| R-24 | `project(0, 500, 8, 35)` = $1,071,284 (matches 500 × ((1.08^35 − 1) ÷ r)); $10,000 for 10 years = $21,589. Table rows add up to the total. | [x] |
| R-25 | Chart shows legend, right-end labels, round gridlines ($0/$500K/$1.0M/$1.5M); hovering shows a crosshair and tooltip; "Show as a table" opens. | [x] |
| R-26 | Total $1,924,680 over 35 years → about $684,000 in today's dollars; after-tax subtracts 12% of the Traditional balance. | [x] |
| R-27 | Roth $400 + Traditional $250 a month ($7,800/yr) → limit warning; $7,500 or less → no warning. | [x] |
| R-28 | Investing more than Save → warning; with pay blank, no comparison. | [x] |
| R-29 | Source note mentions the assumption, the $7,500 limit with an IRS link, and the Roth income limits. | [x] |
| R-30 | Balances without an age → "Enter your age…"; retire age ≤ age → asks for a later one. | [x] |
| R-31 | Needs 75% → 46 rice/bean pieces and a caption; 110% → also a shake; 25% → 36 confetti and a bounce; nothing on reload; all pieces gone after 8 seconds. | [x] |
| R-32 | High needs → 🍚+bean badge on Fun; low → 🥳; normal → none. | [x] |
| R-33 | Adding a payable debt shows 🔗💥 beside the debt-free date. | [x] |
| R-34 | Lowering the projection under $1M, then raising it above → badge pops and 💰🏖️ confetti; no pop on reload. | [x] |
| R-35 | No animations off button in the page. With reduced motion turned on in the OS, nothing animates. | [ ] OS setting not tried (T-14) |
| R-36 | On Windows 10 the rain and verdict use `assets/bean.svg` instead of an empty box. | [x] |
| R-37 | The captured PNG is 1200px wide and shows every listed part, including the retirement line when set. | [x] |
| R-38 | Desktop: a `monthly-plan-YYYY-MM-DD.png` download is triggered. Phone: the share sheet opens. | [ ] checked by capturing the link only (T-13) |
| R-39 | Reload keeps every field; Clear all asks first, then resets. | [x] |
| R-40 | Network panel shows only `index.html`, `style.css`, `app.js` and `assets/*`. | [x] |
| R-41 | Colours match the table in `02-design.md`; dark mode uses the dark column. | [x] |
| R-42 | At 375px `document.documentElement.scrollWidth` is 375; at 1280px two columns with a sticky plan. | [x] |
| R-43 | Top bar: money-bag icon, "Simple Monthly Budget", "Clear all"; then the h1 and intro. | [x] |
| R-45 | The tab shows the money-bag favicon. | [x] |
| R-46 | Every input has a name in the accessibility tree; results are in `aria-live` regions; Tab shows focus outlines. | [x] |
| R-47 | `validate_palette.js "#5b6fd0,#2e9a5a" --mode light --surface "#fffdf8"` and `"#7488e0,#46b574" --mode dark --surface "#24211d"` pass. | [x] |
| R-48 | Pages source is `main` / root; the live site loads with no console errors. | [x] |
| R-50 | `LICENSE` is the MIT License with "Copyright (c) 2026 Chris Ghyzel"; the README links to it; GitHub shows "MIT license". | [ ] after push |
| R-51 | Footer has exactly two links, `https://cghyzel.github.io/` and `https://github.com/cghyzel/budget-calculator` (Source), plus the disclaimer and "© 2026 Chris Ghyzel · MIT License". | [x] |
