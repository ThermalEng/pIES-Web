---
title: Product Introduction (B01)
description: Unified public positioning, Free/Easy/Flexible pillars, three standard descriptions, key highlights, 6-step workflow, community ecosystem, and verified showcase highlights for pIES.
---

# Product Introduction

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Versioning &amp; Verification Notice
This page defines the unified public product narrative for **pIES `v2.0.0`**. Every feature list, workflow screenshot, device prototype, and numerical result cited here has been verified end-to-end on the **`pIES v1.11.0` (including PR #156)** mainline build. Pre-release items awaiting final `v2.0.0` tagging are marked with `<!-- TODO(v2.0.0) -->` and tracked in the [v2.0.0 Release Checklist](/en/reference/v2-checklist).
:::

<!-- TODO(v2.0.0): Add official v2.0.0 GitHub Release download URL, official documentation domain, and release date once tagged -->

## One-Sentence Positioning & Standard Descriptions

### One-Sentence Positioning

**pIES is a free, easy-to-use, and flexible open-source integrated energy system planning and financial workbench—featuring visual modeling, 8,760-hour lifecycle optimization and finance, and direct AI connection for 4-hour report delivery.**

### Three Core Pillars

- **Free**: Open-source under MPL-2.0 with zero commercial license fees; models, data, and computation stay locally under your control.
- **Easy to Use**: Zero-code visual modeling with a built-in industrial solver and full tax-finance engine; connect your AI assistant directly to go from raw data to a feasibility report in 4 hours.
- **Flexible**: Device models, regional tax/finance presets, data generators, and solvers are completely modular—combine or customize any component without black-box lock-in.

### Three Standard Tiers of Copy

| Tier | Intended Context | Authoritative Public Copy |
| :--- | :--- | :--- |
| **1. Elevator Pitch**<br />(~40 words) | Introductions, summary cards, quick briefings | pIES is a free, easy-to-use, and flexible open-source workbench for integrated energy system planning: visual modeling, 8,760-hour lifecycle optimization and finance, and direct AI connection for 4-hour report delivery. |
| **2. Website &amp; Overview Copy**<br />(~125 words) | Homepage overview, brochure lead, repository intro | Built for industrial parks, campuses, and building-scale multi-energy studies, **pIES (`v2.0.0`)** is free, open-source, zero-code, and launches locally with one Docker command. Engineers assemble electricity, heat, cooling, and gas networks visually and enter CAPEX, O&amp;M, and tariffs directly on each device. Its built-in HiGHS solver optimizes 10–25 years of 8,760-hour operation and sizing while computing VAT credit pools, depreciation, income tax, and difference cash flows—pairing directly with AI assistants to deliver reports in 4 hours and supporting custom devices, regional finance presets, data generators, and solvers through an open ecosystem. |
| **3. Press &amp; Pilot Invitation Copy**<br />(~240 words) | Technical articles, community announcements, pilot onboarding | Released under the **Mozilla Public License 2.0 (MPL-2.0)**, pIES brings visual multi-energy modeling, industrial HiGHS mixed-integer linear programming (MILP) optimization, full-horizon after-tax financial evaluation, and reproducible dataset DAG management into one local browser workbench built around three principles: free, easy to use, and flexible. Out of the box, pIES ships 11 self-contained generic device prototypes and 8 core data, generator, solver, and evaluator plugins—expandable through zero-SDK containerized plugins and a stateless `/api/mcp` server (59 annotated tools, 8 validated prompts, and 5 read-only guide resources). In a verified 10-year campus PV + battery + heat pump study spanning 87,648 hourly steps, pIES certified global optimality (`Gap = 0.0%`); connected directly to an AI assistant, engineers can clean raw spreadsheets, run multi-scenario comparisons, and draft evidence-backed reports in 4 hours with every KPI traced to immutable sealed evidence. |

---

## Key Highlights

| Key Highlight | What pIES Delivers | Engineering Value |
| :--- | :--- | :--- |
| **1. Visual Modeling &amp; Inline Economics** | Select self-contained device prototypes onto the canvas (**Copy-on-Drop**) and enter technical specs, tariffs, or CAPEX/O&amp;M directly in **Physical &amp; Data / Economics / Advanced: Ports &amp; Equations**. | Diagrams and cost sheets stay synchronized from a single source with automatic carrier and unit validation. |
| **2. 8,760-Hour Lifecycle Optimization** | Built-in `ies.generator.highs_milp@1.3.1` and `ies.solver.highs@1.16.1` jointly optimize `15min`, `30min`, or `1h` continuous operation and capacities across 10–25 years. | Captures seasonal curtailment, multi-day storage dynamics, and calendar-month peak demand with proven global optimality (`Gap = 0.0%`). |
| **3. Full Tax &amp; Difference Evaluation** | Embedded financial evaluator (`finance@1.2.0`) applies reusable regional tax presets (`FinanceProfile`) and `FinanceOverrides`, taxing candidate and frozen baseline separately before computing `CF_c - CF_b`. | Outputs after-tax NPV, IRR, static/dynamic payback, VAT credit pools, depreciation, income tax, and terminal salvage recovery in one pass. |
| **4. Direct AI Connection · 4-Hour Reports** | Materialize immutable datasets via an acyclic Data Generator DAG, seal every completed run as read-only evidence, export 21-sheet CN/EN Excel workbooks, or connect AI directly via `/api/mcp`. | Compresses data cleanup, scenario sweeps, and feasibility report drafting into a traceable, evidence-backed workflow. |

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

- **Preinstalled Official Suite**: Every fresh deployment ships locally with **11 generic self-contained device prototypes** and **8 official plugins**, complemented by **9 additional official reference artifacts** in **`pIES-Market`** (5 devices + 4 plugins)—a combined catalog of **28 official artifacts**.
- **Community Market &amp; Shared Presets**: Through the open `pIES-Market` ecosystem, **Extensions** is designed so engineers can **download provincial TOU tariffs, regional financial/tax presets, and common industry energy equipment models in one click**.
- **Customize Every Layer**: Without editing core source code or using any private SDK, users can build and share custom **device models**, **regional financial/tax presets**, **data generators**, **evaluators**, or even swap in custom **optimization solvers**.

<figure class="pies-figure">
  <img src="/images/brand/showcase-ecosystem.png" alt="pIES Extensions workspace displaying built-in device models and algorithm plugins" />
  <figcaption>Figure 3: The global Extensions workspace managing local device prototypes, computation plugins, and pIES-Market artifacts.</figcaption>
</figure>

### 1. Preinstalled 11 Generic Device Prototypes (`r3`, `tier: generic`)

| # | English Name | Chinese Name | Prototype ID | Physical Role &amp; Typical Modeling Use |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Photovoltaic (PV) | 光伏 | `ies.device.pv` | Converts solar irradiance and ambient temperature into AC electricity using STC reference conditions, with default CAPEX and O&amp;M |
| 2 | Capacity-normalized Electric Output | 单位装机出力（电） | `ies.device.power_curve` | Scales a normalized per-unit generation curve by rated capacity for wind, hydro, or pre-computed generation profiles |
| 3 | Battery Storage | 电池储能 | `ies.device.battery` | Bidirectional electrical storage tracking charge/discharge efficiencies, SOC bounds, and capacity/power CAPEX &amp; O&amp;M |
| 4 | Heat Pump | 热泵 | `ies.device.heat_pump` | Electrically driven heating unit supporting constant or series COP and capacity optimization |
| 5 | Gas Boiler | 燃气锅炉 | `ies.device.gas_boiler` | Consumes natural gas via LHV and thermal efficiency to supply heat for base load, peaking, or baseline comparison |
| 6 | Electric Chiller | 电制冷机 | `ies.device.electric_chiller` | Vapor-compression chiller converting electricity into cooling capacity |
| 7 | Grid Connection | 电网连接 | `ies.device.grid_connection` | Bidirectional campus utility boundary supporting TOU rates, monthly demand charges, and tiered tariffs |
| 8 | Transport Pipeline | 传输管道 | `ies.device.transport_pipe` | Directional carrier pipeline modeling transport capacity and proportional losses |
| 9 | Electric Load | 电负荷 | `ies.device.electric_load` | Predefined hourly electricity demand sink bundled with seed sample load CSVs |
| 10 | Heat Load | 热负荷 | `ies.device.heat_load` | Predefined hourly heating demand sink bundled with seed sample load CSVs |
| 11 | Cooling Load | 冷负荷 | `ies.device.cooling_load` | Predefined hourly cooling demand sink bundled with seed sample load CSVs |

### 2. Preinstalled 8 Official Plugins

| Plugin Kind (`kind`) | Count | Artifact ID &amp; Verified Version | Responsibility |
| :--- | :---: | :--- | :--- |
| Data Generator (`data_generator`) | 5 | `ies.data_generator.sample_load@1.0.0`<br />`ies.data_generator.tou_tariff@1.0.0`<br />`ies.data_generator.naive@1.0.0`<br />`ies.data_generator.seasonal_joint@1.0.0`<br />`ies.data_generator.resample@1.0.0` | Parametric sample load synthesis, TOU tariff generation, single-column repeat/growth extrapolation, seasonal joint generation, and cross-resolution resampling |
| Matrix Generator (`generator`) | 1 | `ies.generator.highs_milp@1.3.1` | Compiles multi-energy equations, device-bound economics, and planning rules into standard MPS MILP formulations |
| Solver (`solver`) | 1 | `ies.solver.highs@1.16.1` | Built-in industrial open-source HiGHS 1.16.1 engine delivering LP/MILP convergence and certified optimality bounds |
| Evaluator (`evaluator`) | 1 | `ies.evaluator.finance@1.2.0` | Computes lifecycle after-tax cash flows, NPV, IRR, payback periods, and difference comparison statements |

### 3. Additional 9 Official Artifacts in `pIES-Market` (28 Official Artifacts Total)

When your study requires specialized conversion units, carbon accounting, or reference solvers, install any of these 9 official reference artifacts from `pIES-Market` via **Extensions**:

- **5 Reference Device Prototypes (`r3`)**: Absorption Chiller (`ies.device.absorption_chiller`), Gas CHP Unit (`ies.device.chp`), Sample Solar PV Device (`ies.device.solar_pv_sample`), Thermal Energy Storage Tank (`ies.device.thermal_storage`), and Wind Turbine (`ies.device.wind_turbine`).
- **4 Reference Algorithm &amp; Evaluator Plugins**: Reference Python HiGHS Solver (`ies.solver.highspy_ref@1.1.0`), Economic Dispatch Reference (`ies.algorithm.economic_dispatch@1.1.0`), Carbon &amp; Reliability Evaluator (`ies.evaluator.carbon_reliability@1.0.1`), and Sample Carbon Evaluator (`ies.evaluator.sample_carbon@1.0.1`).

---

## Verified Showcase Run & Instant Examples

The figures below summarize a live **pIES v1.10.0+ / v1.11.0** run of our **10-year industrial campus PV + battery + heat pump planning study** (87,648 continuous hourly steps), evaluating **① existing utility grid + gas boiler baseline** against **② jointly optimized PV + battery + air-source heat pump** under after-tax difference evaluation:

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

| Evaluation Metric | Verified Result | Engineering &amp; Financial Basis |
| :--- | ---: | :--- |
| Horizon &amp; Time Steps | 87,648 steps | `1h` continuous hourly resolution across 10 years |
| Optimal PV Capacity | 1,200 kWp | Jointly solved by `highs_milp@1.3.1` + `highs@1.16.1` |
| Optimal Battery Storage | 1,000 kWh | Peak shaving and TOU tariff arbitrage across seasons |
| Optimal Air-Source Heat Pump | 269.9 kW | Electrifies campus heat supply alongside gas boiler peaking |
| Total Capital Expenditure (CAPEX) | 5.305M CNY | Aggregated strictly from `new` devices' `construction[]` items |
| After-Tax Incremental NPV | +9.497M CNY | `difference` mode (`CF_c - CF_b`) against frozen baseline |
| Internal Rate of Return (IRR) | 30.9% | Unique non-negative root on project after-tax incremental flows |
| Dynamic Payback Period | 3.94 years | Discounted cumulative incremental net cash flow break-even |
| Proven Optimality Gap | 0.0% | Global optimum mathematically certified inside planning bounds |

<figure class="pies-figure">
  <img src="/images/brand/showcase-results-light.png" alt="Results Overview page showing NPV +9.497M CNY, IRR 30.9%, dynamic payback 3.94 years, and 11-year cashflow chart" />
  <figcaption>Figure 4: Results → Overview displaying optimal sizing, core KPIs, and the 11-year project cash flow profile.</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/brand/showcase-results-planning-sol.png" alt="Optimal planning solution table and Gap 0.0% optimality proof" />
  <figcaption>Figure 5: Planning solution details certifying global optimality at Gap = 0.0%.</figcaption>
</figure>

::: tip Try Ready-Made Offline Examples in One Minute
Download either starter project package below and import it from **Project Workspace** to run a complete solve without preparing external CSVs:
- [Campus PV and Gas Heating (`campus-pv-gas.zip`)](/downloads/campus-pv-gas.zip)
- [Campus Heat Pump (`campus-heat-pump.zip`)](/downloads/campus-heat-pump.zip)
:::

---

## AI MCP Collaboration & Open-Source License

### Built-In MCP Collaboration (`pIES v1.11.0`)

pIES exposes a stateless Streamable HTTP MCP endpoint (`/api/mcp`, JSON-RPC 2.0) so external AI clients can assist with spreadsheet cleanup, draft modeling, and multi-scenario analysis without repository access:

- **Full MCP Capability Surface**: **59 tools** with explicit MCP safety `annotations`, **8 strictly validated built-in prompts**, **5 read-only guide resources** (`pies://guide/{start,concepts,modeling,results,extensions}`), the `pies://manual/{locale}/{doc_id}` resource template, **14 compact `outputSchema`s**, progressive `summary` disclosure, and single-source diagnostics shared with the web UI.
- **Scoped Access &amp; Guardrails**: External AI clients authenticate using Bearer tokens issued in **Settings** (`P_MCP = P_user ∩ P_token`). Credentials default to read/draft only; compute execution requires explicitly enabling **Allow compute task submission &amp; scheme selection** at issuance. Project deletion, `/admin`, password rotation, and MCP credential management are never exposed over MCP.
- **Official Workflow Skill**: Download the lightweight methodology package ([`pies-mcp-workflow.zip`](/downloads/pies-mcp-workflow.zip)) to guide AI agents through baseline checks, preflight validation, and evidence-grounded report drafting.

### Open-Source License

pIES is released under the **[Mozilla Public License 2.0 (MPL-2.0)](https://github.com/ThermalEng/pIES/blob/master/LICENSE)**—free for engineering consulting, academic research, and internal enterprise deployment.
