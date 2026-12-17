---
layout: home

hero:
  name: "pIES"
  text: "Open-Source Integrated Energy System Planning & Financial Workbench"
  tagline: "Visual Modeling · 8,760-Hour Lifecycle Optimization & Finance · Direct AI Connection, Report Ready in 4 Hours"
  image:
    light: /images/brand/logo-mark-color.svg
    dark: /images/brand/logo-mark-white.svg
    alt: pIES
  actions:
    - theme: brand
      text: Install Guide
      link: /en/getting-started/installation
    - theme: alt
      text: Quick Start
      link: /en/getting-started/quick-start
    - theme: alt
      text: Build from Scratch
      link: /en/getting-started/build-from-scratch
    - theme: alt
      text: Product Overview
      link: /en/overview/product-introduction

features:
  - title: Free & Local-First
    details: Open-source under MPL-2.0 with zero commercial license fees. Models, data, and computation stay locally inside isolated containers under your control.
  - title: Easy to Use · 4-Hour Reports
    details: Zero-code visual modeling with a built-in HiGHS solver and full tax-finance engine. Connect your AI assistant directly to clean raw data, run scenarios, and draft reports.
  - title: Flexible Community Ecosystem
    details: Modular device models, regional tax presets, data generators, and solvers—download shared community assets or customize any component via open contracts.
  - title: 8,760-Hour Lifecycle Optimization
    details: Co-optimizes 10–25 years of continuous hourly dispatch and equipment capacities simultaneously with proven global optimality (Gap = 0.0%).
  - title: Full Tax & Difference Evaluation
    details: Evaluates TOU tariffs, monthly demand charges, VAT credit pools, straight-line depreciation, income tax, salvage recovery, and before/after difference cash flows with one-click Excel export.
  - title: Reproducible Data Generator DAG
    details: Upload canonical step CSVs or chain 5 official data generators into an acyclic dependency pipeline (DAG) to publish immutable dataset versions.
---

<div style="margin-top: 24px;">

<span class="pies-badge">v2.0.0 Target Release Baseline</span> &nbsp; Verified against `pIES v1.11.0` (PR #156) · Open-source under **MPL-2.0** · [GitHub Repository](https://github.com/ThermalEng/pIES) · [View v2.0.0 Release Checklist](/en/reference/v2-checklist)

<!-- TODO(v2.0.0): Update baseline notice above with the official v2.0.0 GitHub Release URL upon tag cut -->

</div>

## 10-Year Campus Showcase Highlights

All KPIs and screenshots below come from a live **pIES v1.10.0+ / v1.11.0** verified run of our **10-year industrial campus PV + battery + heat pump study** (87,648 continuous hourly steps, comparing an existing utility grid + gas boiler baseline against a jointly optimized retrofit with difference financial evaluation):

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

<figure class="pies-figure">
  <img src="/images/brand/pies-workbench-tour.gif" alt="pIES live workflow tour (verified on v1.10.0+ / v1.11.0 baseline): multi-energy canvas to 8,760-hour data inspection, 11-year cash flow & financial KPIs, optimal capacity sizing, dark-mode dispatch curves, and AI MCP setup" />
  <figcaption>End-to-end pIES workbench tour (verified baseline: pIES v1.10.0+ / v1.11.0): multi-energy topology assembly, hourly profile inspection, global optimal sizing, 11-year cash flows, dark-mode dispatch curves, and AI MCP integration.</figcaption>
</figure>

## Live Workbench Showcase

<div class="pies-showcase-grid">
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-canvas.png" alt="Multi-energy visual canvas with grid, PV, battery, heat pump, gas boiler, gas supply, and loads" />
    <p><strong>1. Visual Multi-Energy Modeling</strong> — Carrier-coded electricity (blue), heat (vermilion), and gas (gold) wiring with device-bound economics right in the inspector.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-data-preview.png" alt="Hourly electric load data quality overview and raw-step profile preview" />
    <p><strong>2. Hourly Load &amp; Tariff Inspection</strong> — Upload canonical step CSVs or synthesize profiles with built-in data generators, complete with interactive curves and summary metrics.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-light.png" alt="Financial overview dashboard showing NPV +9.497M CNY, IRR 30.9%, payback 3.94 years, and 11-year cashflow chart" />
    <p><strong>3. Financial KPIs &amp; 11-Year Cash Flow</strong> — Inspect NPV, IRR, static/dynamic payback, and annual cash flows, then export Chinese or English Excel workbooks in one click.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-planning-sol.png" alt="Proven optimal sizing solution table with Gap 0.0%" />
    <p><strong>4. Optimal Equipment Sizing</strong> — Replace manual capacity guesswork with solver-certified PV, battery, and heat pump sizing at Gap = 0.0%.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-dark.png" alt="Dark-mode 6-day hourly multi-energy power dispatch curves" />
    <p><strong>5. Hourly Dispatch Curves (Dark Mode)</strong> — Verify solar generation, valley-charge/peak-discharge battery cycling, heat pump output, and boiler peaking hour by hour.</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-ai-mcp.png" alt="MCP credentials and official Skill package download in Settings" />
    <p><strong>6. Direct AI Connection (MCP + Skill)</strong> — Issue a token in Settings and hand it to your AI assistant for local auto-setup (or configure manually on public servers) to deliver reports in 4 hours.</p>
  </div>
</div>

## Community Ecosystem &amp; Customization

pIES ships locally with **11 generic device models** and **8 core plugins** (plus 9 official reference artifacts in [pIES-Market](https://market.pies.maopao.fun/), governed at [ThermalEng/pIES-Market](https://github.com/ThermalEng/pIES-Market)) and grows with an open engineering community:

- **One-Click Shared Presets**: Through `pIES-Market`, **Extensions** is built so engineers can download provincial TOU tariffs, regional financial/tax presets, and common industry energy equipment models in one click.
- **Customize Every Layer**: Without touching core code or using any private SDK, author and share your own **device models**, **regional finance/tax presets**, **data generators**, **evaluators**, or even swap in custom **optimization solvers**. See [Device Models &amp; Plugins Quick Start](/en/developer/models-and-plugins).

## One-Command Local Install (Windows / Linux / macOS)

The only host prerequisite is **Docker and Docker Compose v2** running locally, plus internet access during initial setup to build base images and plugins. No Python, Node.js, or external solver installation is needed on your host machine.

::: info Need to Install Docker First?
- **Windows**: [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- **macOS**: [Install Docker Desktop on macOS](https://docs.docker.com/desktop/setup/install/mac-install/)
- **Linux**: [Install Docker Engine on Linux](https://docs.docker.com/engine/install/)
- **All Platforms Overview**: [Get Docker (Official Guide)](https://docs.docker.com/get-started/get-docker/)
:::

Installer scripts are hosted directly on `pies.maopao.fun`. Both installation profiles share the same official public market (`https://market.pies.maopao.fun/`) and submission gateway (`https://api.pies.maopao.fun`).

**Windows (PowerShell)**

::: code-group
```powershell [International (GitHub)]
(irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [China Mainland (Gitee & CN Mirrors)]
$env:PIES_MIRROR="cn"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

**Linux / macOS (Terminal)**

::: code-group
```bash [International (GitHub)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
```

```bash [China Mainland (Gitee & CN Mirrors)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn bash
```
:::

<!-- TODO(v2.0.0): Verify whether one-command installer defaults should pin to --tag v2.0.0 once v2.0.0 is tagged -->

::: tip Ready-Made Offline Examples, Tutorial CSV &amp; Official Skill
Once pIES is running, import either starter package in **Project Workspace**, follow the from-scratch tutorial CSV, or download the official MCP workflow Skill:
- [Campus PV and Gas Heating (`campus-pv-gas.zip`)](/downloads/campus-pv-gas.zip) — paired with [Quick Start](/en/getting-started/quick-start)
- [Campus Heat Pump (`campus-heat-pump.zip`)](/downloads/campus-heat-pump.zip) — paired with [Two Starter Cases](/en/tutorials/basic-cases)
- [Office Campus Solar Irradiance CSV (`b06-solar-irradiance-1h.data.csv`)](/downloads/b06-solar-irradiance-1h.data.csv) — paired with [Build from Scratch](/en/getting-started/build-from-scratch)
- [Official AI MCP Workflow Skill (`pies-mcp-workflow.zip`)](/downloads/pies-mcp-workflow.zip) — paired with [MCP Quick Start](/en/ai-mcp/mcp-quick-start)
- [Sample Device Prototype (`example-electric-heater.device.yaml`)](/downloads/example-electric-heater.device.yaml) · [Zero-SDK Evaluator Plugin (`example-peak-audit.algorithm.zip`)](/downloads/example-peak-audit.algorithm.zip) — paired with [Device Models &amp; Plugins](/en/developer/models-and-plugins)
:::

## Documentation Directory

| Page | Audience &amp; Scope |
| :--- | :--- |
| [Installation &amp; Deployment](/en/getting-started/installation) | One-command Windows / Linux / macOS install, Docker Compose, `pies.toml`, security baseline, plugin upgrades, and backup/restore |
| [Quick Start: Your First Calculation](/en/getting-started/quick-start) | 5-minute walkthrough: import a starter package, validate, run a 1-year optimization, and export 21-sheet Excel reports |
| [Build a Project from Scratch](/en/getting-started/build-from-scratch) | ~1-minute 5-year office campus PV + storage tutorial covering Data Generator DAGs, 2h storage constraints, and difference NPV/IRR |
| [User Manual (8 Illustrated Chapters)](/en/user-guide/) | Module-by-module visual reference covering projects &amp; versions, modeling, data, finance/planning/calc setup, tasks, results, admin, and limits |
| [Two Starter Case Tutorials](/en/tutorials/basic-cases) | Side-by-side comparison of NPV maximization vs. cost minimization, fixed vs. variable O&amp;M, and IRR semantics |
| [Engineering Case Validation Report](/en/tutorials/engineering-validation) | Anonymized 25-year `438,288`-step PV + storage benchmark: full physical residual `≤ 3.03×10⁻⁹ kW`, 26-year tax NPV rel. error `≤ 6.75×10⁻¹⁵`, and convergence analysis |
| [Extensions &amp; Public Contracts](/en/developer/) | [Extension Architecture &amp; Boundaries](/en/developer/) · [14 Public JSON Schemas, File Formats &amp; v2.0.0 Policy](/en/developer/contracts) |
| [Device Models &amp; Plugins Quick Start](/en/developer/models-and-plugins) | End-to-end guide to authoring and validating a `.device.yaml` prototype and zero-SDK Python evaluator plugin (with downloads) |
| [MCP Quick Start](/en/ai-mcp/mcp-quick-start) | Issue scoped MCP tokens, configure AI clients, verify security boundaries, and run the 59-tool progressive-disclosure workflow |
| [Installation &amp; Usage FAQ](/en/faq/) | Actionable troubleshooting across installation, baselines, modeling, data DAGs, finance/solver, Extensions, and MCP |
| [Knowledge Base](/en/knowledge/) | Full-horizon MILP planning fundamentals, TOU tariffs & after-tax difference evaluation, and PV + storage sizing practice |
| [Online Interactive Demo (demo.pies.maopao.fun)](https://demo.pies.maopao.fun/) | Zero-install authentic workbench preview with 4 anonymized precomputed projects (topology, datasets, optimal sizing, cash flows, dispatch curves & sealed Excel; login `demo` / `pies-demo-2026`) |
| [Product Introduction](/en/overview/product-introduction) | Unified positioning, three standard descriptions, 6-step workflow, full 11-device &amp; 8-plugin inventory, and showcase summary |
| [Capabilities, Scenarios &amp; Boundaries](/en/overview/capabilities-and-boundaries) | Target vs. non-target fit, 7 core module capabilities, explicit hard limits, and typical scenario quick reference |
| [Bilingual Glossary](/en/reference/glossary) | Authoritative English–Chinese engineering terminology and verbatim UI control labels |
| [v2.0.0 Release Checklist](/en/reference/v2-checklist) | Tracking gates between the verified `pIES v1.11.0` baseline and the upcoming `v2.0.0` public release |
