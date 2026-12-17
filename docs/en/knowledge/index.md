---
title: Knowledge Base
description: Engineering knowledge base for energy, HVAC, electrical, and consulting engineers—covering full-horizon MILP planning, TOU tariffs & after-tax evaluation, and PV + storage sizing and dispatch.
---

# Integrated Energy Systems Knowledge Base

<span class="pies-badge">Engineering Methodology</span> &nbsp; <span class="pies-badge">Aligned with pIES v2.0.0</span>

::: info Scope & Audience
This knowledge base is written for **energy planning, HVAC, electrical, and consulting engineers**. Rather than discussing software internals, each guide explains the underlying engineering physics, financial rules, and modeling pitfalls—paired directly with reproducible pIES workflows.
:::

## Topic Directory

| Track | Article | Key Engineering Topics | Paired Hands-On Guide |
| :--- | :--- | :--- | :--- |
| **MILP Modeling** | [Full-Horizon MILP Planning Primer for IES](/en/knowledge/ies-milp-modeling-primer) | Why typical-day approximations fail, multi-year time coupling, grid import/export mutex, source-allocation equations, and sizing variables | [25-Year Engineering Validation](/en/tutorials/engineering-validation) |
| **Tariffs & Finance** | [TOU Tariffs, Demand Charges & After-Tax Evaluation](/en/knowledge/tou-demand-and-after-tax-npv) | Tax-inclusive vs tax-exclusive pricing, shared VAT credit pools, depreciation & salvage recovery, absolute vs difference evaluation, and IRR status semantics | [Two Starter Case Tutorials](/en/tutorials/basic-cases) |
| **PV & Storage** | [PV + Storage Co-Sizing & Dispatch Engineering Guide](/en/knowledge/storage-sizing-and-dispatch-guide) | 2-hour C-rate ratio constraints, efficiency & SOC windows, peak shaving + arbitrage synergy, export-price anti-arbitrage rules, and battery replacement cycles | [Build a Project from Scratch](/en/getting-started/build-from-scratch) |

## Try Online & Run Locally

- **Interactive Precomputed Demo**: Explore [pIES Online Demo (demo.pies.maopao.fun)](https://demo.pies.maopao.fun/) with zero installation—inspect anonymized 5-year office PV+storage, multi-carrier PV+gas, and 25-year industrial PV results.
- **Community Market**: Browse shared device prototypes, regional presets, and plugins at [pIES Community Market (market.pies.maopao.fun)](https://market.pies.maopao.fun/).
- **One-Command Local Install**: Follow the [Installation & Deployment Guide](/en/getting-started/installation) to deploy your own local pIES instance with full MILP optimization and AI (MCP) integration.
