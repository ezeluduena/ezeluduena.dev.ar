---
title: 'Integrating Sipago into Odoo: card payments on the website'
date: '2025-12-23'
description: 'I built an Odoo payment provider that lets stores accept debit and credit cards through Sipago. It includes OAuth2 authentication, webhooks, refunds and automated tests, and runs on Odoo 16 and 19.'
comment_section_title: 'Integrating Sipago into Odoo: card payments on the website'
---

[**Payment Sipago**](https://github.com/Mueve-TEC/payment_sipago) is a module that lets an Odoo web store accept debit and credit cards through [Sipago](https://docs.sipago.coop/), a payment gateway developed by Banco Credicoop. I built it at [Mueve](https://mueve.org.ar), within the [SOL3](https://mueve.org.ar/sol3) program and an extension scholarship from the National University of Córdoba.

## The problem

Social and solidarity economy organizations, like any business that sells online, need to accept payments securely and efficiently. That is why several organizations that use and take part in the [SOL3 program](/blog/en/sol3) asked us to integrate Sipago into Odoo, so they could accept debit and credit cards without leaving the platform. The goal was to offer the same experience as any other gateway: payment and order have to stay linked without manual reconciliation.

## The solution

The module plugs into Odoo's payment system:

1. The customer picks Sipago at checkout and Odoo creates an order through the API.
2. They are redirected to the Sipago checkout, where they enter their card details. That data never goes through Odoo.
3. Sipago sends them back to the store and also reports the result through a webhook.
4. Odoo updates the transaction and the order.

## Feature highlights

- **Verified payment status.** On a payment notification, Odoo does not trust the received content: it asks the Sipago API for the actual status and checks that the order matches the transaction.
- **Verified refunds.** A refund notification is not enough to cancel anything: Odoo confirms it against the API and only then records the refund and cancels the order. If the API does not confirm it, it leaves a note on the order to be checked.
- **Notifications that do not get lost.** If the Sipago API does not respond while a notification is being verified, the module answers with an error so Sipago sends it again.
- **Automatic access renewal.** The token is renewed when it expires and, if the API rejects it, a new one is requested and the call is retried once.
- **Errors that help.** It tells apart a failure while creating the order, before paying, from a failure in the checkout after payment.
- **Development and production environments**, selected in the provider settings.

For now it operates with Argentine pesos only.

## Quality and maintenance

The module has **42 automated tests** covering configuration, transaction states, refunds and notification processing. Some of them connect to the Sipago development server to check the real integration, and are tagged separately.

I also thought about operations: when a production database is copied to a test environment, the module clears the Sipago credentials.

The first version targeted Odoo 16, and I later migrated it to Odoo 19.

## Links

**[Module repository](https://github.com/Mueve-TEC/payment_sipago)**

**[Sipago documentation](https://docs.sipago.coop/)**
