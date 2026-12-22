---
title: 'SOL3: turnkey Odoo for solidarity economy organizations'
date: '2025-11-25'
description: 'SOL3 Odoo is a Docker image of Odoo 19 Community Edition meant for cooperatives, NGOs and popular economy organizations. The image includes several modules that these organizations commonly use.'
comment_section_title: 'SOL3 Odoo: a turnkey Odoo image for solidarity economy organizations'
---

The [**SOL3**](https://mueve.org.ar/sol3) program (Soluciones Solidarias de Software Libre) of [Fundación Mueve](https://mueve.org.ar) consists of developing a [Docker image of Odoo 19 Community](https://github.com/Mueve-TEC/soltec-odoo/tree/19.0) that promotes free management software among social and popular economy organizations.

As a software developer at the foundation, my part in this project is mainly the functional analysis and programming of the foundation's own modules included in the image. Among them:

- [**Payment Sipago**](/blog/en/payment-sipago): integration with Banco Credicoop's payment gateway.
- [**Inflation adjustment**](/blog/en/inflation-adjustment): automation of the inflation adjustment journal entries at fiscal year end.
- [**Odoo Union**](/blog/en/odoo-union): modules for labor union management.

<https://www.youtube.com/watch?v=HDkh1kCgNbk>

## The problem

Installing Odoo at an organization without an IT department is a project on its own: you have to add the Argentine localization, pick modules from different repositories, resolve dependencies and repeat it all the same way on every server.

## The solution

A single image that brings together modules from eleven repositories:

- **Argentine localization**, based on ADHOC's, including invoice reading through OCR.
- **Mueve modules** for [labor unions](/blog/en/odoo-union), [Sipago payments](/blog/en/payment-sipago), [inflation adjustment](/blog/en/inflation-adjustment) and website fixes.
- **Community modules** (OCA and Odoo Mates) for bank reconciliation and statements, memberships, reporting and helpdesk.

## What it lets you manage

With Odoo modules, an organization can add what it needs over time:

- **Invoicing and accounting:** electronic invoices with ARCA, supplier expenses, bank reconciliation, general ledger and its own chart of accounts.
- **Sales:** point of sale, quotations, orders and a web store with several electronic payment methods.
- **Inventory:** stock across several warehouses, price updates through imports and replenishment alerts.

## My code contributions

### Electronic invoicing with ARCA

The image's [Argentine localization](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0) builds on the work of [Ingeniería ADHOC](https://github.com/ingadhoc). I fixed and improved its electronic invoicing and point of sale modules:

- **Invoices rejected by ARCA.** I fixed errors in the authorization request: service dates, invoices with several VAT rates and point of sale orders that were sent with zero amounts.
- **Recipient's VAT status.** It is validated and sent as regulation RG 5616 requires, with a clear message when it is missing.
- **Checks before authorizing.** An authorization code (CAE) cannot be undone, so before requesting one the module checks that Odoo's numbering matches ARCA's.
- **Point of sale.** The invoice-by-default setting is respected and refunds are linked to their electronic invoice.
- **Diagnostics.** ARCA rejections are recorded so they can be reviewed.

These changes rely on tests that simulate ARCA's responses: the three invoicing modules add up to **50 tests**.

### Inflation adjustment

I built the [module](/blog/en/inflation-adjustment) for Odoo 16 and ported it up to Odoo 19. It generates the journal entry made at fiscal year end, with a preview before posting.

### Labor unions and online payments

I wrote most of the code of [Odoo Union](/blog/en/odoo-union), and I built [Payment Sipago](/blog/en/payment-sipago) from scratch.

## Image features

- **Controlled versions.** Each repository is a git submodule, so you know which revision of each one was used.
- **Automatic module assembly.** A script detects every Odoo module by its `__manifest__.py` file, however the repository is organized, warns when two share a name and removes the ones that no longer exist.
- **Clean image.** Documentation and development configuration files are left out.
- **Selective updates.** Our own modules can be updated with a script, without moving third-party ones.

## How to try it

```bash
git clone --recursive -b 19.0 https://github.com/Mueve-TEC/soltec-odoo.git
cd soltec-odoo
./build.sh
cd testing
docker compose up -d
```

The last step starts Odoo and PostgreSQL, with persistent data and the database password loaded as a secret. Before running it, check in `docker-compose.yml` that the image version matches the one you built.

## Links

**[Image repository](https://github.com/Mueve-TEC/soltec-odoo/tree/19.0)**

**[Image on Docker Hub](https://hub.docker.com/r/muevetec/soltec-odoo)**

**[SOL3 program](https://mueve.org.ar/sol3)**
