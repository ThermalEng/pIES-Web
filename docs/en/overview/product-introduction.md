---
title: Visual Multi-Energy Modeling, 8,760-Hour MILP Sizing & Tax Finance
description: Overview of pIES capabilities, 6-step visual workflow, multi-energy carriers, built-in 11 device prototypes and 8 plugins, community ecosystem, and 10-year campus showcase.
---

# pIES Integrated Energy System Platform Overview

## Overview

**pIES** is an open-source integrated energy system planning and financial workbench built for frontline energy, HVAC, electrical, and consulting engineers—uniting **visual modeling, lifecycle optimization and financial evaluation, and direct AI-assisted reporting** around three core values:

- **Free**: Open-source under MPL-2.0 with zero commercial license fees; models, data, and computation stay locally under your control.
- **Easy to Use**: Zero-code visual modeling with a built-in industrial solver and full tax-finance engine; connect your AI assistant to clean raw data, run multi-scenario studies, and draft reports grounded in sealed results.
- **Flexible**: Device models, regional tax/finance presets, data generators, and solvers are completely modular—combine or customize any component without black-box lock-in.

> Evaluating alternatives? Read our [IES &amp; Microgrid Software Comparison (pIES vs Excel, HOMER, EnergyPRO &amp; PyPSA)](/en/overview/comparison).

---

## Key Highlights

| Key Highlight | What pIES Delivers | Engineering Value |
| :--- | :--- | :--- |
| **1. Visual Modeling &amp; Inline Economics** | Select self-contained device prototypes onto the canvas (**Copy-on-Drop**) and enter technical specs, tariffs, or CAPEX/O&amp;M directly in **Physical &amp; Data / Economics / Advanced**. | Diagrams and cost sheets stay synchronized from a single source with automatic carrier and unit validation. |
| **2. Lifecycle Multi-Year Optimization** | Built-in industrial MILP model compiler and open-source HiGHS solver jointly optimize `15min`, `30min`, or `1h` continuous operation and capacities across 10–25 years. | Captures seasonal curtailment, multi-day storage dynamics, and calendar-month peak demand with auditable global optimality certificates (Gap). |
| **3. Region-Agnostic Tax &amp; Incremental Evaluation** | Contract-extensible financial engine applying replaceable regional tax presets (`FinanceProfile`) and project overrides, taxing candidate and frozen baseline separately to compute incremental (with-vs-without) cash flows. | Outputs after-tax NPV, IRR, static/dynamic payback, VAT/tax credit pools, depreciation, income tax, and terminal salvage recovery in one pass. |
| **4. Direct AI-Assisted Reporting** | Materialize immutable datasets via an acyclic Data Generator DAG, seal every completed run as read-only evidence, export CN/EN Excel workbooks, and connect AI assistants over MCP to clean data, compare scenarios, and draft reports. | Compresses data cleanup, scenario sweeps, and feasibility report drafting into a traceable, evidence-backed workflow. |

---

## Core Architecture & 6-Step Standard Workflow

Engineers with zero programming background can complete an end-to-end study simply by following the six stages arranged along the **Project Workspace** sidebar:

<figure class="pies-figure">
  <img src="/images/diagrams/pies-workflow-en.svg" alt="pIES 6-step engineering workflow diagram: Project Creation and 4-Field Baseline, System Modeling, Data DAG, Configuration Setup, Validation and Isolated Container Solve, and Results, Scheme Application, and Exports" />
  <figcaption>Figure 1: Standard 6-step engineering workflow in pIES, aligned with the Project Workspace navigation sequence.</figcaption>
</figure>

### Five Core Concepts Explained Simply

Before starting your first model, keep five foundational concepts in mind (full definitions live in the [Bilingual Glossary](/en/reference/glossary)):

1. **4-Field Project Baseline**: Four settings locked once when creating a project—time resolution (`15min`, `30min`, or `1h`), start year (Gregorian integer year used to derive Feb 29 leap years automatically), operating years (e.g., `10` or `25`), and scenario mode—keeping every dataset and financial sheet synchronized.
2. **Self-Contained Device Prototype**: A library template bundling parameters, ports, equations, optional default economics, and seed CSVs. Dragging one onto the canvas performs a deep **Copy-on-Drop**, insulating existing projects from future catalog updates.
3. **Existing vs. New Asset Dichotomy (`existing` / `new`)**: `existing` devices and utility grid/fuel boundaries accept energy tariffs and demand charges only; `new` devices accept multi-category construction CAPEX and maintenance only—preventing double counting.
4. **Data Generator DAG**: A directed acyclic graph chaining official or custom `data_generator` plugins so clicking **Regenerate All** materializes reproducible, immutable dataset versions in deterministic order instead of mutating data behind the scenes during solving.
5. **Sealed Evidence**: An immutable, read-only package combining frozen input snapshots, solver primals, hourly curves, and financial schedules—serving as the sole source of truth for UI charts, Excel exports, and AI reports.

---

## Multi-Energy Carriers & Wiring Rules

pIES models coupled energy conversion and storage across four physical energy carriers—consistent in color across the modeling canvas, results charts, and documentation diagrams:

<figure class="pies-figure">
  <img src="/images/diagrams/pies-multi-energy-carriers-en.svg" alt="pIES four energy carriers (Electricity, Heat, Cooling, Gas) and multi-energy conversion flow diagram" />
  <figcaption>Figure 2: Color-coded energy carriers and coupled conversion pathways across pIES devices.</figcaption>
</figure>

- <span class="pies-carrier pies-carrier--elec">Electricity</span>: Utility grid connections, PV arrays, per-unit power output sources, battery storage, electric loads, and power input to heat pumps and electric chillers.
- <span class="pies-carrier pies-carrier--heat">Heat</span>: Gas boilers, heat pump heating output, thermal transport pipes, and heat loads.
- <span class="pies-carrier pies-carrier--cool">Cooling</span>: Electric chiller output and cooling loads (with an absorption chiller prototype also available in `pIES-Market`).
- <span class="pies-carrier pies-carrier--gas">Gas</span>: Fuel supply boundaries and gas boiler inputs (supporting volumetric flow units such as `m³` / `m³/h` converted automatically by lower heating value).

When wiring ports on the canvas, pIES enforces carrier compatibility and directional consistency automatically so incompatible media or reversed connections are caught immediately.

---

## Community Ecosystem &amp; Official Suite

pIES is built on an open, modular architecture that is **ready out of the box and customizable across every layer**:

- **Shipped Official Suite &amp; Extensions**: Built-in with **11 generic self-contained device prototypes** and **8 core plugins**, while **Extensions** delivers **9 additional official artifacts** from **`pIES-Market`** (5 specialized device prototypes + 4 extension algorithm and evaluator plugins—**28 official artifacts** in total), continuously expanding with shared regional / utility TOU tariffs, local financial/tax presets, and industry equipment models.
- **Region-Agnostic &amp; Fully Customizable**: Tariffs, tax rules, and device models are contract-driven rather than hard-coded to any single country. Without editing core source code or using any private SDK, users can build and share custom **device models**, **regional `FinanceProfile` tax presets**, **data generators**, **evaluators**, or custom **optimization solvers**. Evaluation plugins support pre-run indicator previews, visual dropdown bindings to canvas ports and reference factor presets (including dynamic time-varying factor series), and automatic bilingual Chinese/English evaluation reports. See [Developer Guide](/en/developer/) and [pIES-Market](https://market.pies.maopao.fun/) for technical contracts and the live catalog.

<figure class="pies-figure">
  <img src="/images/brand/showcase-ecosystem-en.png" alt="pIES Extensions workspace displaying built-in device models and algorithm plugins" />
  <figcaption>Figure 3: The global Extensions workspace managing local device prototypes, computation plugins, and pIES-Market artifacts.</figcaption>
</figure>

### 1. Preinstalled 11 Generic Device Prototypes

| # | English Name | Chinese Name | Physical Role &amp; Typical Modeling Use |
| :---: | :--- | :--- | :--- |
| 1 | Photovoltaic (PV) | 光伏 | Converts solar irradiance and ambient temperature into AC electricity using STC reference conditions, with default CAPEX and O&amp;M |
| 2 | Capacity-normalized Electric Output | 单位装机出力（电） | Scales a normalized per-unit generation curve by rated capacity for wind, hydro, or pre-computed generation profiles |
| 3 | Battery Storage | 电池储能 | Bidirectional electrical storage tracking charge/discharge efficiencies, SOC bounds, and capacity/power CAPEX &amp; O&amp;M |
| 4 | Heat Pump | 热泵 | Electrically driven heating unit supporting constant or series COP and capacity optimization |
| 5 | Gas Boiler | 燃气锅炉 | Consumes natural gas via LHV and thermal efficiency to supply heat for base load, peaking, or baseline comparison |
| 6 | Electric Chiller | 电制冷机 | Vapor-compression chiller converting electricity into cooling capacity |
| 7 | Grid Connection | 电网连接 | Bidirectional campus utility boundary supporting TOU rates, monthly demand charges, and tiered tariffs |
| 8 | Transport Pipeline | 传输管道 | Directional carrier pipeline modeling transport capacity and proportional losses |
| 9 | Electric Load | 电负荷 | Predefined hourly electricity demand sink bundled with seed sample load CSVs |
| 10 | Heat Load | 热负荷 | Predefined hourly heating demand sink bundled with seed sample load CSVs |
| 11 | Cooling Load | 冷负荷 | Predefined hourly cooling demand sink bundled with seed sample load CSVs |

### 2. Preinstalled 8 Official Plugins

| Plugin Kind | Count | Included Modules | Responsibility |
| :--- | :---: | :--- | :--- |
| Data Generator | 5 | Sample load synthesis, TOU tariff builder, repeat/growth extrapolation, seasonal joint synthesis, cross-resolution resampling | Synthesizes and aligns reproducible multi-year load and tariff series via a pre-solve DAG |
| Matrix Generator | 1 | Full-horizon MILP compiler | Compiles multi-energy equations, device-bound economics, and planning rules into standard MILP formulations |
| Solver | 1 | Open-source industrial HiGHS solver | Delivers LP/MILP convergence and certified global optimality bounds |
| Evaluator | 1 | Full tax-finance evaluation engine | Computes lifecycle after-tax cash flows, NPV, IRR, payback periods, and incremental comparison statements using replaceable regional tax presets |

### 3. Additional 9 Official Artifacts in `pIES-Market` (28 Official Artifacts Total)

When your study requires specialized conversion units, carbon accounting, or reference solvers, install any of these 9 official reference artifacts from `pIES-Market` via **Extensions**:

- **5 Reference Device Prototypes**: Absorption Chiller, Gas CHP Unit, Sample Solar PV Device, Thermal Energy Storage Tank, and Wind Turbine.
- **4 Reference Algorithm &amp; Evaluator Plugins**: Reference Python HiGHS Solver, Economic Dispatch Reference, Carbon &amp; Reliability Evaluator, and Sample Carbon Evaluator.

---

## 10-Year Campus Showcase & Instant Examples

The figures below summarize a live run of our **10-year industrial campus PV + battery + heat pump planning study** (87,648 continuous hourly steps), evaluating **① existing utility grid + gas boiler baseline** against **② jointly optimized PV + battery + air-source heat pump** under after-tax incremental (with-vs-without) financial evaluation. Currency and tax rules in pIES are **region-agnostic and contract-extensible**—the CNY / Chinese tax numbers below simply reflect one replaceable `FinanceProfile` preset:

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Optimal PV Capacity</div>
    <div class="pies-kpi-value">1,200 kWp</div>
    <div class="pies-kpi-sub">Jointly sized with storage &amp; heat pump</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Optimal Storage / Heat Pump</div>
    <div class="pies-kpi-value">1,000 kWh</div>
    <div class="pies-kpi-sub">Battery + 269.9 kW Heat Pump</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">CAPEX / Incremental NPV</div>
    <div class="pies-kpi-value">5.305M CNY</div>
    <div class="pies-kpi-sub">After-tax difference NPV = +9.497M CNY</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">IRR / Dynamic Payback</div>
    <div class="pies-kpi-value pies-kpi-value--pos">30.9%</div>
    <div class="pies-kpi-sub">3.94 years · Gap = 0.0%</div>
  </div>
</div>

| Evaluation Metric | Result | Engineering &amp; Financial Basis |
| :--- | ---: | :--- |
| Horizon &amp; Time Steps | 87,648 steps | `1h` continuous hourly resolution across 10 years |
| Optimal PV Capacity | 1,200 kWp | Jointly solved by the built-in MILP compiler and HiGHS solver |
| Optimal Battery Storage | 1,000 kWh | Peak shaving and TOU tariff arbitrage across seasons |
| Optimal Air-Source Heat Pump | 269.9 kW | Electrifies campus heat supply alongside gas boiler peaking |
| Total Capital Expenditure (CAPEX) | 5.305M CNY | Aggregated strictly from new devices' construction cost items |
| After-Tax Incremental NPV | +9.497M CNY | Incremental (with-vs-without) cash flows against the frozen baseline |
| Internal Rate of Return (IRR) | 30.9% | Unique non-negative root on project after-tax incremental flows |
| Dynamic Payback Period | 3.94 years | Discounted cumulative incremental net cash flow break-even |
| Proven Optimality Gap | 0.0% | Global optimum mathematically certified inside planning bounds |

<figure class="pies-figure">
  <img src="/images/brand/showcase-results-light-en.png" alt="Results Overview page showing NPV +9.497M CNY, IRR 30.9%, dynamic payback 3.94 years, and 11-year cashflow chart" />
  <figcaption>Figure 4: Results → Overview displaying optimal sizing, core KPIs, and the 11-year project cash flow profile.</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/brand/showcase-results-planning-sol-en.png" alt="Optimal planning solution table and Gap 0.0% optimality proof" />
  <figcaption>Figure 5: Planning solution details certifying global optimality at Gap = 0.0%.</figcaption>
</figure>

::: tip Try Ready-Made Offline Examples in One Minute
Download either starter project package below and import it from **Project Workspace** to run a complete solve without preparing external CSVs:
- [Campus PV and Gas Heating (`campus-pv-gas.zip`)](/downloads/campus-pv-gas.zip)
- [Campus Heat Pump (`campus-heat-pump.zip`)](/downloads/campus-heat-pump.zip)
:::

---

## AI MCP Collaboration & Open-Source License

### Built-In MCP Collaboration

pIES natively supports the standard Model Context Protocol (MCP), allowing external AI clients to assist with spreadsheet cleanup, draft modeling, and multi-scenario analysis without repository access or local backdoors:

- **End-to-End Engineering Assistance**: Supports reading project baselines, editing topology and data drafts, running preflight validation, launching multi-scenario comparisons, and reading sealed results so every number in AI-drafted reports traces back to verified outputs.
- **Scoped Access &amp; Guardrails**: External AI clients authenticate using scoped credentials issued in **Settings**. Credentials default to read/draft only; compute execution requires explicitly enabling **Allow compute task submission &amp; scheme selection** at issuance. Project deletion, administration, password rotation, and credential management are never exposed over MCP.
- **Official Workflow Skill &amp; Reference**: Download the lightweight methodology package ([`pies-mcp-workflow.zip`](/downloads/pies-mcp-workflow.zip)) to guide AI agents through baseline checks, preflight validation, and evidence-grounded report drafting. See [MCP Quick Start](/en/ai-mcp/mcp-quick-start) and [Developer Guide](/en/developer/) for connection setup and full protocol details.

### Open-Source License

pIES is released under the **[Mozilla Public License 2.0 (MPL-2.0)](https://github.com/ThermalEng/pIES/blob/master/LICENSE)**—free for engineering consulting, academic research, and internal enterprise deployment.
