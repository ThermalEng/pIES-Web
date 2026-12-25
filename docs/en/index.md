---
layout: home
title: "pIES — Open-Source Integrated Energy System & Microgrid Optimization Platform"
titleTemplate: false

hero:
  name: "pIES"
  text: "Integrated Energy System Planning & Optimization Platform"
  tagline: "Visual Multi-Energy Modeling · 8,760-Hour MILP Sizing · Direct AI Reporting"
  image:
    light: /images/brand/logo-mark-color.svg
    dark: /images/brand/logo-mark-white.svg
    alt: pIES
  actions:
    - theme: brand
      text: Live Demo
      link: https://demo.pies.maopao.fun/
      rel: noopener noreferrer nofollow
    - theme: alt
      text: Install Guide
      link: /en/getting-started/installation
    - theme: alt
      text: Product Overview
      link: /en/overview/product-introduction
    - theme: alt
      text: Quick Start
      link: /en/getting-started/quick-start

features:
  - title: Free & Local-First
    details: Open-source under MPL-2.0 with zero commercial license fees. Core models, datasets, and solver runs stay inside your local or self-hosted server containers, with explicit scoped-token boundaries when connecting external AI assistants.
  - title: Easy to Use · Direct AI Reporting
    details: Zero-code visual modeling with a built-in HiGHS solver and full tax-finance engine. Connect your AI assistant to clean raw data, run multi-scenario studies, and draft reports grounded in sealed results.
  - title: Flexible Community Ecosystem
    details: Modular device models, regional tax presets, data generators, and solvers—download shared community assets or customize any component via open contracts.
  - title: Multi-Year Lifecycle Optimization
    details: Co-optimizes 10–25 years of continuous hourly or half-hourly dispatch and equipment capacities, supporting configurable optimality tolerances and auditable Gap certificates.
  - title: Full Tax & Incremental Evaluation
    details: Region-agnostic, contract-extensible tariff and tax engine evaluating TOU rates, monthly demand charges, VAT/tax credits, depreciation, income tax, salvage recovery, and incremental (with-vs-without) cash flows with one-click Excel export.
  - title: Reproducible Data & Version Control
    details: Upload canonical step CSVs or synthesize load and TOU tariff series with built-in data generators, regenerating downstream dependencies into versioned, reproducible datasets.
---

<div style="margin-top: 24px;">

<span class="pies-badge">Open Source · MPL-2.0</span> &nbsp; Integrated Energy &amp; Microgrid Planning for Campuses, Plants &amp; Buildings · [Software Comparison](/en/overview/comparison) · [GitHub Repository](https://github.com/ThermalEng/pIES) · [Live Interactive Demo](https://demo.pies.maopao.fun/)

</div>

## 10-Year Campus Showcase Highlights

All KPIs and screenshots below come from a live run of our **10-year industrial campus PV + battery + heat pump study** (87,648 continuous hourly steps, comparing an existing utility grid + gas boiler baseline against a jointly optimized retrofit using incremental with-vs-without financial evaluation). Currency and tax rules in pIES are **region-agnostic and contract-extensible**—the CNY / Chinese tax figures below simply illustrate one replaceable `FinanceProfile` preset:

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Optimal Capacity Mix</div>
    <div class="pies-kpi-value">1,200 kWp</div>
    <div class="pies-kpi-sub">PV + 1,000 kWh Battery + 269.9 kW Heat Pump</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Total CAPEX</div>
    <div class="pies-kpi-value">5.305M CNY</div>
    <div class="pies-kpi-sub">Derived from device-bound construction items</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">After-Tax Incremental NPV</div>
    <div class="pies-kpi-value pies-kpi-value--pos">+9.497M CNY</div>
    <div class="pies-kpi-sub">Difference evaluation vs. frozen baseline</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Internal Rate of Return (IRR)</div>
    <div class="pies-kpi-value pies-kpi-value--pos">30.9%</div>
    <div class="pies-kpi-sub">Dynamic payback = 3.94 years</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Optimality Certificate</div>
    <div class="pies-kpi-value">Gap = 0.0%</div>
    <div class="pies-kpi-sub">Proven global optimum via HiGHS 1.16.1</div>
  </div>
</div>

::: info 25-Year Full-Scale Engineering Validation Report
Beyond the 10-year showcase, we publish an anonymized **25-year `438,288`-step (half-hourly) industrial campus PV + storage benchmark** with full physical balance residual `≤ 3.03×10⁻⁹ kW` and 26-year independent tax-finance NPV relative error `≤ 6.75×10⁻¹⁵`. Read the [Engineering Case Validation Report →](/en/tutorials/engineering-validation)
:::

<figure class="pies-figure">
  <img src="/images/brand/pies-workbench-tour-en.gif" width="1080" height="675" loading="lazy" alt="pIES live workflow tour: multi-energy canvas to 8,760-hour data inspection, 11-year cash flow & financial KPIs, optimal capacity sizing, dark-mode dispatch curves, and AI MCP setup" />
  <figcaption>End-to-end pIES workbench tour: multi-energy topology assembly, hourly profile inspection, global optimal sizing, 11-year cash flows, dark-mode dispatch curves, and AI MCP integration.</figcaption>
</figure>

## Live Workbench Showcase

<div class="pies-showcase-grid">
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-canvas-en.png" width="1440" height="900" loading="lazy" alt="Multi-energy visual canvas with grid, PV, battery, heat pump, gas boiler, gas supply, and loads" />
    <p><strong>1. Visual Multi-Energy Modeling</strong> — Carrier-coded electricity (blue), heat (orange-red), and gas (gold) wiring with device-bound economics right in the inspector.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-data-preview-en.png" width="1440" height="900" loading="lazy" alt="Hourly electric load data quality overview and raw-step profile preview" />
    <p><strong>2. Hourly Load &amp; Tariff Inspection</strong> — Upload canonical step CSVs or synthesize profiles with built-in data generators, complete with interactive curves and summary metrics.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-light-en.png" width="1440" height="900" loading="lazy" alt="Financial overview dashboard showing NPV +9.497M CNY, IRR 30.9%, payback 3.94 years, and 11-year cashflow chart" />
    <p><strong>3. Financial KPIs &amp; 11-Year Cash Flow</strong> — Inspect NPV, IRR, static/dynamic payback, and annual cash flows, then export Chinese or English Excel workbooks in one click.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-planning-sol-en.png" width="1440" height="900" loading="lazy" alt="Proven optimal sizing solution table with Gap 0.0%" />
    <p><strong>4. Optimal Equipment Sizing</strong> — Replace manual capacity guesswork with solver-certified PV, battery, and heat pump sizing at Gap = 0.0%.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-dark-en.png" width="1440" height="900" loading="lazy" alt="Dark-mode 6-day hourly multi-energy power dispatch curves" />
    <p><strong>5. Hourly Dispatch Curves (Dark Mode)</strong> — Verify solar generation, valley-charge/peak-discharge battery cycling, heat pump output, and boiler peaking hour by hour.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-ai-mcp-en.png" width="1440" height="900" loading="lazy" alt="MCP credentials and official Skill package download in Settings" />
    <p><strong>6. Direct AI Assistant (MCP + Skill)</strong> — Issue a scoped MCP credential in Settings to connect your AI assistant, automate data prep and scenario studies, and draft reports grounded in sealed outputs.</p>
  </div>
</div>

## Community Ecosystem &amp; Customization

pIES delivers a complete modeling, optimization, and financial evaluation suite out of the box and grows with an open engineering community:

- **Shipped Official Suite &amp; Extensions**: Built-in with **11 generic device prototypes** and **10 core plugins**, while **Extensions** connects directly to **9 additional official artifacts** in [pIES-Market](https://market.pies.maopao.fun/) (governed at [ThermalEng/pIES-Market](https://github.com/ThermalEng/pIES-Market))—continuously expanding with shared regional / utility TOU tariffs, local financial/tax presets, and industry equipment models.
- **Region-Agnostic &amp; Fully Customizable**: Tariffs, tax regimes, and device physics are all contract-driven rather than hard-coded to any single market. Without touching core code or using any private SDK, author and share your own **device models**, **regional `FinanceProfile` tax presets**, **data generators**, **evaluators**, or even swap in custom **optimization solvers**. See [Device Models &amp; Plugins Quick Start](/en/developer/models-and-plugins).

## One-Command Install &amp; Deployment (Local / Team Server)

**Ready out of the box**: The one-click installer includes built-in guided **Docker (with Compose v2)** setup—if Docker is not yet installed, confirm the prompt to install it automatically; if it is already running, deployment starts immediately. By default, pIES pulls prebuilt multi-arch images with no Git, Python, Node.js, or external solver needed on the host, typically ready in **30–60 seconds**.

::: tip Deployment Recommendation: Local Workstation vs. Team Server (Recommended for Teams)
pIES runs natively as a **browser-based (B/S) web workbench**:
- **Individual Evaluation**: One-command local setup on Windows, macOS, or Linux gets you running in minutes.
- **Engineering Teams &amp; Research Groups (Recommended)**: Deploying pIES on a shared Linux server or intranet workstation lets teammates **work directly in their browser with zero local Docker setup**, while dedicated server CPU/RAM keeps long 10–25 year MILP optimization runs stable without laptop sleep or memory interruptions—and simplifies account management, backups, and upgrades. See the [Installation &amp; Deployment Guide](/en/getting-started/installation) for server production setup.
:::

Choose the command matching your network below (both connect to the same official community market at `market.pies.maopao.fun`; see [Installation &amp; Deployment Guide](/en/getting-started/installation) for upgrades, rollbacks, and source builds):

::: info Need to Install Docker First?
- **Windows**: [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- **macOS**: [Install Docker Desktop on macOS](https://docs.docker.com/desktop/setup/install/mac-install/)
- **Linux**: [Install Docker Engine on Linux](https://docs.docker.com/engine/install/)
- **All Platforms Overview**: [Get Docker (Official Guide)](https://docs.docker.com/get-started/get-docker/)
:::

**Windows (PowerShell)**

::: code-group
```powershell [International (GHCR + Docker Hub fallback)]
(irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [China Mainland (Tencent TCR + Alibaba ACR fallback)]
$env:PIES_MIRROR="cn"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

**Linux / macOS (Terminal)**

::: code-group
```bash [International (GHCR + Docker Hub fallback)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
```

```bash [China Mainland (Tencent TCR + Alibaba ACR fallback)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn bash
```
:::

::: tip Ready-Made Offline Examples, Tutorial CSV &amp; Official Skill
Once pIES is running, import either starter package in **Project Workspace**, follow the from-scratch tutorial CSV, or download the official MCP workflow Skill:
- [Campus PV and Gas Heating (`campus-pv-gas.zip`)](/downloads/campus-pv-gas.zip) — paired with [Quick Start](/en/getting-started/quick-start)
- [Campus Heat Pump (`campus-heat-pump.zip`)](/downloads/campus-heat-pump.zip) — paired with [Two Starter Cases](/en/tutorials/basic-cases)
- [Office Campus Solar Irradiance CSV (`office-solar-irradiance-1h.data.csv`)](/downloads/office-solar-irradiance-1h.data.csv) — paired with [Build from Scratch](/en/getting-started/build-from-scratch)
- [Official AI MCP Workflow Skill (`pies-mcp-workflow.zip`)](/downloads/pies-mcp-workflow.zip) — paired with [MCP Quick Start](/en/ai-mcp/mcp-quick-start)
- [Sample Device Prototype (`example-electric-heater.device.yaml`)](/downloads/example-electric-heater.device.yaml) · [Zero-SDK Evaluator Plugin (`example-peak-audit.algorithm.zip`)](/downloads/example-peak-audit.algorithm.zip) — paired with [Device Models &amp; Plugins](/en/developer/models-and-plugins)
:::
