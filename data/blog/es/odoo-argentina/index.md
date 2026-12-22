---
title: 'Odoo Argentina: la localización argentina en Odoo 19'
date: '2026-10-10'
description: 'Cómo está armado el repositorio de la localización argentina para Odoo 19 Community y qué implicó pasar de Odoo 16 a 19.'
comment_section_title: 'Odoo Argentina: bringing the Argentine localization to Odoo 19'
---

[**Odoo Argentina**](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0) es el repositorio de la [Fundación Mueve](https://mueve.org.ar) que reúne lo necesario para usar Odoo 19 Community en Argentina: facturación electrónica con ARCA, impuestos, pagos, cheques, conciliación bancaria y ajuste por inflación, en más de 40 módulos. Armé el repositorio, hice el paso desde Odoo 16 y me ocupo de las correcciones.

## Cómo se compone

```text
odoo-argentina/
├── adhoc-modules/     módulos de Ing ADHOC, como git subtrees
├── mueve-modules/     módulos que sumamos en Mueve
└── scripts/           actualización desde los repositorios de origen
```

En `adhoc-modules/` hay cinco repositorios de [Ing ADHOC](https://github.com/ingadhoc), que viene desarrollando esta localización hace años:

- **odoo-argentina:** impuestos y ajustes propios del país.
- **odoo-argentina-ce:** facturación electrónica y punto de venta.
- **account-payment:** pagos, recibos, cajas y cheques.
- **account-financial-tools:** herramientas contables.
- **account-invoicing:** extensiones de facturación.

En `mueve-modules/` están el [ajuste por inflación](/blog/es/inflation-adjustment), que desarrollé, y los módulos de conciliación bancaria de ERP Heritage.

## Por qué subtrees

Con **git subtrees** el código de terceros vive dentro del repositorio: un solo `git clone` trae todo, se puede corregir un módulo en el momento y cada cambio queda en el mismo historial. Actualizar desde ADHOC es correr `scripts/pull-upstream.sh` para el repositorio que corresponda.

Las correcciones locales sobre esos módulos llevan el prefijo `[FIX-adhoc]`, así se pueden auditar antes de actualizar:

```bash
git log --grep='^\[FIX-adhoc\]' --name-only -- adhoc-modules/
```

## De Odoo 16 a 19

La [versión 16](/blog/es/odoo-argentina-16) partía de una cadena de forks: A2 Systems sobre Moldeo Interactive, y este sobre Ing ADHOC. Todos los módulos convivían en un único árbol y no había una forma simple de traer las mejoras del origen. En lugar de portar ese código, cambiamos la base para partir directamente de ADHOC.

1. **Nueva estructura, en Odoo 18.** Reemplacé los módulos anteriores por los de ADHOC como subtrees y porté el ajuste por inflación.
2. **Paso a Odoo 19.** Volví a importar los repositorios en su rama 19. Para la facturación electrónica tomé la [migración en curso de adhoc-dev](https://github.com/ingadhoc/odoo-argentina-ce/pull/92), que renombra los módulos y se comunica con ARCA mediante `zeep`.
3. **Adaptar lo propio.** El ajuste por inflación necesitó cambios en vistas, consultas y campos que Odoo 19 quitó o modificó.
4. **Estabilizar la facturación.** Corregí comprobantes que ARCA rechazaba, envié la condición de IVA del receptor que exige la RG 5616, agregué controles de numeración antes de pedir el CAE y arreglé la facturación del punto de venta.

Con `zeep` también cambió cómo se atienden las exigencias nuevas de ARCA. En la 16, sumar la condición de IVA del receptor obligó a [forkear la librería pyafipws](/blog/es/odoo-argentina-16); ahora los pedidos se arman en los propios módulos y se corrigen ahí.

Los tres módulos de facturación electrónica suman **50 tests**, que simulan las respuestas de ARCA.

## Links

**[Repositorio de Odoo Argentina](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0)**

**[Localización de Ing ADHOC](https://github.com/ingadhoc/odoo-argentina)**
