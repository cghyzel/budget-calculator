# 01 — Requirements

Written in EARS form. Each requirement has a stable ID; `manual-checks.md` has one check per ID.
Do not renumber or reuse IDs. To retire one, delete it and add a new ID; the decisions log in `03-tasks.md`
says what changed and why. Requirements are listed in ID order within each section, so gaps in the numbers are
retired IDs.

Keywords: **THE APP SHALL** (always), **WHEN** (event), **WHILE** (state), **IF … THEN** (unwanted case).
Constants and formulas referred to here are in `02-design.md`.

## Pay & bills
- **R-01** THE APP SHALL take a take-home pay amount and how often it's paid (weekly, every 2 weeks, monthly,
  yearly), convert it to a monthly figure, and show "That's about $X a month" when the frequency isn't monthly.
- **R-02** THE APP SHALL take an "Already in savings" amount.
- **R-03** THE APP SHALL list monthly bills as editable rows (name, amount, remove), prefilled with Rent, Groceries,
  Utilities, Water, Phone & internet, Transportation and Insurance with blank amounts, with an "Add expense" button
  and quick-add chips (Car payment, Gas, Subscriptions, Childcare, Pets, Gym, Medical), and show the bills total.
- **R-04** THE APP SHALL accept money typed as `1200`, `1,200` or `$1,200`, and format it with thousands
  separators when the field loses focus.

## The monthly plan
- **R-05** THE APP SHALL count as **needs** the bills total plus the minimum payments of debts that have a balance.
- **R-06** THE APP SHALL recommend a **Save** amount from pay and leftover (pay − needs) with the formula in
  `02-design.md`, and make **Fun** the rest of the leftover.
- **R-07** THE APP SHALL offer a slider for the share of leftover that goes to savings, starting at the
  recommended share, with "Reset to recommended" shown once it's moved.
- **R-08** IF needs are equal to or more than pay, THEN THE APP SHALL show Save and Fun as $0, hide the slider,
  and say how much short the budget is each month and which bill is biggest.
- **R-09** THE APP SHALL show Needs, Save and Fun as large numbers with their share of pay, and Fun as a weekly
  figure too.
- **R-10** THE APP SHALL show a bar of pay split into needs, save and fun, with dashed markers at the 50% and 70%
  points of the 50/30/20 rule; WHILE over budget, the bar is all needs, in red.
- **R-11** THE APP SHALL show a one-line verdict for the budget's band (over budget, high, normal, low; bands in
  `02-design.md`).
- **R-12** THE APP SHALL show notes: needs vs. the 50% guideline; time to a 3-months-of-needs emergency fund;
  debt minimums; the debt-free date; investing projection; and the fun amount.
- **R-13** WHEN no take-home pay is entered, THE APP SHALL show a prompt to enter it instead of a plan.

## Debts
- **R-14** THE APP SHALL list debts as editable rows: name, balance, interest rate (APR) and minimum payment,
  with "Add debt" and remove buttons.
- **R-15** THE APP SHALL show for each debt how long it takes and how much interest it costs on minimum payments
  alone; IF the minimum doesn't cover the monthly interest, THEN it shows "Never" and a warning naming the debt.
- **R-16** THE APP SHALL split the Save amount between savings and extra debt payments by the payoff rules in
  `02-design.md`, and show the split (or, before the starter fund is reached, how long until it is).
- **R-17** THE APP SHALL let the user choose where extra payments go first: highest interest or smallest balance.
- **R-18** THE APP SHALL show the plan's debt-free month, its total interest, and the interest saved compared
  with paying only minimums; IF the plan doesn't finish within 50 years, THEN it says so instead.

## Groceries
- **R-19** THE APP SHALL take household counts: adults (19+), teens (12–18), kids (6–11), little kids (1–5).
- **R-20** THE APP SHALL show the expected monthly grocery cost for that household on USDA's Thrifty, Low-cost,
  Moderate and Liberal food plans, using the figures and household-size adjustments in `02-design.md`, and cite
  the USDA report and month.
- **R-21** THE APP SHALL compare the user's grocery spending (bills whose name contains "grocer" or "food") with
  the four plans on a scale and in words.

## Retirement & investing
- **R-22** THE APP SHALL take age, retirement age (default 65), expected yearly return (default 8%) and tax rate
  in retirement for Traditional IRA withdrawals (default 12%).
- **R-23** THE APP SHALL take a current balance and a monthly amount for three accounts: Roth IRA, Traditional
  IRA and Brokerage.
- **R-24** THE APP SHALL project each account to retirement age with monthly compounding and show the total, and
  a table of what was put in, growth and the final amount per account.
- **R-25** THE APP SHALL chart the projection by age as a stacked area (put in, growth) with a legend, labels at
  the right end, a hover crosshair and tooltip, and a "Show as a table" view.
- **R-26** THE APP SHALL show the total in today's dollars (3% inflation), monthly income by the 4% rule, and the
  total after tax on Traditional IRA withdrawals.
- **R-27** IF IRA contributions (Roth + Traditional) exceed the yearly IRA limit for the user's age, THEN THE APP
  SHALL warn and suggest the brokerage account for the rest.
- **R-28** THE APP SHALL compare monthly investing with the Save amount and warn IF it's more; it makes no
  comparison while no pay is entered.
- **R-29** THE APP SHALL say that the return is an assumption and give the IRA limit and Roth income limits, with
  a link to the IRS source.
- **R-30** WHEN age is missing, or retirement age isn't later than age, THEN THE APP SHALL ask for it instead of
  projecting.

## Fun
- **R-31** WHEN the budget moves into a new band (after the user stops typing for 600 ms), THE APP SHALL animate:
  high or over budget → 🍚 and beans rain down and pile up, with a caption; over budget also shakes the results
  card; low → a confetti burst from the Fun number, which bounces; normal → a nodding 🙂. Nothing animates on
  first load.
- **R-32** WHILE needs are high or over budget, THE APP SHALL show a wobbling 🍚+beans badge on the Fun number;
  WHILE needs are low, a 🥳 badge.
- **R-33** WHEN a debt plan first reaches a debt-free date, THE APP SHALL pop a 🔗💥 beside it.
- **R-34** WHEN the retirement projection first reaches $1,000,000, THE APP SHALL show a "Millionaire by <age> 🏖️"
  badge that pops, with a 💰🏖️ confetti burst.
- **R-35** WHILE the device asks for reduced motion, THE APP SHALL play no animations; otherwise they always
  play (there is no off switch).
- **R-36** IF the device can't draw the 🫘 beans emoji, THEN THE APP SHALL use a drawn bean image instead.

## Save as image
- **R-37** WHEN "Save as image" is pressed, THE APP SHALL draw a PNG of the plan: title bar with icon and date,
  pay, Needs/Save/Fun, the bar, the verdict, the savings split, debt-free date and retirement line when present,
  the bills (with debt minimums) and total, and the site address with "not financial advice".
- **R-38** WHEN the device has a touch screen and can share files, THE APP SHALL open the share sheet; otherwise
  it SHALL download `monthly-plan-YYYY-MM-DD.png`.

## Data & privacy
- **R-39** THE APP SHALL save everything typed in the browser's `localStorage` and restore it on the next visit;
  "Clear all" resets everything after a confirmation.
- **R-40** THE APP SHALL make no network requests except for its own files: no analytics, cookies, fonts or
  third-party scripts.

## Layout & look
- **R-41** THE APP SHALL use the design system of https://cghyzel.github.io/ (palette, type, top bar, cards,
  pills, footer; values in `02-design.md`), with a dark palette WHILE the system prefers dark.
- **R-42** WHILE the viewport is 375px wide, THE APP SHALL show everything without horizontal scrolling; WHILE it
  is at least 960px wide, inputs and the plan sit in two columns and the plan stays in view while scrolling.
- **R-43** THE APP SHALL show a top bar with the money-bag icon and "Simple Monthly Budget" plus a "Clear all"
  pill, then the page title and a one-line intro.
- **R-45** THE APP SHALL use the money-bag icon (gold bag with a $ on a red background) as its favicon.


- **R-51** THE APP SHALL end with a footer holding a "Chris Ghyzel" button linking to https://cghyzel.github.io/,
  a one-line disclaimer, and "© <year> Chris Ghyzel · MIT License · Source", where Source links to
  https://github.com/cghyzel/budget-calculator. These are the footer's only two links.

## Accessibility
- **R-46** THE APP SHALL give every input an accessible name, announce result changes (`aria-live`), and show a
  visible focus outline.
- **R-47** THE APP SHALL use chart colours that pass the colour-blindness checks in `02-design.md`, and never rely
  on colour alone (legend, labels, table).

## Hosting
- **R-48** THE APP SHALL be served by GitHub Pages from the `main` branch root of `cghyzel/budget-calculator`,
  with no build step.
- **R-50** THE REPO SHALL carry the MIT License in `LICENSE`, and the README SHALL say so.
