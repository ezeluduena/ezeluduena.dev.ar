---
title: 'Odoo Argentina: the Argentine localization on Odoo 19'
date: '2026-10-10'
description: 'How the repository of the Argentine localization for Odoo 19 Community is organized and what moving from Odoo 16 to 19 involved.'
comment_section_title: 'Odoo Argentina: bringing the Argentine localization to Odoo 19'
---

[**Odoo Argentina**](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0) is the [Fundación Mueve](https://mueve.org.ar) repository that gathers what is needed to use Odoo 19 Community in Argentina: electronic invoicing with ARCA, taxes, payments, checks, bank reconciliation and inflation adjustment, in more than 40 modules. I put the repository together, did the move from Odoo 16 and take care of the fixes.

## How it is organized

```text
odoo-argentina/
├── adhoc-modules/     Ing ADHOC modules, as git subtrees
├── mueve-modules/     modules we added at Mueve
└── scripts/           updates from the source repositories
```

`adhoc-modules/` holds five repositories from [Ing ADHOC](https://github.com/ingadhoc), which has been developing this localization for years:

- **odoo-argentina:** taxes and country-specific adjustments.
- **odoo-argentina-ce:** electronic invoicing and point of sale.
- **account-payment:** payments, receipts, cash boxes and checks.
- **account-financial-tools:** accounting tools.
- **account-invoicing:** invoicing extensions.

`mueve-modules/` contains the [inflation adjustment](/blog/en/inflation-adjustment) module, which I built, and ERP Heritage's bank reconciliation modules.

## Why subtrees

With **git subtrees**, third-party code lives inside the repository: a single `git clone` brings everything, a module can be fixed right away and every change stays in the same history. Updating from ADHOC means running `scripts/pull-upstream.sh` for the relevant repository.

Local fixes to those modules carry the `[FIX-adhoc]` prefix, so they can be audited before updating:

```bash
git log --grep='^\[FIX-adhoc\]' --name-only -- adhoc-modules/
```

## From Odoo 16 to 19

[Version 16](/blog/en/odoo-argentina-16) started from a chain of forks: A2 Systems on top of Moldeo Interactive, and that one on top of Ing ADHOC. All the modules lived in a single tree and there was no simple way to bring in improvements from the source. Instead of porting that code, we changed the base to start directly from ADHOC.

1. **New structure, on Odoo 18.** I replaced the previous modules with ADHOC's as subtrees and ported the inflation adjustment.
2. **Move to Odoo 19.** I imported the repositories again from their 19 branches. For electronic invoicing I took [adhoc-dev's ongoing migration](https://github.com/ingadhoc/odoo-argentina-ce/pull/92), which renames the modules and talks to ARCA through `zeep`.
3. **Adapting our own code.** The inflation adjustment needed changes to views, queries and fields that Odoo 19 removed or modified.
4. **Stabilizing invoicing.** I fixed invoices that ARCA rejected, sent the recipient's VAT status required by regulation RG 5616, added numbering checks before requesting the authorization code (CAE) and fixed point of sale invoicing.

`zeep` also changed how new ARCA requirements are handled. In version 16, adding the recipient's VAT status meant [forking the pyafipws library](/blog/en/odoo-argentina-16); now the requests are built in the modules themselves and fixed there.

The three electronic invoicing modules add up to **50 tests**, which simulate ARCA's responses.

## Links

**[Odoo Argentina repository](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0)**

**[Ing ADHOC localization](https://github.com/ingadhoc/odoo-argentina)**
