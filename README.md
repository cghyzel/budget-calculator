# Simple Monthly Budget

A one-page budgeting calculator. Enter your take-home pay, your monthly bills and any debts, and it tells you how much to **save** and how much is **fun money**. It also builds a debt payoff plan, compares your grocery spending with USDA food plans, and projects what your Roth IRA, Traditional IRA and brokerage investing could grow to by retirement.

Plain HTML, CSS and JavaScript: no build step, no dependencies, no tracking. Everything you type stays in your browser (`localStorage`).

**Live:** https://cghyzel.github.io/budget-calculator/

<img src="assets/screenshot.png" width="400" alt="Simple Monthly Budget: a finished plan for $4,000 a month, split into $2,190 for needs, $800 to save and $1,010 for fun.">

## Features

- **Pay in any rhythm:** weekly, every two weeks, monthly or yearly, converted to monthly.
- **Bills & needs:** editable rows, with quick-add chips for common costs.
- **Save vs. fun split:** a recommendation based on the 50/30/20 rule, with a slider to adjust it.
- **Outstanding debts:**
  - shows how long each debt takes on minimum payments alone, and warns when it never pays off;
  - builds a payoff plan using highest interest first or smallest balance first;
  - gives a debt-free date and how much interest you save.
- **Retirement & investing:**
  - a balance and a monthly amount for a Roth IRA, a Traditional IRA and a brokerage account, invested in an S&P 500 index fund;
  - assumes 8% a year by default (editable) and projects each account to your retirement age;
  - shows a growth chart (what you put in vs. growth), the total in today's dollars, monthly income by the 4% rule, and the total after tax on Traditional withdrawals;
  - warns when you go over the 2026 IRA limit ($7,500, or $8,600 at 50+);
  - 🏖️ "Millionaire by…" pops when you pass $1 million.
- **Save as image:** downloads a PNG summary of your plan (on phones, opens the share sheet).
- **Grocery benchmark:** what USDA's Thrifty, Low-cost, Moderate and Liberal food plans expect a household your size to spend, and where you land.
- **Fun animations:**
  - when needs take up 70% or more of your pay, 🍚 and 🫘 rain down the screen (rice and beans mode);
  - when needs are under 50%, you get a confetti burst;
  - when a payoff plan clears all your debt, 🔗💥 pops up.

  They always play, except on devices set to reduce motion (`prefers-reduced-motion`), an accessibility setting.

## How the split is calculated

```
needs    = bills + debt minimum payments
leftover = take-home pay − needs
save     = min( max(20% of pay, 40% of leftover), 70% of leftover )
fun      = leftover − save
```

- When needs are exactly 50% of pay, this gives the classic 50/30/20 split.
- When needs are lower, the extra is split 40% savings, 60% fun.
- When needs are higher, it still aims for 20% savings, but always leaves at least 30% of what's left for fun.

**Debts:** a debt at 8% APR or higher counts as high-interest.

1. Savings first build a $1,000 starter emergency fund.
2. After that, 75% of the save amount goes to high-interest debt.
3. When a debt is paid off, its minimum payment rolls over to the next debt.

## Data

The grocery figures come from [USDA Food Plans: Cost of Food](https://www.fna.usda.gov/research/cnpp/usda-food-plans/cost-food-monthly-reports), October 2026, U.S. average. The calculator averages the male and female figures for each person:

- adults use the 19–50 figures;
- teens use the 12–18 figures;
- kids use the 6–11 figures;
- little kids use the 1–5 figures.

So 2 adults and 2 kids (6–11) match USDA's reference family of four exactly.

It then applies USDA's household-size adjustments:

| Household size | Adjustment |
| --- | --- |
| 1 person | +20% |
| 2 people | +10% |
| 3 people | +5% |
| 5–6 people | −5% |
| 7 or more | −10% |

To update the figures, edit `FOOD_PLANS` in `app.js`.

**Retirement:** growth compounds monthly at the rate that equals the yearly return (8% a year by default). The 8% is an assumption, below the S&P 500's long-run average of about 10% a year before inflation; real returns vary a lot year to year. IRA limits come from the IRS (IR-2025-111); update `IRA_LIMIT` and `IRA_CATCHUP` in `app.js` each year.

## Spec

Every behaviour is written down as a numbered requirement in [`specs/`](specs/): vision, requirements, design, tasks with a decisions log, and a manual check for each requirement.

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

Not financial advice.

Made by [Chris Ghyzel](https://cghyzel.github.io/). Released under the [MIT License](LICENSE).
