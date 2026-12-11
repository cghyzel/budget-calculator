# 00 — Vision: Simple Monthly Budget

## Problem
A friend wanted a simple way to answer one question: "After my bills, how much should I save and how much can I
spend on fun?" Budgeting apps want bank logins and categories for every purchase; spreadsheets need setting up.
Neither gives a quick, friendly answer.

## Idea
A one-page calculator at **https://cghyzel.github.io/budget-calculator/**. Type in take-home pay, monthly bills
and debts; it splits what's left into **Save** and **Fun**, with a payoff plan for debts, a check of grocery
spending against USDA food plans, and a projection of retirement investing. It should be a little silly
(rice and beans rain down when the budget is tight) so it's fun to use, and it doubles as a portfolio project.

## Who it's for
- The friend who asked for it, and people like them: earning a paycheck, paying rent, wondering what's left.
- Visitors to Chris's portfolio, as an example of a small, finished, well-specified web app.

## Goals
1. **Quick answer:** pay and bills in, Save vs. Fun out, updating as you type.
2. **Private:** everything stays in the browser. No accounts, no server, no tracking.
3. **Zero build:** plain HTML, CSS and JavaScript served as-is by GitHub Pages.
4. **Consistent look:** same design system as https://cghyzel.github.io/, light and dark.
5. **Fun:** animations that react to how tight the budget is.
6. **Decisions written down:** every behaviour is a numbered requirement (`01-requirements.md`) with a manual
   check (`manual-checks.md`); every choice is logged in `03-tasks.md`.

## Non-goals
- Financial advice. It's a rule-of-thumb calculator and says so.
- Bank connections, transaction tracking or categories for every purchase.
- Accounts, sync between devices, or any server-side code.
- Exact tax calculations (taxes are approximate where they appear at all).
- A JavaScript framework, package manager or build step.
