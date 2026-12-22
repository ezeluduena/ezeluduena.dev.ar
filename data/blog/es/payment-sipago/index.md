---
title: 'Integrar Sipago en Odoo: cobros con tarjeta en la tienda web'
date: '2025-12-23'
description: 'Desarrollé un proveedor de pago para Odoo que permite cobrar con tarjetas de débito y crédito a través de Sipago. Incluye autenticación OAuth2, webhooks, reembolsos y tests automatizados, y funciona en Odoo 16 y 19.'
comment_section_title: 'Integrating Sipago into Odoo: card payments on the website'
---

[**Payment Sipago**](https://github.com/Mueve-TEC/payment_sipago) es un módulo que permite cobrar con tarjetas de débito y crédito en la tienda web de Odoo a través de [Sipago](https://docs.sipago.coop/), una pasarela de pagos desarrollada por el Banco Credicoop. Lo desarrollé en [Mueve](https://www.mueve.org.ar/), en el marco del programa SOL3 y de una beca de extensión de la Universidad Nacional de Córdoba.

## El problema

Una necesidad recurrente en las organizaciones de la economía social y solidaria (y en cualquier empresa que venda por internet) es poder cobrar online de forma segura y eficiente. Por este motivo, varias organizaciones usuarias y participantes del [programa SOL3](/blog/es/sol3) nos solicitaron integrar Sipago en Odoo para permitir pagos con tarjeta de débito y crédito sin salir de la plataforma. El objetivo fue brindar la misma experiencia que cualquier otra pasarela: el pago y el pedido tienen que quedar conectados sin conciliaciones manuales.

## La solución

El módulo se integra con el sistema de pagos de Odoo:

1. La persona elige Sipago al finalizar la compra y Odoo crea una orden contra la API.
2. Se la redirige al checkout de Sipago, donde carga los datos de la tarjeta. Esos datos nunca pasan por Odoo.
3. Sipago la devuelve a la tienda y además avisa el resultado por un _webhook_.
4. Odoo actualiza la transacción y el pedido.

## Funcionalidades destacadas

- **Estado verificado en los pagos.** Ante un aviso de pago, Odoo no confía en el contenido recibido: consulta el estado real a la API de Sipago y comprueba que la orden corresponda a la transacción.
- **Reembolsos verificados.** Un aviso de reembolso no alcanza para cancelar nada: Odoo lo confirma contra la API y recién entonces registra el reembolso y cancela el pedido. Si la API no lo confirma, deja una nota en el pedido para revisarlo.
- **Avisos que no se pierden.** Si la API de Sipago no responde al verificar un aviso, el módulo contesta con un error para que Sipago lo vuelva a enviar.
- **Renovación automática del acceso.** El token se renueva cuando vence y, si la API lo rechaza, se pide uno nuevo y se reintenta una vez.
- **Errores que orientan.** Distingue un fallo al crear la orden, antes de pagar, de un fallo en el checkout posterior al pago.
- **Entornos de desarrollo y producción**, que se eligen desde la configuración del proveedor.

Por ahora opera únicamente en pesos argentinos.

## Calidad y mantenimiento

El módulo tiene **42 tests automatizados**, que cubren la configuración, los estados de una transacción, los reembolsos y el procesamiento de avisos. Algunos se conectan con el servidor de desarrollo de Sipago para comprobar la integración real, y están marcados aparte.

También pensé en la operación: al copiar una base de producción a un entorno de pruebas, el módulo borra las credenciales de Sipago.

La primera versión fue para Odoo 16 y después se migró a Odoo 19.

## Links

**[Repo del módulo](https://github.com/Mueve-TEC/payment_sipago)**

**[Documentación de Sipago](https://docs.sipago.coop/)**
