---
title: 'SOL3: turnkey Odoo for solidarity economy organizations'
date: '2025-11-25'
description: 'SOL3 Odoo is a Docker image of Odoo 19 Community Edition meant for cooperatives, NGOs and popular economy organizations. The image includes several modules that these organizations commonly use.'
comment_section_title: 'SOL3 Odoo: a turnkey Odoo image for solidarity economy organizations'
---

The [**SOL3**](https://mueve.org.ar/sol3) program (Soluciones Solidarias de Software Libre) of [Fundación Mueve](https://mueve.org.ar) consists of developing a [Docker image of Odoo 19 Community](https://github.com/Mueve-TEC/soltec-odoo/tree/19.0) that promotes free management software among social and popular economy organizations.

<https://www.youtube.com/watch?v=HDkh1kCgNbk>

As a software developer at the foundation, my part in this project is mainly the functional analysis and programming of the foundation's own modules included in the image. Among them:

- [**Payment Sipago**](/blog/en/payment-sipago): integration with Banco Credicoop's payment gateway.
- [**Inflation adjustment**](/blog/en/inflation-adjustment): automation of the inflation adjustment journal entries at fiscal year end.
- [**Odoo Union**](/blog/en/odoo-union): modules for labor union management.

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

### Using the published image

The quickest way is to start from the [published image](https://hub.docker.com/r/muevetec/soltec-odoo), without cloning the repository. It takes four files in the same folder.

`Dockerfile`:

```dockerfile
FROM muevetec/soltec-odoo:19.0.12-dev

COPY odoo.conf /etc/odoo/odoo.conf

# Your own modules can be added here:
# COPY --chown=odoo:odoo ./my-modules /mnt/extra-addons/
```

This file sets the database manager password, which you should always change:

```ini
[options]
addons_path = /mnt/extra-addons,/usr/lib/python3/dist-packages/odoo/addons
data_dir = /var/lib/odoo
admin_passwd = change-to-a-strong-password
```

`docker-compose.yml`:

```yaml
services:
  web:
    build: .
    depends_on:
      - db
    ports:
      - '8069:8069'
    environment:
      - HOST=db
      - USER=odoo
      - PASSWORD_FILE=/run/secrets/postgresql_password
    volumes:
      - odoo-data:/var/lib/odoo
    secrets:
      - postgresql_password

  db:
    image: postgres:16
    environment:
      - POSTGRES_DB=postgres
      - POSTGRES_USER=odoo
      - POSTGRES_PASSWORD_FILE=/run/secrets/postgresql_password
      - PGDATA=/var/lib/postgresql/data/pgdata
    volumes:
      - db-data:/var/lib/postgresql/data/pgdata
    secrets:
      - postgresql_password

volumes:
  odoo-data:
  db-data:

secrets:
  postgresql_password:
    file: ./odoo_pg_pass
```

Finally, an `odoo_pg_pass` file with the PostgreSQL password, and start everything:

```bash
echo 'change-to-a-strong-password' > odoo_pg_pass
docker compose up -d --build
```

Odoo is then available at `http://localhost:8069`.

### Building it from source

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
