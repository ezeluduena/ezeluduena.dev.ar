---
title: 'Automating inflation adjustment in Odoo'
date: '2026-10-25'
description: 'We built an Odoo Community module (16 and 19) that generates the inflation adjustment entry Argentine regulations require at fiscal year end. It separates monetary from non-monetary accounts, computes RECPAM and lets users review a preview before posting. This post covers the accounting concepts behind it and the implementation decisions.'
comment_section_title: 'Automating inflation adjustment in Odoo'
---

## About this module

The [**Argentina - Inflation Adjustment**](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0/mueve-modules/l10n_ar_inflation_adjustment) module is a solution built for Odoo Community that automates the inflation adjustment process required by Argentine regulations. It is also available for [**Odoo 16**](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0/l10n_ar_inflation_adjustment).

In practice, that means posting adjustment entries at fiscal year end to restate the historical values required. Doing it by hand is tedious and error-prone: many accounts, many periods and one adjustment factor per month.

## A bit more about the accounting

This process requires understanding the following concepts:

- **Monetary items**: represent currency or rights and obligations in currency (cash, banks, receivables, payables). They are not adjusted, because they are already expressed in closing currency.
- **Non-monetary items**: property, plant and equipment, permanent investments, intangibles, inventories, equity and results. These are adjusted.

The counterpart of the adjustment is **RECPAM**: the result from exposure to changes in the purchasing power of the currency. This account represents the gain or loss from holding monetary assets and liabilities during an inflationary period.

## How we modeled it in Odoo

Instead of adding a new field to every account, we used an accounting **tag**: `"No Monetaria (Ajustable por Inflación)"`. The account's "Inflation Adjustable" field derives from that tag, and if the tag does not exist, the account type is used as a fallback.

That choice has a concrete advantage: the chart of accounts can be configured with bulk server actions. The module includes actions to assign the tag to selected accounts, assign it to every account in the company or remove it.

Also, if the `l10n_ar_ux` module is installed, we reuse its `l10n_ar_ux.no_monetaria_tag` tag as a fallback.

## Indexes and the wizard

The module ships the **indexes from January 2013 to March 2026**, with monthly and year-over-year variation already computed, which are required for the inflation adjustment calculation. These were taken from the [Argentine Federation of Professional Councils in Economic Sciences (FACPCE) page](https://www.facpce.org.ar/indices-facpce/), where indexes for future periods can also be downloaded.

The workflow looks like this:

1. Choose the fiscal period (date from and to), the journal and the RECPAM account.
2. Indicate whether closing or opening entries should be excluded from the calculation.
3. Check the opening and closing indexes and the resulting adjustment factor.
4. Request a **preview** of the adjustment lines.
5. Only then generate the accounting entry.

The preview was an important design decision: a badly generated adjustment entry is hard to undo and affects the closing. Being able to review the lines before posting changes the user experience entirely.

## Scope and limits

The module:

- Supports Odoo 19 Community and [Odoo 16](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0/l10n_ar_inflation_adjustment), and depends only on `account` and `l10n_ar`. No Enterprise required.
- Computes the adjustment of opening balances and of period movements.
- Detects missing indexes and warns before confirmation.
- Restricts index editing and the wizard to the accounting administration group, while read access remains available to accounting users.

Notes:

- Bundled indexes go up to March 2026; later periods must be entered manually.
- In the Odoo 16 version, bundled indexes go up to September 2025.
- The calculation follows Argentine accounting standards but **does not replace a professional review of the closing**. The tool is a helper for the accountant, not a substitute.

## Links

**[Inflation Adjustment module for Odoo 19](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0/mueve-modules/l10n_ar_inflation_adjustment)**

**[Inflation Adjustment module for Odoo 16](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0/l10n_ar_inflation_adjustment)**

**[Odoo Argentina repository](https://github.com/Mueve-TEC/odoo-argentina)**
