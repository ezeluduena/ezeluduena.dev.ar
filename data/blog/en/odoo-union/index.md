---
title: 'Odoo Union: a labor union management system used by five organizations'
date: '2026-08-20'
description: 'Together with Mueve, I built four Odoo modules to manage members, contributions, benefit requests and positions in labor unions. Five organizations use them today. This post covers the problem they solve, the technical decisions I made and how I migrated the code from Odoo 16 to 19.'
comment_section_title: 'Odoo for labor unions: memberships, contributions, requests and positions'
---

[**Odoo Union**](https://github.com/Mueve-TEC/odoo-union/tree/19.0) is a set of four Odoo modules for labor union management, developed by [Fundación Mueve](https://mueve.org.ar). **Five organizations** use it today. I wrote most of the code: I worked on domain modeling, features, permissions, testing and the migration between Odoo versions.

**Stack:** Python, Odoo, PostgreSQL and XML.

<https://www.youtube.com/watch?v=RV57xAbox_w>

## The problem

A labor union handles a lot of interrelated information: members with their personal and employment data, membership periods, contributions arriving in different formats, different workplaces, delegations, benefit requests and positions with their own hierarchies. When all of that lives in spreadsheets, a question as basic as **"who did not contribute this month?"** is answered by crossing files by hand.

The goal was to bring everything into a single system, with rules, permissions and a change history.

## The solution

The domain is split into four modules, so each organization installs only what it needs:

- **Members:** Personal and employment data, membership periods, workplaces and family members.
- **Contributions:** Recording and importing contributions, and detecting inconsistencies.
- **Requests:** Benefits and subsidies with states, amounts and forms integrated with surveys.
- **Positions:** Each member's positions, with type, employment character, hours and validity dates.

The members module is the base for the other three and extends Odoo contacts, so it reuses addresses and communications instead of duplicating them.

Since it is part of Odoo, a union can add, in the same environment, electronic invoicing with ARCA, supplier expense tracking and bank reconciliation.

## Feature highlights

- **Inconsistency query.** It answers the opening question: for a given period, it finds contributing members with no contributions and non-contributing members with contributions. You can change a member's status from the results, and every query is kept in the history.
- **Imports that complete the member list.** When importing contributions, requests or positions, the system can create members that do not exist yet.
- **Organized records.** Each member's record brings together membership, children, requests, contribution history and positions, and lists can be sorted and grouped as needed.
- **Configurable membership numbering.** Each organization decides whether numbers are assigned automatically, whether they can be edited and when a membership starts and ends.
- **Forms connected to requests.** The integration with Odoo's survey module links each request to the answers of a form.
- **School benefits.** They are tied to the member's children, and the system validates that relationship.
- **Safe workplace deletion.** Before deleting one, a wizard shows which members and dependent workplaces would be affected.

## Technical decisions

**Import is part of the product.** The organizations already had their information in spreadsheets. All four modules integrate with the Odoo importer to load CSV and XLSX files, identify each member by member ID, CUIT (tax ID) or ID document.

**Critical rules belong in the database.** Uniqueness of the member ID and membership number is enforced with PostgreSQL constraints, in addition to Python validations. Two people entering data at the same time cannot create duplicates.

**Permissions follow real tasks.** There are separate groups for reading, data entry and administration, plus specific permissions for sensitive actions, such as changing a member's status or looking up their email addresses.

## From Odoo 16 to 19

The system started several Odoo versions ago. Part of my work was adapting it to Odoo 16 and then porting it to Odoo 19. The migration meant adapting views and APIs that changed between versions, and converting the member ID from text to a number with a migration script, to preserve existing data.

I then audited the code. The audit found errors that could interrupt operations, such as an import that crashed while reporting an invalid row, and permissions broader than necessary. I fixed them and added regression tests. The 19 version now has **more than 170 automated tests**, plus demo data and a manual testing guide.

## Links

**[Odoo Union source code](https://github.com/Mueve-TEC/odoo-union/tree/19.0)**

**[Development environment](https://github.com/Mueve-TEC/soltec-localdev)**
