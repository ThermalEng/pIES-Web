---
title: "Introducing pIES: Free Open-Source Integrated Energy Planning Workbench"
description: "pIES supports visual electricity, heat, cooling, and gas modeling, joint capacity and dispatch optimization, and full-horizon after-tax financial evaluation—solving a 25-year, 438,288-step industrial PV benchmark in 5 min 21 s."
ogImage: /images/news/en/b18-01-results-overview.png
---

# Introducing pIES: Free Open-Source Integrated Energy Planning Workbench

<span class="pies-badge">Product Release · v2.0.0 · MPL-2.0 Open Source</span>

> "How much CAPEX do we save by dropping the battery down one size—and what happens to the IRR?"
>
> Answering the first question takes one glance at a vendor quote. Answering the second means redoing half the engineering workflow from scratch.
>
> You switch back to your modeling tool, resize the battery, and rerun full-year dispatch. You export 8,760 hourly grid imports to Excel, apply peak/flat/valley tariffs, and pull monthly maximum demand charges one month at a time. Then you update CAPEX, depreciation, and after-tax cash flows—only to stop when a nagging question hits:
>
> **If the battery is smaller now, should it still charge and discharge on the exact same schedule?**

Today, we are releasing **pIES**, a free, open-source integrated energy system (IES) planning workbench for industrial parks, commercial campuses, and building clusters. It supports multi-energy co-planning across electricity, heat, cooling, and gas alongside full-lifecycle financial evaluation.

Our goal is simple: make system assembly feel as intuitive as HOMER, while keeping algorithms and financial rules as open and customizable as PyPSA.

Engineers build energy topologies on a visual canvas, define equipment specs and economics, and import or synthesize load, weather, and tariff time series. Based on your investment objective, **pIES simultaneously optimizes equipment capacities and step-by-step operating dispatch**, returning recommended sizing, hourly curves, and year-by-year cash flows.

For real-world engineering evaluation, pIES embeds time-of-use (TOU) tariffs, calendar-month peak demand charges, and contract-driven tax presets directly inside the optimization. Tariffs and tax regimes in pIES are region-agnostic and replaceable via `FinanceProfile` presets (the campus cases below use CNY and regional tax settings to illustrate one complete preset). Design and investment teams can compare alternatives against a frozen baseline and export Chinese or English multi-sheet Excel workbooks ready for feasibility reviews. Connected via AI interfaces, **everything from data cleanup to an audited comparison report can start from a single prompt.**

<figure class="pies-figure">
  <img src="/images/news/en/b18-01-results-overview.png" alt="pIES office campus PV + storage Results Overview showing CAPEX, financial KPIs, and annual cash flows" />
  <figcaption>Figure 1 | Office campus PV + storage planning results. The Overview dashboard consolidates CAPEX, investment returns, and annual net cash flows.</figcaption>
</figure>

## 1. From System Modeling to Investment Decisions in One Workbench

### 1.1 Engineering Intuition Without Code Overhead

On the pIES canvas in **System Modeling**, engineers drag in grid connections, PV arrays, batteries, and loads, wire them according to physical energy flow, and configure capacity bounds, technical parameters, CAPEX, and O&amp;M costs directly on each device.

pIES natively supports electricity, heat, cooling, gas, and custom carriers, color-coding connections by energy type and validating carrier compatibility and flow direction automatically as you wire components.

<figure class="pies-figure">
  <img src="/images/news/en/b18-02a-modeling-economics.png" alt="Office campus PV + storage canvas wiring grid, PV, battery, and electric load with device-bound Economics inspector on the right" />
  <figcaption>Figure 2a | Modeling canvas for the office campus PV + storage case. Initial device ratings and solver-recommended planning capacities can differ.</figcaption>
</figure>

**pIES supports multi-resolution time series.** Import field measurements using canonical step CSV templates, or synthesize profiles using built-in **data generators**. Datasets can be bound many-to-one across canvas devices, and whenever a base assumption or tariff rule changes, a single regeneration updates every downstream dependent profile.

All time series include visual **Data Preview**, allowing engineers to verify cumulative demand, peak load, peak-to-valley tariff spreads, and peak/trough daily profiles before running the solver.

<figure class="pies-figure">
  <img src="/images/news/en/b18-02b-data-generators.png" alt="Data management view for the office campus case listing hourly electric load, TOU electricity tariff, and solar irradiance profiles" />
  <figcaption>Figure 2b | The office campus case imports 8,760 hourly solar irradiance values from CSV and generates hourly electric load and TOU grid tariffs with built-in tools.</figcaption>
</figure>

### 1.2 Co-Optimizing Equipment Sizing and Dispatch Strategy

Whether expanding battery storage pays off depends on how much electricity cost the added capacity actually saves over the operating horizon. pIES **jointly optimizes equipment capacities and hourly dispatch**, weighing incremental bill savings directly against equipment CAPEX and O&amp;M.

In our office campus optimization case, the solver does more than select **600 kWp of PV and 400 kWh / 200 kW of battery storage** (total construction investment **2.58M CNY**). Its hourly dispatch reveals a genuine system-level trade-off: during the **15:00–17:00** peak window (`1.10 CNY/kWh`), the model deliberately withholds energy in the battery rather than draining it early, holding charge until **18:00–22:00**. When solar output drops to zero and campus load hits the monthly peak of `366.4 kW`, the battery discharges continuously to cap monthly grid demand cleanly at **302.1 kW**. Under this tariff structure, trimming the monthly demand charge saves more money than discharging solely for afternoon kWh arbitrage.

<figure class="pies-figure">
  <img src="/images/news/en/b18-03-results-curves-mar1-3d.png" alt="pIES Engineering & Curves view showing 3 consecutive days (March 1–3, 2026) of battery SOC and hourly multi-energy power dispatch" />
  <figcaption>Figure 3 | Continuous 3-day dispatch window from March 1–3, 2026 (steps 1416–1487, 72 raw hourly points): showing zero midday grid import, held battery state-of-charge across afternoon peak hours, and evening peak shaving capped at the 302.1 kW monthly demand ceiling.</figcaption>
</figure>

### 1.3 Auditable Engineering and Financial Deliverables

pIES itemizes equipment investments, utility energy bills, taxes, and terminal salvage recovery in structured financial schedules. Reviewers can scan the executive KPI summary or drill down year by year into cash flows, monthly demand bills, and asset book values. Whenever vendor quotes or utility tariffs change, one recalculation refreshes the entire deliverable package.

<figure class="pies-figure">
  <img src="/images/news/en/b18-04-results-finance-tax.png" alt="Financials & Cash Flows tab for the PV + storage retrofit showing annual cash flows with terminal salvage recovery" />
  <figcaption>Figure 4 | Financials &amp; Cash Flows for the retrofit scheme. The companion Excel workbook includes 21 worksheets covering equipment sizing, demand bills, asset book values, and annual cash flows.</figcaption>
</figure>

## 2. 25 Years, 438,288 Consecutive Steps — Zero Compromises on Horizon Depth

Using a handful of typical days to extrapolate 25-year project economics is a common industry shortcut. Once multi-day storage carryover, seasonal drift, and calendar-month peak demand billing come into play, those omitted time steps often turn into real-world revenue shortfalls after commissioning.

Engineers rightly ask whether a free graphical workbench can handle large, multi-decade studies without silent simplification. pIES avoids horizon shortcuts at the modeling layer: it expands equipment physics and boundary constraints across every consecutive time step into a full-horizon mixed-integer linear program (MILP), solved globally by the industrial-grade open-source solver **HiGHS**.

In an **8-core, 16 GiB RAM** container benchmark, a **25-year** (`2026–2050`, including `6` leap years) half-hourly (`30min`) industrial park PV planning study solved all **438,288 consecutive steps** end-to-end in **5 min 21 s** (core solve **73.9 s**), peaking at **5.01 GiB** RAM with proven **Gap 0.0%**. The solver selected **3,680 kWp** (`12.678M CNY` CAPEX, delivering a 26-year after-tax **NPV of +0.8273M CNY** at a `6.3%` discount rate and **7.1%** after-tax IRR).

<figure class="pies-figure">
  <img src="/images/news/en/b18-05-case1-25y-results.png" alt="25-year industrial park PV investor capacity planning results showing optimal sizing and financial KPIs" />
  <figcaption>Figure 5 | Benchmark run in an 8-core, 16 GiB container: 438,288 half-hour steps over 25 years solved with HiGHS in 73.9 s (Gap = 0.0%).</figcaption>
</figure>

Independent verification scripts checked physical power balance at every half-hour step and recomputed cash flows across the 1-year construction period and 25-year operating horizon—covering VAT credit carry-forward, surtaxes, straight-line depreciation, corporate income tax, and terminal salvage recovery. Rounded to the cent, the independent after-tax NPV matched pIES identically. See the full reconciliation in the [Engineering Case Validation Report](/en/tutorials/engineering-validation).

## 3. More Than Ready-Made Software — An Open Computation Platform

pIES lets engineering teams package proven device models, regional tariff/tax rules, and custom evaluators for reuse across projects. When a project adopts new hardware or utility rules change, engineers update only the relevant module while preserving the rest of the system topology.

By decoupling volatile assumptions behind open public contracts, pIES makes data generators, device physics, and solvers customizable, shareable across teams, and optionally publishable to the community market.

<figure class="pies-figure">
  <img src="/images/news/en/b18-06-extensions-desktop.png" alt="Four reusable extension types in pIES: Device Models, Load & Tariff Templates, Regional Tax Presets, and Algorithms & Evaluators" />
  <figcaption>Figure 6 | Reuse one device catalog across campuses—swap regional tariffs and tax presets to evaluate a project under local rules.</figcaption>
</figure>

pIES currently provides **28 official components and extensions**: 19 ship bundled out of the box, and 9 more can be installed on demand from **pIES-Market** via **Extensions**.

<figure class="pies-figure">
  <img src="/images/news/en/b18-07-extensions-market.png" alt="Extensions hub in local mode showing built-in device models and algorithm plugins" />
  <figcaption>Figure 7 | 11 generic device models and 8 core plugins come pre-installed; pIES-Market offers absorption chillers, thermal storage tanks, wind turbines, and more.</figcaption>
</figure>

## 4. AI-Assisted Modeling and Evidence-Grounded Reporting

<figure class="pies-figure">
  <img src="/images/news/en/b18-08-ai-report-desktop.png" alt="Workflow from one engineer prompt to AI input preparation, pIES optimization, and an audited PV + storage report comparing book-value vs zero salvage recovery" />
  <figcaption>Figure 8 | From a single prompt, an AI assistant invokes pIES to optimize campus PV + storage sizing and drafts an investment report comparing returns with and without terminal salvage recovery.</figcaption>
</figure>

pIES connects to compatible AI clients through the **Model Context Protocol (MCP)**. Engineers can authorize an assistant to clean raw inputs, assemble model drafts, and run configuration checks.

To keep human-AI collaboration accountable, pIES enforces strict boundaries: **AI handles data preparation and narrative drafting, the MILP solver and financial engine handle exact math, and engineers retain sign-off.** Once explicitly authorized to submit a run, each solved task freezes an immutable input snapshot and **read-only Sealed Evidence** package. AI reads capacities, dispatch curves, NPV, IRR, and cash flows directly from that sealed record—zero hallucinated numbers, zero silent edits. Learn more in the [MCP Quick Start](/en/ai-mcp/mcp-quick-start).

## 5. Free, Open Source, and Ready to Try Online

pIES is licensed under **MPL-2.0**, allowing free use, modification, and commercial deployment. Teams can self-host via Docker locally or on an internal intranet, keeping project files under their own control. Extensions uploaded to the market can carry their own chosen open-source license; when connecting external AI services, their respective data-handling policies apply.

Opening both source code and computation contracts lets engineers inspect every equation and financial rule while empowering teams to share field-tested models—or build proprietary extensions when needed without touching core code.

### Try the Live Demo

Open the [pIES Live Interactive Demo (demo.pies.maopao.fun)](https://demo.pies.maopao.fun/) in a desktop browser to explore 4 precomputed studies: the office campus PV + storage tutorial, the 25-year industrial park PV benchmark, a campus PV + gas heating case, and a campus heat-pump study.

The online demo runs in read-only mode with full multi-day window inspection of hourly dispatch curves and pre-exported Excel workbooks for selected cases.

### Get the Software & Documentation

- **One-Command Local Install**: Deploy pIES locally or on-premise with Docker via the [Installation & Deployment Guide](/en/getting-started/installation).
- **Hands-On Tutorials & Benchmarks**: Walk through [Build from Scratch](/en/getting-started/build-from-scratch), [Two Starter Cases](/en/tutorials/basic-cases), or the [Engineering Case Validation Report](/en/tutorials/engineering-validation).
- **Plugins & Open Contracts**: Build custom device models and zero-SDK plugins with [Device Models & Plugins](/en/developer/models-and-plugins) and [Public Contracts & Formats](/en/developer/contracts).
- **Source & Feedback**: Visit [ThermalEng/pIES on GitHub](https://github.com/ThermalEng/pIES) or contact us at [pies@team.maopao.fun](mailto:pies@team.maopao.fun).

---

::: info Benchmark & License Notes
- **Case & Kernel Alignment**: Both benchmarks reported above were executed on `pIES v1.11.0`, which shares the same optimization and tax-evaluation kernel as `v2.0.0`. The office campus case uses a 1-year construction period, 5-year operation horizon, `38 CNY/kW·month` monthly demand charge, `0%` VAT rate, and zero effective corporate income tax payable in both baseline and candidate runs.
- **License Terms**: If you distribute modified files covered by `MPL-2.0`, you must make the source code of those modified files available under MPL-2.0 and preserve existing copyright and license notices (see [License, Citation & Contributing](/en/reference/license-citation-contributing)).
:::
