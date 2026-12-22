---
title: 'Odoo Argentina 16: electronic invoicing from the point of sale'
date: '2025-12-20'
description: 'I worked on an Argentine localization for Odoo 16 Community: electronic invoicing from the point of sale, fixes for invoices and tax withholdings, and a new inflation adjustment module.'
comment_section_title: 'Odoo Argentina 16: electronic invoicing from the point of sale'
---

[**Odoo Argentina**](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0) is the localization we use at [Fundación Mueve](https://mueve.org.ar) so that Odoo 16 Community can operate in Argentina.

The 16.0 branch starts from [A2 Systems' repository](https://github.com/a2systems/odoo-argentina/tree/16.0), a fork of [Moldeo Interactive's](https://github.com/ctmil/odoo-argentina), which is in turn a fork of [Ing ADHOC's original repository](https://github.com/ingadhoc/odoo-argentina). There was already a lot of work on that base, much of it by Gustavo Orrillo.

## The problem

Odoo Community does not include what is needed to invoice in Argentina. Invoices have to be authorized by ARCA (formerly AFIP), and you need to handle perceptions, withholdings, checks and receipts with several payment methods. The base we had covered a good part of it, but it had to be tuned for daily use and for ARCA's new requirements.

## What I did

- **Electronic invoicing from the point of sale.** Over-the-counter sales can generate their electronic invoice without going through the accounting app.
- **Recipient's VAT status.** It is sent to ARCA with every invoice, using a fixed version of the pyafipws library (see below). If the contact is missing that data, the error says what to fill in and where.
- **Posting several invoices at once.** I fixed an error that prevented confirming more than one invoice at a time.
- **Withholdings.** I fixed a failure in receipts that prevented applying them.
- **Inflation adjustment.** I added a [new module](/blog/en/inflation-adjustment) that generates the adjustment entry at fiscal year end.

## The pyafipws problem

The localization talks to ARCA's web services through [pyafipws](https://github.com/reingart/pyafipws), a Python library created by Mariano Reingart. When ARCA started requiring the recipient's VAT status (regulation RG 5616), the version we installed did not support it: the localization tried to send it and the library had nowhere to receive it.

To solve it we forked the library into [Mueve-TEC/pyafipws (py3k branch)](https://github.com/Mueve-TEC/pyafipws/tree/py3k) and integrated the fix made by [Serfe](https://github.com/Serfe-com/pyafipws), which adds the recipient's VAT status and the activity codes to invoices. With our own fork, the localization always installs a version we know works.

## Material that helped us

[Moldeo Interactive's blog](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6), with Gustavo Orrillo's articles, was a great help for using Odoo Community in Argentina. Some of them (in Spanish):

- [Instalación de la localización argentina para Odoo 13 Community](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/instructivo-para-instalacion-de-localizacion-argentina-para-odoo-13-community-5001)
- [Quiero usar la factura electrónica argentina con Odoo, ¿qué hago?](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/quiero-usar-la-factura-electronica-argentina-con-odoo-que-hago-5107)
- [Qué hacer ante un TypeError al conectarse a AFIP](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/que-hacer-cuando-al-intentar-conectarme-a-afip-obtengo-un-typeerror-memoryview-a-bytes-like-object-is-required-not-str-4880)
- [Comprendiendo cómo Odoo funciona en Argentina: l10n_latam_base](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/comprendiendo-como-odoo-funciona-en-argentina-modulo-l10n-latam-base-4569)
- [Módulo l10n_latam_invoice_document](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/modulo-l10n-latam-invoice-document-4568)
- [Cuentas contables: cómo se configuran y migran](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/cuentas-contables-como-se-configuran-y-migran-4563)
- [Cargando el padrón de percepciones y retenciones](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/cargando-el-padron-de-percepciones-retenciones-en-odoo-usando-el-comando-copy-4556)
- [Por qué cada consultora debe mantener su localización argentina](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/porque-cada-consultora-debe-mantener-su-localizacion-argentina-4565)

[A2 Systems' blog](https://a2systems.co/blog/blog-2), the source of our base, also helped us (in Spanish):

- [Instalación de la localización argentina en Odoo 16 (Andrés Dawidowicz)](https://a2systems.co/blog/blog-2/instalacion-de-la-localizacion-argentina-odoo16-5)
- [¡Socorro! Mis facturas no están sincronizadas con las de AFIP](https://a2systems.co/blog/blog-2/socorro-mis-facturas-no-estan-sincronizadas-con-las-facturas-de-afip-152)
- [Conciliación bancaria en Odoo 16 CE con el módulo de Odoo Mates](https://a2systems.co/blog/blog-2/conciliacion-bancaria-en-odoo-16ce-con-el-modulo-de-odoomates-173)
- [Punto de venta, ¿con o sin controlador fiscal?](https://a2systems.co/blog/blog-2/punto-de-venta-con-o-sin-controlador-fiscal-299)
- [Migrando una localización argentina a Odoo 18 CE: facturación electrónica](https://a2systems.co/blog/blog-2/migrando-una-localizacion-argentina-a-odoo-18-ce-facturacion-electronica-267)

## Links

**[Repository, 16.0 branch](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0)**

**[The localization on Odoo 19](/blog/en/odoo-argentina)**
