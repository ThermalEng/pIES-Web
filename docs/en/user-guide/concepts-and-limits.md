---
title: "Chapter 8: Concepts, Units, and Current Limits"
description: Authoritative summary of pIES's seven version concepts, unit and Gregorian leap-year rules, after-tax financial and non-negative IRR semantics, device-bound economic and non-convex tiered limits, v1.11.0 verified capabilities, and v2.0.0 roadmap alignment.
---

# Chapter 8: Concepts, Units, and Current Limits

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Chapter Scope
Aligning on core platform terminology, unit rules, and mathematical/operational boundaries upfront prevents late-stage modeling rework. All facts below are verified against **`pIES v1.11.0` (PR #156)** and aligned with the upcoming **`v2.0.0`** public release baseline.
:::

## Capability Architecture & Explicit Boundary Panorama

<figure class="pies-figure">
  <img src="/images/diagrams/pies-capability-boundary-en.svg" alt="pIES Capability Architecture and Explicit Boundaries diagram showing Layer 01 Core Built-in Workbench, Layer 02 Open Ecosystem and AI Collaboration, and Explicit Non-Goals" />
  <figcaption>Figure 1: Overview of pIES's core workbench, zero-SDK/MCP extension layer, and intentional architectural boundaries.</figcaption>
</figure>

---

## 1. Distinguishing the Seven "Version" Concepts

| Concept | Engineering Meaning & Purpose |
| :--- | :--- |
| **Product version** | pIES software release version (currently verified on `1.11.0`; target public release `v2.0.0`), used to identify UI features and report issues |
| **Project draft** | Editable working state in the workbench; autosave updates the draft only and **does not** create permanent versions |
| **Project version** | Immutable design baseline created manually in **Versions** or automatically upon task submission, used for milestone tracking and restoration |
| **Dataset version** | Immutable snapshot created whenever a CSV is uploaded and validated (or materialized by a generator DAG); multiple devices/ports can share one dataset, and **existing references never auto-advance on new uploads** |
| **Config revision** | New revision created each time **Calc Config** or **Planning config** is saved; task submission freezes the selected revision |
| **Snapshot and evidence** | Complete frozen inputs (`CalcSnapshot`) captured at submission and immutable read-only outputs (`Evidence`)—the sole authoritative basis for UI views, Excel exports, and AI reports |
| **Ecosystem artifact (Single Active Version)** | Global device prototypes and algorithm plugins follow **Plan B Single Active Version**: **one active version/revision per `(kind, stable_id)`** (`<publisher>.*` for market releases; `user.<ns>.*` for personal drafts) |

---

## 2. Unit & Time Rules

- **Unit conventions**:
  - Standard units include `kW` (and `kWp` for PV) for power, `kWh` for energy, `°C` for temperature, and `m³` / `m³/h` for volumetric fuel flows.
  - Ratio parameters in general UI forms take percentages (enter `8` for `8%`), whereas the task submission **Discount rate** field takes a decimal in `[0, 1]` (`0.08` for `8%`).
  - Monetary figures adhere strictly to the **single settlement currency** locked at project creation (`CNY` or `USD`; automatic multi-currency conversion within a project is not supported). Never enter unit text into numeric-only fields or mix power (`kW`) and energy (`kWh`) units when uploading datasets.
- **Time baseline**:
  - Projects have no time zone; device data (`ies.device-data`) and price series (`ies.price-series`) use contiguous `step = 0` canonical CSV files.
  - Repeating mode `data_repeat` accepts only complete **1-day, 1-week, or 365-day (non-leap year)** cycles (`24`, `168`, or `8,760` rows at `1h`).
  - Multi-year full-horizon step counts derive strictly from the Gregorian **Start year (`start_year`)** selected at project creation—**leap years automatically include Feb 29** (e.g., 5 years starting `2026` spans `43,824` hourly steps due to `2028`).

---

## 3. Financial Evaluation & IRR Rules

- **Whole-project after-tax cash flows & difference mode**: Project evaluation models full after-tax cash flows spanning construction (`0..K`) and operation (`K+1..K+N`) and supports frozen baseline comparisons (`difference` mode taxes candidate and baseline **independently under their respective frozen rules** before subtracting `CF_candidate − CF_baseline`, never re-taxing the difference stream).
- **Explicit tax activation**: Simply entering tax-inclusive prices or displaying tax labels **does not** activate tax computation; taxes require explicitly declaring `tax_categories`, `credit_pools`, `surtaxes`, and `income_tax` inside `FinanceProfile` or `FinanceOverrides` (the official financial evaluator targets **whole-project after-tax investment evaluation** and excludes debt financing, leveraged equity evaluation, and statutory tax filing).
- **IRR status semantics & non-negative domain**: Always read IRR alongside its calculation status (`normal`, `no_solution`, `multiple_solutions`, `degenerate`, `out_of_domain`, `numeric_failure`); there is **no hard "minimum IRR" constraint input**. The official financial evaluator searches **non-negative rates (≥ 0) only**; when cumulative positive inflows cannot recover initial CAPEX (only a negative root exists), IRR returns `null` tagged **Out of domain (`out_of_domain`)**.
- **Boundedness diagnostics**: When model relations requiring finite bounds (such as mutual exclusivity or piecewise taxes) lack bounds or cannot infer them, preflight or modeling diagnostics pinpoint the exact source relation and missing bound so valid physical limits can be supplied.

---

## 4. Economic & Tax Conventions (`1.8.0` Baseline)

1. **Strict device-bound economic dichotomy (`existing` vs. `new`)**: All device costs reside under `economics` on each canvas device node, partitioned strictly by `asset_origin`:
   - **Existing and virtual boundary devices (`existing`)**: Permit only unidirectional non-negative port `energy_tariffs` (`constant`, `time_series`, `monthly_daily`, `monthly_tiered`—supporting signed monthly linear offsetting for negative spot prices) and optional `max_capacity_charge` on power ports (billed on calendar-month peak used power); construction and maintenance entries are forbidden.
   - **New devices (`new`)**: Permit only multi-category `construction[]` (optional `fixed` plus additive `linear[]` property factors bound to `capital` tax categories) and composable `maintenance[]` (`annual_constant`, `annual_series`, and `interface_flow` entries); `energy_tariffs` is forbidden. *(Volumetric fuel flows use supported units such as `m³` / `m³/h`.)*
2. **Regional generic `FinanceProfile` vs. `FinanceOverrides`**: Regional profiles store reusable cross-project `tax_categories` (`operating` / `capital`), `credit_pools`, `surtaxes`, `income_tax`, and generic `net_cashflows` and forbid referencing project device instance IDs; project-specific tax overrides or instance-referencing global formulas (`amounts`, `cash_movements`, `assets`, `net_cashflows`) live in `FinanceOverrides`.
3. **Automatic optional-construction gating**: No standalone cost-occurrence field exists; linking a `new` device to a `mode: optional` construction unit automatically zeros all its `construction[]` and `maintenance[]` costs when unbuilt (`z = 0`) and enforces zero flow across connected external ports.
4. **Monthly tiered pricing (`monthly_tiered`) convexity & solver boundary**: For calendar-month cumulative energy tiers, convex tariffs (non-decreasing purchase or non-increasing sale tiers) use a zero-binary continuous envelope under monotone compression certification; **non-convex decreasing purchase tiers (or increasing sale tiers) severely weaken LP relaxations and dramatically slow general-purpose MILP solvers, requiring a specialized solver and careful horizon sizing**.
5. **Independent book depreciation & automatic terminal salvage (`salvage_recoveries`)**: Every capitalized asset computes straight-line book depreciation and yearly `book_values` **strictly independently of `income_tax.enabled`** (disabling CIT skips tax deductions and sets CIT to `0` without changing book values). Assets under a `capital` category with `salvage_recovery: true` automatically recover remaining book value at `t = E` into `salvage_recoveries` and `annual_net_flows[E]` (when `false`, no automatic terminal inflow occurs—**never** duplicate recoveries manually in `net_cashflows`).

---

## 5. Verified `v1.11.0` Boundaries & `v2.0.0` Release Alignment

### 5.1 Current Operational Boundaries (`pIES v1.11.0 / PR #156`)

- **`1.11.0` Agent-ergonomic MCP architecture**: Delivers actionable `initialize.instructions`, 5 read-only navigation guides (`pies://guide/{start,concepts,modeling,results,extensions}`) plus `pies://manual/{locale}/{doc_id}`, summary-by-default reads, single-source `get_draft_command_schema` discovery, a shared single-source diagnostic catalog (`contracts/diagnostics/messages-1.0.0.json`) for frontend i18n and `/api/mcp`, 8 strictly validated built-in Prompts, accurate `annotations` across all 59 tools, and compact `outputSchema` across 14 core handoff tools.
- **`1.10.0` & `1.9.0` modeling and data foundation**: Builds on `1.9.0` self-contained device prototypes (`ADR-0020`, Copy-on-Drop) with the `1.10.0` Data Generator & Dataset DAG refactoring (`ADR-0021`): elevating operating years into the immutable **4-Field Project Baseline** (`resolution`, `start_year`, `operation_years`, `scenario_mode`), retiring runtime `predictor` / `predictions[]` / `data_predict` and hardcoded built-in sample generation, introducing 5 official `data_generator` plugins (`ies.data_generator.sample_load@1.0.0`, `ies.data_generator.tou_tariff@1.0.0`, `ies.data_generator.naive@1.0.0`, `ies.data_generator.seasonal_joint@1.0.0`, `ies.data_generator.resample@1.0.0`), static DAG dependencies, asynchronous topological regeneration with atomic version publication, and two-class transitive upstream closure with ID remapping across cloning and project packages (**requiring no pre-installed `data_generator` plugins on import**).
- **Plan B single active version & pre-`2.0.0` contract policy**: Local artifacts enforce **Plan B Single Active Version** (no parallel multi-version installs, per-ID switching, or historical task version pinning); prior to **`v2.0.0`**, proprietary schemas stay pinned to `"1.0.0"` under the single-current-contract rule (upgrading to `1.9.0` runs `v1_9_0_self_contained_prototypes` cleanup on unmigrated legacy drafts and retired tables while keeping sealed historical `Evidence` strictly read-only).
- **Three-way external import digest policy**: Market downloads verify required `sha256`, offline packages carrying a digest verify supplied `sha256`, and bare offline uploads check archive and contract structure only—without storing or recomputing `sha256` internally after ingestion.
- **Extension & governance limits**: Specialized evaluations (financial, reliability, sensitivity, carbon, multi-scheme comparisons) extend via open `evaluator` plugins or MCP/API orchestration rather than a built-in four-dimensional assessment engine; project package import omits a pending-proposal management queue; administrator **Audit Log** is read-only while maintenance and backup/restore run server-side; and Help Center publishes Simplified Chinese and English editions.

### 5.2 Alignment with Target Public Release `v2.0.0`

All workflows and boundaries across Chapters 1–8 are verified live on **`pIES v1.11.0` (PR #156)** and aligned with the **`v2.0.0`** public release baseline. Pending items tied to final `v2.0.0` release sign-off—including frozen public contracts/migration policy (`V2-03`) and the single-host one-command backup/restore/rollback CLI (`V2-02`)—are tracked transparently in [**v2.0.0 Release Checklist**](/en/reference/v2-checklist) ([ZH](/zh/reference/v2-checklist)).

<!-- TODO(v2.0.0): V2-02/V2-03 Update capability boundaries upon v2.0.0 contract freeze and one-command backup tool release -->

---

## Related Reading

- Review 7 core module capabilities and 12 explicit hard limits at a glance: [**Capabilities, Scenarios & Boundaries**](/en/overview/capabilities-and-boundaries)
- Inspect all 14 JSON schemas, archive limits, and `v2.0.0` SemVer policy: [**Public Contracts & File Formats**](/en/developer/contracts)
- Cross-check verbatim UI labels and engineering concepts: [**Bilingual Glossary**](/en/reference/glossary)
- Track every pre-release sign-off gate: [**v2.0.0 Release Checklist**](/en/reference/v2-checklist)
