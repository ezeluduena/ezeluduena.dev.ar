---
title: 'Odoo Argentina 16: facturación electrónica desde el punto de venta'
date: '2025-12-20'
description: 'Trabajé sobre una localización argentina para Odoo 16 Community: facturación electrónica desde el punto de venta, correcciones en comprobantes y retenciones, y un módulo nuevo de ajuste por inflación.'
comment_section_title: 'Odoo Argentina 16: electronic invoicing from the point of sale'
---

[**Odoo Argentina**](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0) es la localización que usamos en la [Fundación Mueve](https://mueve.org.ar) para que Odoo 16 Community pueda operar en Argentina.

La rama 16.0 parte del repositorio de [A2 Systems](https://github.com/a2systems/odoo-argentina/tree/16.0), que es un fork del de [Moldeo Interactive](https://github.com/ctmil/odoo-argentina), a su vez un fork del [repositorio original de Ing ADHOC](https://github.com/ingadhoc/odoo-argentina). Sobre esa base ya había mucho trabajo hecho, en buena parte de Gustavo Orrillo.

## El problema

Odoo Community no trae lo necesario para facturar en Argentina. Hace falta autorizar los comprobantes en ARCA (ex AFIP) y manejar percepciones, retenciones, cheques y recibos con varios medios de pago. La base que teníamos cubría buena parte, pero había que ponerla a punto para el uso diario y para las exigencias nuevas de ARCA.

## Lo que hice

- **Facturación electrónica desde el punto de venta.** Las ventas de mostrador pueden generar su factura electrónica sin pasar por el módulo contable.
- **Condición de IVA del receptor.** Se envía a ARCA junto con cada comprobante, con una versión corregida de la librería pyafipws (más abajo). Si falta el dato en el contacto, el error dice qué completar y dónde.
- **Facturación de varios comprobantes juntos.** Corregí un error que impedía confirmar más de una factura a la vez.
- **Retenciones.** Corregí una falla en los recibos que impedía aplicarlas.
- **Ajuste por inflación.** Sumé un [módulo nuevo](/blog/es/inflation-adjustment) que genera el asiento de ajuste al cierre del ejercicio.

## El problema con pyafipws

La localización habla con los web services de ARCA a través de [pyafipws](https://github.com/reingart/pyafipws), una librería de Python creada por Mariano Reingart. Cuando ARCA empezó a exigir la condición frente al IVA del receptor (RG 5616), la versión que instalábamos no contemplaba ese dato: la localización intentaba enviarlo y la librería no tenía dónde recibirlo.

Para resolverlo forkeamos la librería en [Mueve-TEC/pyafipws (rama py3k)](https://github.com/Mueve-TEC/pyafipws/tree/py3k) e integramos la corrección que había hecho [Serfe](https://github.com/Serfe-com/pyafipws), que agrega la condición de IVA del receptor y los códigos de actividad a los comprobantes. Con el fork propio, la localización instala siempre una versión que sabemos que funciona.

## Material que nos ayudó

El [blog de Moldeo Interactive](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6), con los artículos de Gustavo Orrillo, fue de mucha ayuda para usar Odoo Community en Argentina. Algunos de ellos:

- [Instalación de la localización argentina para Odoo 13 Community](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/instructivo-para-instalacion-de-localizacion-argentina-para-odoo-13-community-5001)
- [Quiero usar la factura electrónica argentina con Odoo, ¿qué hago?](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/quiero-usar-la-factura-electronica-argentina-con-odoo-que-hago-5107)
- [Qué hacer ante un TypeError al conectarse a AFIP](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/que-hacer-cuando-al-intentar-conectarme-a-afip-obtengo-un-typeerror-memoryview-a-bytes-like-object-is-required-not-str-4880)
- [Comprendiendo cómo Odoo funciona en Argentina: l10n_latam_base](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/comprendiendo-como-odoo-funciona-en-argentina-modulo-l10n-latam-base-4569)
- [Módulo l10n_latam_invoice_document](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/modulo-l10n-latam-invoice-document-4568)
- [Cuentas contables: cómo se configuran y migran](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/cuentas-contables-como-se-configuran-y-migran-4563)
- [Cargando el padrón de percepciones y retenciones](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/cargando-el-padron-de-percepciones-retenciones-en-odoo-usando-el-comando-copy-4556)
- [Por qué cada consultora debe mantener su localización argentina](https://odoo.moldeointeractive.com/blog/moldeo-interactive-6/porque-cada-consultora-debe-mantener-su-localizacion-argentina-4565)

También nos sirvió el [blog de A2 Systems](https://a2systems.co/blog/blog-2), de donde salió nuestra base:

- [Instalación de la localización argentina en Odoo 16 (Andrés Dawidowicz)](https://a2systems.co/blog/blog-2/instalacion-de-la-localizacion-argentina-odoo16-5)
- [¡Socorro! Mis facturas no están sincronizadas con las de AFIP](https://a2systems.co/blog/blog-2/socorro-mis-facturas-no-estan-sincronizadas-con-las-facturas-de-afip-152)
- [Conciliación bancaria en Odoo 16 CE con el módulo de Odoo Mates](https://a2systems.co/blog/blog-2/conciliacion-bancaria-en-odoo-16ce-con-el-modulo-de-odoomates-173)
- [Punto de venta, ¿con o sin controlador fiscal?](https://a2systems.co/blog/blog-2/punto-de-venta-con-o-sin-controlador-fiscal-299)
- [Migrando una localización argentina a Odoo 18 CE: facturación electrónica](https://a2systems.co/blog/blog-2/migrando-una-localizacion-argentina-a-odoo-18-ce-facturacion-electronica-267)

## Links

**[Repositorio, rama 16.0](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0)**

**[La localización en Odoo 19](/blog/es/odoo-argentina)**
