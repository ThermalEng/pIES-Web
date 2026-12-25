---
title: Capabilities, Scenarios & Boundaries
description: Clear guide to who pIES is built for, what its 7 core modules do, explicit hard boundaries and non-goals, and typical engineering use cases.
---

# Capabilities, Scenarios & Boundaries

Knowing what an engineering tool **cannot** do is just as important as knowing what it excels at. This guide outlines who pIES serves best, what each of its seven core modules delivers, explicit hard boundaries, and typical engineering use cases.

---

## Who It Is For vs. Who It Is Not For

| Dimension | Strong Fit for pIES | Out of Scope (Use Specialized Software Instead) |
| :--- | :--- | :--- |
| **Target Users** | Campus/building energy planners, HVAC, electrical, and consulting engineers; academic research and teaching teams needing auditable math and cash flows | Operators seeking a multi-tenant high-availability public SaaS; corporate accounting teams filing statutory tax returns |
| **Modeling Domain** | Multi-energy capacity sizing and 8,760-hour dispatch across electricity, heat, cooling, and gas over 10–25 year horizons (linear / MILP models) | Millisecond/second electromagnetic transients, AC nonlinear power-flow / short-circuit studies, or dynamic CFD hydraulic pipe networks |
| **Financial Scope** | Whole-project **after-tax** cash flows covering TOU tariffs, monthly demand charges, VAT credit pools, depreciation, CIT, salvage, and incremental (with-vs-without) cash-flow analysis | Debt scheduling, equity-leveraged IRR modeling, automatic multi-currency FX conversion, or legal tax return generation |
| **Hosting &amp; Privacy** | Small teams or individual engineers wanting one-command private deployment on Docker where load data and tariffs stay on-premise | Hosts without Docker / Docker Compose v2, or air-gapped environments where initial image pulling or offline image loading is unavailable |
| **AI Collaboration** | Engineers pairing with Streamable HTTP MCP clients to clean messy Excel files, edit drafts, run sensitivity comparisons, and draft reports from sealed outputs | Workflows expecting AI to invent unverified numbers or perform administrative user deletion, password changes, or credential issuance over MCP |

---

## Capabilities & Boundaries Overview

<figure class="pies-figure">
  <img src="/images/diagrams/pies-capability-boundary-en.svg" alt="pIES capability boundary and isolation architecture diagram covering core workbench domains, zero-SDK plugin isolation, MCP token scoping, and explicit non-goals" />
  <figcaption>Figure 1: Core workbench domains, containerized plugin isolation, MCP permission boundaries, and explicit non-goals in pIES.</figcaption>
</figure>

---

## What the 7 Core Modules Can Do

### 1. System Modeling (`System Modeling`)

- **Visual Multi-Energy Modeling Canvas**: Select any of 11 preinstalled generic self-contained prototypes (`r4` revision using `regional_economics` defaults with embedded `data/*.csv` retired) or Market/custom prototypes onto the canvas. **Copy-on-Drop** deep-clones each prototype into an independent project node free from global library uninstall locks.
- **Carrier-Checked Port Wiring**: Wire electricity, heat, cooling, and gas ports with directional flow highlighting while pIES validates carrier compatibility and interface closure automatically.
- **Device-Bound Economics (`existing` vs. `new`)**: Configure economics right inside each node's **Economics** tab: `existing` devices and grid/gas boundaries accept `constant`, `time_series` (bound directly to `data_full` columns in unified `ies.device-data`), and `monthly_tiered` tariffs (with signed monthly linear offsetting for negative spot prices) plus optional `max_capacity_charge` (legacy `monthly_daily` is retired; expand 12-month typical-day TOU schedules into `time_series` / `data_full` via `ies.data_generator.monthly_tou@2.0.0`); `new` devices accept multi-category `construction[]` and composable `maintenance[]` (`annual_constant`, `annual_series`, `interface_flow`) with automatic `optional` construction gating.
- **Advanced Overrides &amp; Library Save-Back**: Unlock **Advanced: Ports &amp; Equations** when needed to inspect or customize declarative equations, or save any customized node back into your local device library.

### 2. Data & Dataset DAG (`Data`)

- **Canonical Step CSV Upload &amp; Reuse**: Upload contiguous `step = 0` unified device and price data (`ies.device-data@1.0.0`, which carries both device operating data and time-varying price columns; legacy `ies.price-series` is merged and retired in `v2.0.0`) without `# device_id` coupling. Modes cover `constant`, full-horizon `data_full`, and upstream staging `data_raw` (legacy `data_repeat` is retired). A single multi-column dataset can serve multiple devices or ports, with resolution mismatch filtering built in.
- **Data Generator DAG**: Wire the 7 preinstalled official `data_generator` plugins (`sample_load@2.0.0`, `tou_tariff@3.0.0`, 12-month typical-day expander `monthly_tou@2.0.0`, cycle repeat `naive@2.0.0`, `seasonal_joint@2.0.0`, `resample@2.0.0`, formula synthesizer `formula@1.0.0`) or custom generators via **Generate data series** (or the **`+`** quick entry in System Modeling) into a dependency graph to materialize calendar-aligned `data_full` (`ies.device-data@1.0.0`) outputs—guarded by cycle prevention (`DATA-DAG-001`) and delete protection across both downstream recipes and Calc Config factor bindings (`DATA-DAG-002`).
- **Atomic Topological Regeneration**: Click **Regenerate All** to execute the DAG in topological order and publish immutable dataset versions, automatically deriving Gregorian leap years (including Feb 29) from the project start year and previewing raw-step curves.

### 3. Calc Config, Planning Config & Finance (`Calc Config` / `Planning Config` / `Finance`)

- **12-Field Calc Config &amp; Schema-Driven Parameter Bindings**: Switch seamlessly between **Form editor** and **Full YAML document** to configure solve mode, precision, time limits, matrix generator, solver, and parallel evaluators; preview declared evaluator indicators before selection, apply Copy-on-Pick parameter and reference factor presets, and bind canvas devices/ports alongside constant or dynamic dataset columns (`data_raw` excluded, with automatic product-dimension checks, `VALID-CONFIG-002` preflight validation, and automatic ID remapping across clone and export/import).
- **Declarative Planning Setup**: Specify maximization/minimization objectives (such as `system.after_tax_npv`), decision variable bounds, and linear system constraints.
- **Regional Tax Profiles &amp; Project Overrides**: Reuse generic `FinanceProfile` templates (`tax_categories` split by `operating`/`capital`, `credit_pools`, acyclic `surtaxes`, straight-line depreciation, `income_tax`, and automatic terminal `salvage_recoveries` when `salvage_recovery: true`) and layer sparse `FinanceOverrides` for project-specific adjustments.

### 4. Validation & Task Execution (`Validation` / `Tasks`)

- **Preflight Project Validation**: Catch disconnected ports, missing data bindings, length mismatches, invalid unit strings, missing finite bounds, and invalid or dimensionally incompatible Calc Config bindings (`VALID-CONFIG-002`) with pinpoint device and field diagnostics before spending solver time.
- **Evaluation Setup &amp; Difference Mode**: Confirm construction period, discount rate, and numeric payment schedule (operating years inherit from the 4-field baseline) and toggle between `absolute` evaluation and `difference` comparison (`CF_c - CF_b`, taxing candidate and frozen baseline independently).
- **Isolated Container Pipeline**: Each submission freezes an immutable snapshot and executes matrix generation, solving, and parallel evaluation inside ephemeral isolated containers with live stage tracking and public-only diagnostics.

### 5. Results, Versions & Exports (`Results` / `Versions` / `Exports`)

- **Multi-Perspective Results Workbench**: Inspect **Overview**, **Financials &amp; Cash Flows**, **Process &amp; Tax**, **Engineering &amp; Curves** (focused strictly on physical energy balances and dispatch curves), plus dynamically mounted evaluator report tabs (`eval:<evaluator>`, such as carbon &amp; reliability with automatic Chinese/English locale switching), complete with Gap certification, dark-mode dispatch curves, and overlapping-curve cues.
- **Scheme Adoption &amp; Version Snapshots**: Click **Apply scheme** to write optimal capacities back to your active draft, or create and restore immutable snapshots in **Versions**.
- **Single-Source Exports**: Generate bilingual Chinese or English multi-sheet Excel workbooks and portable `.zip` project archives strictly from read-only **Sealed Evidence**.

### 6. Extensions & Zero-SDK Ecosystem (`Extensions`)

- **Three-Tab Governance**: Manage **My Creations / Drafts**, **Market &amp; Installed**, and admin-only **Sources &amp; Approval** in one unified **Extensions** workspace.
- **Zero-SDK Containerized Plugins**: Build `.device.zip`/`.device.yaml` prototypes (`regional_economics` and `constant` defaults only, no embedded `data/*.csv`) and standalone CLI plugins purely against public JSON/CSV contracts—validated statically and self-tested in ephemeral `--network=none` containers alongside the **30-artifact official catalog** (21 preinstalled core artifacts: 11 `r4` devices + 10 plugins, plus 9 online reference artifacts in `pIES-Market`: 5 `r4` devices + 4 plugins).

### 7. AI Collaboration, Accounts & Help Center (`Settings` / `Accounts` / `Help Center` & `/api/mcp`)

- **Stateless Streamable HTTP MCP**: Exposes **59 annotated tools**, **8 validated built-in prompts**, **5 read-only guide resources** (`pies://guide/{start,concepts,modeling,results,extensions}`), `pies://manual/{locale}/{doc_id}` templates, **14 compact `outputSchema`s**, progressive `summary` reads, single-source diagnostics, and the downloadable `pies-mcp-workflow` Skill package.
- **Credential Governance &amp; Built-In Help**: Issue and revoke scoped MCP tokens in **Settings**, manage team accounts and inspect read-only **Audit Log** entries, and browse the offline bilingual **Help Center**.

---

## Explicit Non-Goals & Hard Boundaries

Review these **12 explicit hard limits** before committing to a project workflow:

| Boundary Area | Explicit Hard Limit | Recommended Engineering Practice |
| :--- | :--- | :--- |
| **1. Hosting Model** | Single-host / small-team workbench—**not a multi-tenant high-availability public SaaS**; requires Docker + Docker Compose v2 and internet on first install | Place shared team instances behind HTTPS reverse proxies and back up `.env` and `data/` regularly |
| **2. Plugin Versioning** | Enforces a **single active version policy** per `(kind, stable_id)`: parallel multi-version installs and historical task version pinning are not supported | Copy-on-Drop canvas nodes and previously sealed `Evidence` packages remain insulated from catalog updates |
| **3. Rebuild Overwrite Rule** | Rebuilding or upgrading an existing initialized instance does **not** automatically overwrite pre-seeded official plugins in its local catalog | Follow the explicit plugin upgrade steps during controlled maintenance windows when updating an existing host |
| **4. 4-Field Project Baseline** | `resolution` (`15min`/`30min`/`1h`), `start_year`, `operation_years`, and `scenario_mode` are **immutable once created** | Create a new project (or re-import and adjust) whenever horizon length or time step changes |
| **5. Time Zone &amp; Series Modes** | Projects have **no time zone** and consume contiguous `step = 0` unified `ies.device-data@1.0.0` CSVs; `v2.0.0` retired `data_repeat`, `ies.price-series`, and `monthly_daily`, so device ports bind only `constant` or full-horizon `data_full` | Stage typical-day, 12-month TOU, or raw tables as `data_raw` and expand them into calendar-aligned `data_full` via `naive@2.0.0`, `monthly_tou@2.0.0`, `resample@2.0.0`, etc. |
| **6. Currency &amp; FX** | Each project locks a **single settlement currency**; automatic multi-currency conversion within a project is not supported | Convert foreign-currency equipment quotes or tariffs into the project currency before entry |
| **7. Physics Domain** | Solves linear / mixed-integer linear programs (**MILP**); excludes AC nonlinear power flow, electromagnetic transients, short-circuit, and CFD hydraulics | Cross-check electrical protection or detailed hydraulic pressure drops in domain-specific simulators when needed |
| **8. Non-Convex Tiered Tariffs** | In `monthly_tiered`, **decreasing purchase tiers or increasing sale tiers are non-convex**, weakening LP relaxations and **severely slowing generic MILP solvers** | Prefer convex tiers or TOU rates for multi-decade sizing, or budget horizon size carefully with specialized solvers |
| **9. Finance &amp; Tax Scope** | Evaluates **whole-project after-tax cash flows only**; excludes debt financing, equity-leveraged returns, and statutory tax filing | Export sealed cash flows to Excel and layer external debt-service sheets when project-finance leverage is required |
| **10. IRR Domain &amp; Constraints** | Searches **non-negative IRR roots (`≥ 0`) only** (negative roots report `null` with `out_of_domain`), and provides **no hard minimum-IRR constraint** | Enforce return floors via `after_tax_npv >= 0` constraints or post-solve screening |
| **11. MCP Security Guardrails** | `/api/mcp` **never exposes** project deletion, `/admin`, password changes, or MCP token management; tokens default to read/draft until **Allow compute task submission &amp; scheme selection** is checked | Treat AI assistants as productivity copilots; engineers must verify AI-drafted reports against sealed evidence before sign-off |
| **12. Audit &amp; Maintenance** | Administrator **Audit Log** is read-only; host backup, restore, and container maintenance operate server-side | Back up PostgreSQL, `data/`, and `.env` before major upgrades |

---

## Typical Engineering Scenarios Quick Reference

| Scenario | Recommended Module &amp; Artifact Combination | Primary Outputs |
| :--- | :--- | :--- |
| **Campus Solar + Storage Sizing** | PV + Battery + Grid Connection (TOU + natural-month demand charge) + 8,760-hour MILP co-optimization | Optimal kWp/kWh sizing, peak-shaving dispatch curves, after-tax NPV / IRR / payback |
| **Gas-to-Heat-Pump Retrofit Evaluation** | Frozen existing baseline (Grid + Gas Boiler) vs. Heat Pump retrofit under `difference` evaluation | Incremental CAPEX recovery, after-tax difference cash flows, seasonal heat/power dispatch |
| **CHP &amp; Trigeneration Comparison** | Install `pIES-Market` CHP / Absorption Chiller / Thermal Storage + Electric Chiller + Carbon &amp; Reliability Evaluator | Coupled multi-energy efficiency, economic tradeoffs, and CO2 / reliability scores |
| **Multi-Scenario Sensitivity &amp; Reporting** | Parameterize load/tariff variations via Data Generator DAG and automate batch runs over `/api/mcp` | Evidence-backed comparison matrices, executive summaries, and bilingual Excel packs |
| **Custom Device &amp; Algorithm Benchmarking** | Author `.device.zip` models or zero-SDK CLI plugins in `--network=none` containers alongside HiGHS | Reproducible peer-verifiable benchmark packages and custom evaluator tabs |
