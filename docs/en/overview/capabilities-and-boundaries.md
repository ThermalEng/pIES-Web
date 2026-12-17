---
title: Capabilities, Scenarios & Boundaries (B02)
description: Clear guide to who pIES is built for, what its 7 core modules do, explicit hard boundaries and non-goals, typical engineering use cases, and the path to v2.0.0.
---

# Capabilities, Scenarios & Boundaries

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

Knowing what an engineering tool **cannot** do is just as important as knowing what it excels at. Grounded in the verified **`pIES v1.11.0` (including PR #156)** mainline, this guide outlines who pIES serves best, what each of its seven core modules delivers, explicit hard boundaries, and the remaining gates toward **`v2.0.0`**.

---

## Who It Is For vs. Who It Is Not For

| Dimension | Strong Fit for pIES | Out of Scope (Use Specialized Software Instead) |
| :--- | :--- | :--- |
| **Target Users** | Campus/building energy planners, HVAC, electrical, and consulting engineers; academic research and teaching teams needing auditable math and cash flows | Operators seeking a multi-tenant high-availability public SaaS; corporate accounting teams filing statutory tax returns |
| **Modeling Domain** | Multi-energy capacity sizing and 8,760-hour dispatch across electricity, heat, cooling, and gas over 10–25 year horizons (linear / MILP models) | Millisecond/second electromagnetic transients, AC nonlinear power-flow / short-circuit studies, or dynamic CFD hydraulic pipe networks |
| **Financial Scope** | Whole-project **after-tax** cash flows covering TOU tariffs, monthly demand charges, VAT credit pools, depreciation, CIT, salvage, and before/after difference analysis | Debt scheduling, equity-leveraged IRR modeling, automatic multi-currency FX conversion, or legal tax return generation |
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

- **Visual Multi-Energy Modeling Canvas**: Select any of 11 preinstalled generic self-contained prototypes (or Market/custom prototypes) onto the canvas. **Copy-on-Drop** deep-clones each prototype into an independent project node free from global library uninstall locks.
- **Carrier-Checked Port Wiring**: Wire electricity, heat, cooling, and gas ports with directional flow highlighting while pIES validates carrier compatibility and interface closure automatically.
- **Device-Bound Economics (`existing` vs. `new`)**: Configure economics right inside each node's **Economics** tab: `existing` devices and grid/gas boundaries accept `constant`, `time_series`, `monthly_daily`, and `monthly_tiered` tariffs (with signed monthly linear offsetting for negative spot prices) plus optional `max_capacity_charge`; `new` devices accept multi-category `construction[]` and composable `maintenance[]` (`annual_constant`, `annual_series`, `interface_flow`) with automatic `optional` construction gating.
- **Advanced Overrides &amp; Library Save-Back**: Unlock **Advanced: Ports &amp; Equations** when needed to inspect or customize declarative equations, or save any customized node back into your local device library.

### 2. Data & Dataset DAG (`Data`)

- **Canonical Step CSV Upload &amp; Reuse**: Upload contiguous `step = 0` device data (`ies.device-data`) and price series (`ies.price-series`) without `# device_id` coupling. A single multi-column dataset can serve multiple devices or ports, with resolution mismatch filtering built in.
- **Data Generator DAG**: Wire the 5 official `data_generator` plugins (sample load, TOU tariff, naive extrapolation, seasonal joint, cross-resolution resample) or custom generators into a dependency graph guarded by cycle prevention (`DATA-DAG-001`) and downstream delete protection (`DATA-DAG-002`).
- **Atomic Topological Regeneration**: Click **Regenerate All** to execute the DAG in topological order and publish immutable dataset versions, automatically deriving Gregorian leap years (including Feb 29) from the project start year and previewing raw-step curves.

### 3. Calc Config, Planning Config & Finance (`Calc Config` / `Planning Config` / `Finance`)

- **12-Field Calc Config**: Switch seamlessly between form editing and full YAML to set solve mode, precision, time limits, matrix generator, solver, and parallel evaluators.
- **Declarative Planning Setup**: Specify maximization/minimization objectives (such as `system.after_tax_npv`), decision variable bounds, and linear system constraints.
- **Regional Tax Profiles &amp; Project Overrides**: Reuse generic `FinanceProfile` templates (`tax_categories` split by `operating`/`capital`, `credit_pools`, acyclic `surtaxes`, straight-line depreciation, `income_tax`, and automatic terminal `salvage_recoveries` when `salvage_recovery: true`) and layer sparse `FinanceOverrides` for project-specific adjustments.

### 4. Validation & Task Execution (`Validation` / `Tasks`)

- **Preflight Project Validation**: Catch disconnected ports, missing data bindings, length mismatches, invalid unit strings, and missing finite bounds with pinpoint device and field diagnostics before spending solver time.
- **Evaluation Setup &amp; Difference Mode**: Confirm construction period, discount rate, and numeric payment schedule (operating years inherit from the 4-field baseline) and toggle between `absolute` evaluation and `difference` comparison (`CF_c - CF_b`, taxing candidate and frozen baseline independently).
- **Isolated Container Pipeline**: Each submission freezes an immutable snapshot and executes matrix generation, solving, and parallel evaluation inside ephemeral isolated containers with live stage tracking and public-only diagnostics.

### 5. Results, Versions & Exports (`Results` / `Versions` / `Exports`)

- **Multi-Perspective Results Workbench**: Inspect **Overview**, **Financials &amp; Cash Flows**, **Process &amp; Tax**, **Engineering &amp; Curves**, plus dynamic top-level evaluator tabs (such as carbon &amp; reliability), complete with Gap certification, dark-mode dispatch curves, and overlapping-curve cues.
- **Scheme Adoption &amp; Version Snapshots**: Click **Apply scheme** to write optimal capacities back to your active draft, or create and restore immutable snapshots in **Versions**.
- **Single-Source Exports**: Generate bilingual Chinese or English multi-sheet Excel workbooks and portable `.zip` project archives strictly from read-only **Sealed Evidence**.

### 6. Extensions & Zero-SDK Ecosystem (`Extensions`)

- **Three-Tab Governance**: Manage **My Creations / Drafts**, **Market &amp; Installed**, and admin-only **Sources &amp; Approval** in one unified **Extensions** workspace.
- **Zero-SDK Containerized Plugins**: Build `.device.zip`/`.device.yaml` prototypes and standalone CLI plugins purely against public JSON/CSV contracts—validated statically and self-tested in ephemeral `--network=none` containers alongside the 28-artifact official catalog across local defaults and `pIES-Market`.

### 7. AI Collaboration, Accounts & Help Center (`Settings` / `Accounts` / `Help Center` & `/api/mcp`)

- **Stateless Streamable HTTP MCP (`v1.11.0`)**: Exposes **59 annotated tools**, **8 validated built-in prompts**, **5 read-only guide resources** (`pies://guide/{start,concepts,modeling,results,extensions}`), `pies://manual/{locale}/{doc_id}` templates, **14 compact `outputSchema`s**, progressive `summary` reads, single-source diagnostics, and the downloadable `pies-mcp-workflow` Skill package.
- **Credential Governance &amp; Built-In Help**: Issue and revoke scoped MCP tokens in **Settings**, manage team accounts and inspect read-only **Audit Log** entries, and browse the offline bilingual **Help Center**.

---

## Explicit Non-Goals & Hard Boundaries

Review these **12 explicit hard limits** before committing to a project workflow:

| Boundary Area | Explicit Hard Limit | Recommended Engineering Practice |
| :--- | :--- | :--- |
| **1. Hosting Model** | Single-host / small-team workbench—**not a multi-tenant high-availability public SaaS**; requires Docker + Docker Compose v2 and internet on first install | Place shared team instances behind HTTPS reverse proxies and back up `.env` and `data/` regularly |
| **2. Plugin Versioning** | Enforces **Plan B single active version** per `(kind, stable_id)`: parallel multi-version installs and historical task version pinning are not supported | Copy-on-Drop canvas nodes and previously sealed `Evidence` packages remain insulated from catalog updates |
| **3. Rebuild Overwrite Rule** | Rebuilding or upgrading an existing initialized instance does **not** automatically overwrite pre-seeded official plugins in its local catalog | Follow the explicit plugin upgrade steps during controlled maintenance windows when updating an existing host |
| **4. 4-Field Project Baseline** | `resolution` (`15min`/`30min`/`1h`), `start_year`, `operation_years`, and `scenario_mode` are **immutable once created** | Create a new project (or re-import and adjust) whenever horizon length or time step changes |
| **5. Time Zone &amp; Repeats** | Projects have **no time zone** and consume contiguous `step = 0` CSVs; `data_repeat` supports exact 1-day, 1-week, or 365-day cycles only | Use `data_generator` plugins (`data_full`) for leap-year calendar alignment or multi-year growth profiles |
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

---

## Evolution Toward `v2.0.0`

All capabilities above are live and verified on `pIES v1.11.0` (PR #156). Before cutting the first general public **`v2.0.0`** release, three final release gates are underway (tracked in full in the [v2.0.0 Release Checklist](/en/reference/v2-checklist)):

1. **Public Contract Freeze &amp; Formal Migration Policy (`V2-03`)**: Freeze the `2.0` public contract boundary and publish formal compatibility and data upgrade rules (proprietary pre-2.0 schema markers stay at `1.0.0`).
2. **One-Command Consistent Backup, Restore &amp; Rollback Tool (`V2-02`)**: Complement the documented manual three-part host backup with a single-host consistent CLI tool.
3. **25-Year Case Re-Verification &amp; Official Tag Cut (`V2-01` / `V2-05`)**: Complete re-verification and reconciliation of the 25-year PV + battery engineering case under `v1.11.0` contracts and clean-room install checks prior to tagging `v2.0.0`.

<!-- TODO(v2.0.0): Update V2-02 one-command backup tooling, V2-03 frozen contract policy, and remove pre-release transition notes once v2.0.0 ships -->
