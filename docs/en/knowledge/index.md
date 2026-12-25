---
title: Integrated Energy Systems Knowledge Base
description: Engineering knowledge base for energy, HVAC, electrical, and consulting engineers—covering full-horizon MILP planning, TOU tariffs & after-tax evaluation, and PV + storage sizing and dispatch.
---

# Integrated Energy Systems Knowledge Base

<span class="pies-badge">Engineering Methodology · Reproducible in pIES</span>

::: info Scope & Audience
This knowledge base is written for **energy planning, HVAC, electrical, and consulting engineers**. Each guide explains the core engineering physics, financial rules, and common modeling pitfalls—paired directly with reproducible pIES workflows.
:::

## Topic Directory

| Track | Article | Key Engineering Topics | Paired Hands-On Guide |
| :--- | :--- | :--- | :--- |
| **MILP Modeling** | [Full-Horizon MILP Planning Primer for IES](/en/knowledge/ies-milp-modeling-primer) | Why typical-day approximations fail, multi-year time coupling, grid import/export mutex, source-allocation equations, and sizing variables | [25-Year Engineering Validation](/en/tutorials/engineering-validation) |
| **Tariffs & Finance** | [TOU Tariffs, Demand Charges & After-Tax Evaluation](/en/knowledge/tou-demand-and-after-tax-npv) | Tax-inclusive vs tax-exclusive pricing, shared VAT credit pools, depreciation & salvage recovery, absolute vs difference evaluation, and IRR status semantics | [Two Starter Case Tutorials](/en/tutorials/basic-cases) |
| **PV & Storage** | [PV + Storage Co-Sizing & Dispatch Engineering Guide](/en/knowledge/storage-sizing-and-dispatch-guide) | 2-hour C-rate ratio constraints, efficiency & SOC windows, peak shaving + arbitrage synergy, export-price anti-arbitrage rules, and battery replacement cycles | [Build a Project from Scratch](/en/getting-started/build-from-scratch) |

## Open Courseware: *Energy Systems* (14 Bilingual Lectures)

- **Complete 14-Lecture Bilingual Course Textbook (Offline KaTeX + 67 Teaching Figures)**: Localized adaptation of TU Berlin's open-access *Energy Systems* course by Prof. Tom Brown and Dr. Fabian Neumann (CC BY 4.0), covering energy balances, time series, power flow, storage, linear optimization, electricity markets, inter-regional grids, and sector coupling.
  - [Open *Energy Systems* English Edition (14 Lectures)](/courses/energy-systems/en/index.html){target="_blank"} · [中文版 14 讲教材](/courses/energy-systems/index.html){target="_blank"}
  - [5 Energy Systems Cases in pIES vs. PyPSA Benchmark (VitePress Guide)](/en/tutorials/energy-systems-cases) · [Course Hands-On Case Guide & Results Manifest](/courses/energy-systems/en/pies-cases-guide.html){target="_blank"}

## Try Online & Run Locally

- **Interactive Precomputed Demo**: Explore [pIES Online Demo (demo.pies.maopao.fun)](https://demo.pies.maopao.fun/) with zero installation—inspect precomputed sample cases covering a 5-year office PV+storage campus, a multi-carrier PV+gas system, and a 25-year industrial PV plant.
- **Community Market**: Browse shared device prototypes, regional presets, and plugins at [pIES Community Market (market.pies.maopao.fun)](https://market.pies.maopao.fun/).
- **One-Command Local Install**: Follow the [Installation & Deployment Guide](/en/getting-started/installation) to deploy your own local pIES instance with full MILP optimization and AI (MCP) integration.
