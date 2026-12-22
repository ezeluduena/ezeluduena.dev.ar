---
title: 'Odoo Union: un sistema de gestión sindical que usan cinco organizaciones'
date: '2026-08-20'
description: 'Desarrollé junto a Mueve cuatro módulos de Odoo para gestionar afiliados, aportes, solicitudes y cargos en sindicatos. Hoy los usan cinco organizaciones. Cuento qué problema resuelven, qué decisiones técnicas tomé y cómo migré el código de Odoo 16 a 19.'
comment_section_title: 'Odoo for labor unions: memberships, contributions, requests and positions'
---

[**Odoo Union**](https://github.com/Mueve-TEC/odoo-union/tree/19.0) es un conjunto de cuatro módulos de Odoo para la gestión de sindicatos, desarrollado por la [Fundación Mueve](https://mueve.org.ar). Hoy lo usan **cinco organizaciones**. Trabajé en el modelado del dominio, las funcionalidades, los permisos, las pruebas y la migración entre versiones de Odoo.

**Stack:** Python, Odoo, PostgreSQL y XML.

<https://www.youtube.com/watch?v=RV57xAbox_w>

## El problema

Un sindicato maneja mucha información relacionada entre sí: afiliados con sus datos personales y laborales, períodos de afiliación, aportes que llegan en distintos formatos, distintos lugares de trabajo, delegaciones, solicitudes de beneficios y cargos con jerarquías propias. Cuando eso vive en planillas, una pregunta tan básica como **"¿quién no aportó este mes?"** se responde cruzando archivos a mano.

El objetivo fue reunir todo en un solo sistema, con reglas, permisos e historial de cambios.

## La solución

El dominio se divide en cuatro módulos, para que cada organización instale solo lo que necesita:

- **Afiliados:** Datos personales y laborales, períodos de afiliación, lugares de trabajo y familiares.
- **Aportes:** Registro e importación de aportes y detección de inconsistencias.
- **Solicitudes:** Beneficios y subsidios con estados, montos y formularios integrados con encuestas.
- **Cargos:** Cargos de cada afiliado, con tipo, carácter, horas y vigencia.

El módulo de afiliados es la base de los otros tres y extiende los contactos de Odoo, así que reutiliza direcciones y comunicaciones en lugar de duplicarlas.

Al ser parte de Odoo, el sindicato puede sumar en el mismo entorno la facturación electrónica con ARCA, el seguimiento de gastos de proveedores y las conciliaciones bancarias.

## Funcionalidades destacadas

- **Consulta de inconsistencias.** Responde la pregunta del principio: para un período, encuentra afiliados cotizantes sin aportes y no cotizantes con aportes. Desde el resultado se puede cambiar el estado del afiliado, y cada consulta queda guardada en el historial.
- **Importación que completa el padrón.** Al importar aportes, solicitudes o cargos, el sistema puede crear los afiliados que todavía no existen.
- **Ficha y padrón ordenados.** Cada afiliado reúne su afiliación, hijos, solicitudes, historial de aportes y cargos, y los listados se pueden ordenar y agrupar según haga falta.
- **Numeración de afiliados configurable.** Cada organización decide si el número se asigna automáticamente, si se puede editar y en qué momento empieza y termina una afiliación.
- **Formularios conectados con las solicitudes.** La integración con el módulo de encuestas de Odoo permite vincular cada solicitud con las respuestas de un formulario.
- **Beneficios escolares.** Se asocian a los hijos del afiliado y el sistema valida ese vínculo.
- **Baja segura de lugares de trabajo.** Antes de eliminar uno, un asistente muestra qué afiliados y lugares dependientes se verían afectados.

## Decisiones técnicas

**La importación es parte del producto.** Las organizaciones ya tenían su información en planillas. Los cuatro módulos se integran con el importador de Odoo para cargar CSV y XLSX, identifican a cada afiliado por legajo, CUIT o documento.

**Las reglas críticas van en la base de datos.** La unicidad del legajo y del número de afiliado está garantizada con restricciones en PostgreSQL, además de las validaciones en Python. Dos personas cargando al mismo tiempo no pueden generar duplicados.

**Los permisos siguen las tareas reales.** Hay grupos separados para leer, cargar y administrar, y permisos específicos para acciones sensibles, como cambiar el estado de un afiliado o consultar sus correos.

## De Odoo 16 a 19

El sistema nació varias versiones de Odoo atrás. Parte de mi trabajo consistió en adaptarlo a Odoo 16 y luego portarlo a Odoo 19. La migración implicó adaptar vistas y APIs que cambiaron entre versiones y convertir el legajo de texto a número con un script de migración, para conservar los datos existentes.

Después hice una auditoría del código. Encontró errores que podían interrumpir operaciones, como una importación que fallaba al informar una fila incorrecta, y permisos más amplios de lo necesario. Los corregí y sumé pruebas de regresión. La versión 19 tiene hoy **más de 170 tests automatizados**, además de datos de demostración y una guía de pruebas manuales.

## Links

**[Repositorio](https://github.com/Mueve-TEC/odoo-union/tree/19.0)**

**[Entorno de desarrollo](https://github.com/Mueve-TEC/soltec-localdev)**
