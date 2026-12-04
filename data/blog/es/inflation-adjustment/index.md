---
title: 'Automatización del ajuste por inflación en Odoo'
date: '2026-10-25'
description: 'Desarrollamos un módulo de Odoo Community (16 y 19) para generar el asiento de ajuste por inflación que exige la normativa argentina al cierre del ejercicio. Distingue cuentas monetarias de no monetarias, calcula RECPAM y permite revisar la vista previa antes de contabilizar. Cuento las reglas contables detrás y las decisiones de implementación.'
comment_section_title: 'Automating inflation adjustment in Odoo'
---

## Sobre este módulo

El módulo [**Argentina - Ajuste por Inflación**](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0/mueve-modules/l10n_ar_inflation_adjustment) es una solución desarrollada para Odoo 19 Community que automatiza el proceso de ajuste por inflación exigido por la normativa argentina. También está disponible para [**Odoo 16**](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0/l10n_ar_inflation_adjustment).

En la práctica, eso significa que al cierre del ejercicio hay que hacer asientos de ajuste que actualicen los valores históricos requeridos. Hacerlo a mano es tedioso y propenso a errores: son muchas cuentas, muchos períodos y un factor de ajuste por mes.

## Un poco más sobre la contabilidad

Para este proceso es necesario entender los siguientes conceptos:

- **Rubros monetarios**: representan moneda o derechos y obligaciones en moneda (caja, bancos, créditos, deudas). No se ajustan, porque ya están expresados en moneda de cierre.
- **Rubros no monetarios**: bienes de uso, inversiones permanentes, intangibles, inventarios, patrimonio neto y resultados. Estos sí se ajustan.

La contrapartida del ajuste es el **RECPAM**: el resultado por exposición a los cambios en el poder adquisitivo de la moneda. Esta cuenta representa la ganancia o pérdida de haber mantenido activos y pasivos monetarios en un contexto inflacionario.

## Cómo lo modelamos en Odoo

En lugar de agregar un campo nuevo a cada cuenta, usamos un **tag contable**: `"No Monetaria (Ajustable por Inflación)"`. El campo "Ajustable por Inflación" de la cuenta se deriva de ese tag, y si el tag no existe se usa el tipo de cuenta como respaldo.

Esa decisión tiene una ventaja concreta: el plan de cuentas se puede configurar con acciones de servidor masivas. El módulo incluye acciones para asignar el tag a las cuentas seleccionadas, asignarlo a todas las cuentas de la compañía o quitarlo.

Además, si el módulo `l10n_ar_ux` está instalado, reutilizamos su tag `l10n_ar_ux.no_monetaria_tag` como respaldo.

## Los índices y el asistente

El módulo trae los **índices desde enero de 2013 hasta marzo de 2026**, con variación mensual e interanual ya calculadas, necesarios para el cálculo del ajuste por inflación. Estos fueron extraídos de la [página de la Federación Argentina de Consejos Profesionales de Ciencias Económicas](https://www.facpce.org.ar/indices-facpce/), desde ese mismo sitio se pueden descargar los índices de periodos futuros.

El flujo de uso quedó así:

1. Se elige el período del ejercicio (fecha desde y hasta), el diario y la cuenta RECPAM.
2. Se indica si hay asientos de cierre o de apertura que deban excluirse del cálculo.
3. Se verifican los índices de apertura y cierre y el factor de ajuste.
4. Se pide una **vista previa** de las líneas de ajuste.
5. Recién ahí se genera el asiento contable.

La vista previa fue una decisión de diseño importante: un asiento de ajuste mal generado es difícil de deshacer y afecta el cierre. Poder revisar las líneas antes de contabilizar cambia por completo la experiencia de uso.

## Alcance y límites

El módulo:

- Es compatible con Odoo 19 Community y con [Odoo 16](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0/l10n_ar_inflation_adjustment), y depende solo de `account` y `l10n_ar`. No requiere Enterprise.
- Calcula el ajuste de saldos iniciales y de los movimientos del período.
- Detecta índices faltantes y avisa antes de confirmar.
- Restringe la edición de índices y el asistente al grupo de administración contable; la lectura queda disponible para usuarios de contabilidad.

Observaciones:

- Los índices incluidos llegan hasta marzo de 2026; los períodos posteriores se cargan manualmente.
- En la versión para Odoo 16, los índices incluidos llegan hasta septiembre de 2025.
- El cálculo sigue las normas contables argentinas, pero **no reemplaza la revisión profesional del cierre**. La herramienta es una ayuda para el contador, no un sustituto.

## Links

**[Módulo de Ajuste por Inflación para Odoo 19](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0/mueve-modules/l10n_ar_inflation_adjustment)**

**[Módulo de Ajuste por Inflación para Odoo 16](https://github.com/Mueve-TEC/odoo-argentina/tree/16.0/l10n_ar_inflation_adjustment)**

**[Repositorio Odoo Argentina](https://github.com/Mueve-TEC/odoo-argentina)**
