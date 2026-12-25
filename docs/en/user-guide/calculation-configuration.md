---
title: "IES Optimization Objectives, Solver & MILP Configuration"
description: pIES User Guide Chapter 4—configuring Regional Tax Profiles and Project Overrides (YAML), planning objectives, variables, and named constraints, and configuring solvers, precision, and parallel evaluators.
---

# Chapter 4: Calculation Configuration

The **Setup** group in the left sidebar—**Finance**, **Planning Config**, and **Calc Config**—governs regional tax rules, optimization objectives and constraints, and solver/evaluator execution plugins (equipment construction costs, maintenance costs, port energy tariffs, and demand charges belong directly on device nodes in [Chapter 2: System Modeling](/en/user-guide/system-modeling)). **Every save generates an immutable revision** so subsequent task runs remain fully traceable.

---

## 1. Regional Generic Finance & Project Overrides (YAML)

Before editing YAML, keep two plain-language roles separate (full field schemas are documented in [Public Contracts &amp; File Formats](/en/developer/contracts)):

- **Regional Tax Profile (`FinanceProfile`)**: A reusable regional tax policy template defining VAT categories, credit pools, surtaxes, and corporate income tax rules—with **no** equipment unit costs or utility tariff catalogs.
- **Project Overrides (`FinanceOverrides`)**: A sparse project-specific delta layered atop the selected Regional Tax Profile for local tax tiers, opening VAT credits, or project-level custom cash flows.

Open **Setup → Finance**; both text editors and the read-only merged preview operate in **YAML** (accepting pasted JSON directly):

1. **① Select or register a Regional Tax Profile (`ies.finance-profile@1.0.0`)**:
   - Under **Regional tax profiles**, pick a registered profile (such as the bundled `cn_sichuan_park_2026` featuring 8 built-in tax categories) and click **Reference / switch**, load a built-in 2.0 regional finance template (matched to the project's region and currency across Mainland China, US, EU, Japan, and UK tax/depreciation baselines) to register and bind in one click, or paste/author a regional YAML document, click **Register**, and reference it on the project. Whenever a template or custom category uses rate-schedule/accelerated depreciation (`method: "schedule"`), task preflight automatically verifies that the selected generator/algorithm and primary financial evaluator declare the `finance.schedule_depreciation` capability.
   - Regional profiles **forbid** equipment unit costs, energy price catalogs, and references to project device IDs, system equation blocks, or construction unit IDs. Key sections are:
     - `profile`: Stable `id`, `region` label, `currency`, `base_year`, and `price_basis` (`tax_inclusive` or `tax_exclusive`, which must match every price entered in **System Modeling**);
     - `tax_categories`: **Standard tax &amp; depreciation dictionary** bridging device `economics` to regional tax/depreciation rules, split by `kind`:
       - `operating` (for `existing` `energy_tariffs` / `max_capacity_charge`, `new` expensed `maintenance`, and `cash_movements`): declares `display_name`, `vat_rate`, `deductible_ratio`, `credit_pool`, and `cit_included`;
       - `capital` (for `new` `construction[]`, capitalized `annual_series` overhauls, and global `assets`): declares `display_name`, `vat_rate`, `deductible_ratio`, `credit_pool`, and `depreciation` (supporting straight-line `{method: "straight_line", life_years, residual_ratio, salvage_recovery}` and statutory rate-schedule / accelerated `{method: "schedule", rates, residual_ratio, salvage_recovery}`);
       - `credit_pool` must be `null` when `vat_rate` is `"0"`; categories with `vat_rate > 0` and `deductible_ratio > 0` must point to a declared `credit_pools` ID; categories with `vat_rate > 0` and `deductible_ratio == 0` may either point to a credit pool (non-creditable VAT invoices) or set `credit_pool: null` (pool-less sales tax).
     - `credit_pools`: Shared VAT credit pools (`opening_credit`, `receivable_policy: end_receivable`, `refunds`);
     - `surtaxes`: Derived surtaxes (e.g., urban maintenance tax, education surcharge), selecting strictly one of `base_pool` or `base_from` (mutually exclusive) within an acyclic DAG;
     - `income_tax`: Corporate income tax rules (`enabled`, `rate`, `loss_carryforward_years`, `opening_losses`). **Straight-line book depreciation and terminal salvage recovery are strictly independent of `income_tax.enabled`**: disabling CIT skips depreciation tax deductions and sets CIT to `0` without changing ending book values or automatic terminal salvage inflows;
     - `net_cashflows` (optional): Regional after-tax net cash items (`{}` when unused).
2. **② Edit Project Overrides &amp; inspect the read-only effective snapshot**:
   - **Project overrides (`ies.finance-overrides@1.0.0`, optional)**: Standard projects run with zero overrides (minimal header-only override document). Use **Project overrides** when your project requires modified local surtax tiers (e.g., `5%` instead of `7%`), opening VAT credit balances, custom project-specific `tax_categories` (such as an 8-year overhaul class), or device-referencing project formulas (`amounts`, `cash_movements`, `assets`, `net_cashflows`); click **Clear overrides** to revert to the bare profile merge. Overrides **cannot** alter `currency`, `base_year`, or `price_basis`, delete profile categories, or change a category's `kind`.
   - **Current Effective (read-only) (`ies.effective-finance-config@1.0.0`)**: Expand the read-only panel at the bottom to verify the deterministically merged configuration. Whenever you modify the profile or overrides, re-verify **Planning Config** and each device's `tax_category` selection in **System Modeling**.

<figure class="pies-figure">
  <img src="/images/en-v2/b07-04-finance-config.png" alt="Finance page showing callout 1 on Regional tax profiles selector and built-in categories and callout 2 on Project overrides YAML editor with expanded Current Effective (read-only) snapshot" />
  <figcaption>Figure 4-1: Setup → Finance (① Regional tax profiles, ② Project overrides &amp; expanded Current Effective read-only snapshot).</figcaption>
</figure>

::: tip Where Energy Tariffs and Maintenance Live
Constant tariffs, time-series tariffs, and monthly tiered schedules are configured directly on `existing` devices in **System Modeling** (retired `monthly_daily` is replaced by `ies.data_generator.monthly_tou@2.0.0`, expanding 12 monthly typical-day curves into a full-horizon `data_full` series bound via `time_series`); routine and periodic overhaul maintenance costs are configured directly on `new` devices in **System Modeling**—never on this page.
:::

---

## 2. Planning Configuration and System Technical Equations

Open **Setup → Planning Config** to specify your optimization objective, decision variables, and constraints:

1. **① Planning objective**: Choose **Maximize** (`maximize`) or **Minimize** (`minimize`) and enter the objective expression. To optimize full-lifecycle after-tax net present value, select **Maximize** and enter the reserved whole-objective expression **`system.after_tax_npv`**. Ordinary scalar financial objectives may reference device-bound financial identifiers (`<instance_id>__construction`, `<instance_id>__construction__<item_id>`, `<instance_id>__maintenance`, `<instance_id>__maintenance__<item_id>`, `<instance_id>__<interface_id>__energy_purchase` / `energy_sale` / `max_capacity_charge`) or named amounts.
2. **② Device decision variables &amp; bounds**: Add capacity or technical parameters to optimize with a unique variable name, target device instance, parameter name, and optional decimal lower/upper bounds (leaving a bound blank leaves that side unbounded rather than silently defaulting to zero).

<figure class="pies-figure">
  <img src="/images/en-v2/b06-04-finance-planning.png" alt="Planning Config page showing callout 1 on maximize system.after_tax_npv objective expression and callout 2 on device decision variables and bounds table" />
  <figcaption>Figure 4-2: Planning Config upper cards (① optimization objective, ② device decision variables &amp; bounds).</figcaption>
</figure>

3. **① Named constraints**: Scroll down to **Named constraints** to add scalar constraints (consolidated under the **`scalar_relation`** type, replacing the 5 legacy labels `load_balance`, `capacity_limit`, `co2_limit`, `annual_purchase_cost_limit`, and `ratio`; for example, a `scalar_relation` named `battery_2h_ratio` enforcing `bat_energy == 2 h * bat_power` to couple storage energy and power at a 2-hour duration).

<figure class="pies-figure">
  <img src="/images/en-v2/b06-04b-planning-constraint.png" alt="Named constraints section showing callout 1 on battery 2-hour ratio constraint" />
  <figcaption>Figure 4-3: Adding coupled engineering limits under Named constraints (① ratio constraint entry).</figcaption>
</figure>

4. **Optional construction units, step/amount relations &amp; system equations**:
   - **Optional construction units (`construction_units`)**: Continuous sizing from `0` without fixed entry costs needs no construction unit. When a `new` device has `fixed > 0` or a positive minimum build threshold (`{0} ∪ [L, U]`), declare `construction_units` (`mode: optional` or `mandatory`) in **Full YAML document**; an unbuilt (`z = 0`) `optional` unit automatically zeros all `construction[]` and `maintenance[]` costs and enforces zero flow on connected external ports.
   - **Step/amount relations &amp; `system_equations`**: Switch to **Full YAML document** to author cross-instance `step_relation` or `amount_relation` constraints (valid fields outside the form remain intact), or edit `system_equations` and `outputs` under **System technical equations** to add cross-device allocation rules or auxiliary series.
5. Click **Save planning config** to store a new immutable revision.

::: info Artificial Bounds &amp; Time-Limited Feasibility Notes
With the official generator, you do not need artificial capacity bounds solely for VAT or CIT positive/negative splits; technical and remaining financial constraints still need required bounds. If a long-horizon task hits its time limit with a feasible solution, you can still view and evaluate it—though feasibility alone does not prove optimality, and uncertified bounds or Gaps render as `—`.
:::

---

## 3. Calculation Config (Solvers, Schema-Driven Parameter Bindings & Parallel Evaluators)

Open **Setup → Calc Config** to configure solver and post-solve evaluation execution settings (**evaluation years, discount rate, and data-generator recipes do not live here**—data synthesis runs in **Data**, while evaluation timing and discount rate are confirmed at task submission). Building on the **Form editor / Full YAML document** dual view, **Calc Config** renders a schema-driven parameter and typed-binding workbench directly from each plugin's declaration:

1. **① Top `Form editor / Full YAML document` toggle**:
   - **Form editor**: The upper card configures core settings (`mode`, `precision`, `time_limit_seconds`, `seed`, and `outputs` checkboxes); the lower card hosts the **Stage Plugin Catalog & Parameters** panel. Instead of requiring raw JSON for everything, the form automatically generates numeric inputs with physical unit badges, canvas device/port dropdowns, factor-source switches, and structured add/remove rows (click **+ Add item** or **Remove**).
   - **Inline JSON &amp; guidance popovers**: For unannotated generic object or array fields, click **Edit in JSON** to open a two-way synced inline editor, or switch to **Full YAML document** (YAML 1.2 natively accepts pasted JSON); hover or focus dotted-underlined parameter labels to view engineering guidance.
   - **Pre-switch &amp; pre-save error guard**: If a numeric input or inline JSON editor has validation errors, the UI prompts you to fix parameter input errors before switching views or saving so invalid edits are never silently discarded.
2. **② Stage plugin selector &amp; pre-selection indicator preview**:
   - **Staged (`generator` + `solver`) or Unified (`algorithm`)**: Pick one mutually exclusive path; selecting a plugin renders its schema-driven parameter inputs and syncs them into slotted `options` (`{"generator": {...}, "solver": {...}}` or `{"algorithm": {...}}`).
   - **Parallel evaluators &amp; pre-run indicator transparency**: When you select an evaluator under **Select Evaluator plugin**, a read-only **Declared indicators** preview strip immediately renders below **Add evaluator** showing every output indicator name and physical unit—giving full visibility before running any computation (read-only transparency without per-indicator toggles or thresholds). Each task permits at most **1** primary financial evaluator (such as official `ies.evaluator.finance@1.3.1`), while generic report evaluators (carbon, reliability, custom domains) are unlimited; `[]` skips evaluation and returns the engineering solution directly.
3. **③ Top-right `Save calculation config` button &amp; dataset protection**:
   - Click **Save calculation config** in the top right to commit the revision (e.g., `v1`), validating all entity, port, and factor bindings automatically. **Newly created projects start with an unsaved blank Calculation Config**—you must save it explicitly before **Validation** can pass or tasks can be submitted.
   - Any dynamic factor dataset currently referenced by Calc Config is protected from accidental deletion (`409 DATA-DAG-002`) and is automatically included and remapped across project clones and `.zip` package exports/imports (keeping references intact even before the target instance installs the evaluator plugin).

<figure class="pies-figure">
  <img src="/images/en-v2/b07-05-calc-config.png" alt="Calc Config page showing callout 1 on Form editor / Full YAML document toggle, callout 2 on stage plugin selector with evaluator picker and declared indicator preview, and callout 3 on Save calculation config button" />
  <figcaption>Figure 4-4: Setup → Calc Config (① Form/YAML toggle, ② stage plugin selectors &amp; declared indicator preview, ③ Save calculation config button).</figcaption>
</figure>

### Schema-Driven Parameter Bindings & Copy-on-Pick Presets (Carbon Evaluator Example)

Three plain-language concepts govern schema-driven evaluators and binding-enabled algorithms:

- **Declared Output Indicators**: The catalog of output metric names and physical units declared by an evaluator plugin, previewed read-only right in **Calc Config** before solving.
- **Parameter Binding**: Connecting plugin inputs in the form directly to live project canvas devices, ports, or compatible dynamic dataset columns—without hand-typing internal IDs.
- **Copy-on-Pick Preset**: Applying a plugin-bundled parameter or reference factor preset copies concrete values and units straight into your project's config without keeping any runtime back-reference to the plugin; future plugin upgrades never silently alter saved project parameters.

Expanding a configured evaluator card (such as `ies.evaluator.carbon_reliability@1.3.0`) exposes three zero-code binding regions:

1. **① Top `Declared indicators` preview &amp; `Parameter presets (Copy-on-Pick)` bar**:
   - Displays read-only badges for every declared indicator (e.g., total CO2 emissions in `tCO2`, supply reliability in `%`, renewable electricity share in `%`).
   - When a plugin ships whole-parameter templates, pick one in **Parameter presets (Copy-on-Pick)** and click **Apply preset** to populate default selector lists in one click.
2. **② Canvas device / port binding dropdown rows**:
   - Inside structured binding arrays (such as `emission_bindings` port-factor rows, or `renewable_devices` / `demand_devices` device lists), click **+ Add item** to pick eligible canvas devices or ports filtered automatically by device category or port direction (e.g., `grid.electricity_import`, gas boundaries, PV, or loads), with automatic duplicate prevention.
   - If a bound device is later deleted from the canvas, the dropdown flags the stale target as **`(not in draft)`** so you can rebind it cleanly.
   - **Automatic time-step inheritance**: Evaluators and algorithms inherit the project baseline's time step (`step_hours`) automatically—no manual `step_hours` entry is needed.
3. **③ `Factor source` switch (`Constant` / `Dataset column`) &amp; `Copy from reference factor preset…` picker**:
   - Each binding lets you toggle **Factor source** between **Constant** and **Dataset column**:
     - Under **Constant**, enter a numeric value and unit manually or pick from **Copy from reference factor preset…** (for example, national grid average `0.5703 kgCO2/kWh` or pipeline natural gas `2.162 kgCO2/m³`); presets matching the bound port's carrier and product dimension appear first.
     - Under **Dataset column** (such as hourly marginal grid emission factors), the dropdown automatically excludes unaligned raw datasets (`data_raw`) and dimensionally incompatible columns, showing only valid `data_full` (`ies.device-data@1.0.0`) columns (`data_repeat` and `ies.price-series` are retired).
   - **Automatic dimensional check**: Both the form and backend validate **`port aggregate × factor unit = target result dimension`** (for example, an hourly-integrated electricity port in `kW × h = kWh` multiplied by `kgCO2/kWh` or compatible `tCO2/MWh` yields `kgCO2`), catching unit mismatches early.

<figure class="pies-figure">
  <img src="/images/en-v2/b07-05b-evaluator-bindings.png" alt="Schema-driven evaluator parameter bindings and Copy-on-Pick factor presets" />
  <figcaption>Figure 4-5: Schema-driven evaluator parameter bindings and Copy-on-Pick factor presets (① Declared indicators preview &amp; Parameter presets Copy-on-Pick bar, ② canvas device/port binding rows, ③ Factor source switch &amp; reference factor preset picker).</figcaption>
</figure>

### Official Baseline &amp; Replaceable Reference Plugins

The official plugins preinstalled and enabled out of the box include:

- **Data generators (`data_generator`, used in Data)**: `ies.data_generator.sample_load@2.0.0`, `ies.data_generator.tou_tariff@3.0.0` (custom 30-min periods, negative prices &amp; 24 h coverage check), `ies.data_generator.monthly_tou@2.0.0`, `ies.data_generator.naive@2.0.0` (cycle repeat with optional day/week/year growth), `ies.data_generator.seasonal_joint@2.0.0`, `ies.data_generator.resample@2.0.0`, and `ies.data_generator.formula@1.0.0` (equal-length multi-column formula synthesis);
- **Solve &amp; evaluation stage plugins (used in Calc Config)**:
  - `ies.generator.highs_milp@1.4.1` (MILP bundle generator reading self-contained project nodes and frozen datasets, supporting device-bound economics, convex/non-convex monthly tiers, max-capacity charges, composable maintenance, scheduled/MACRS depreciation, pool-less sales tax, and terminal salvage recovery);
  - `ies.solver.highs@1.16.2` (HiGHS mathematical solver);
  - `ies.evaluator.finance@1.3.1` (primary financial evaluator computing after-tax cash flows, scheduled/MACRS depreciation, taxes, and financial KPIs across multi-region, multi-currency templates consistently with modeled device economics).

You can also install official replaceable reference plugins from `pIES-Market` or locally: `ies.solver.highspy_ref@1.1.0` (external `highspy==1.16.1` `.mps` solver), `ies.algorithm.economic_dispatch@1.1.1` (iterative unified dispatch reference), and **`ies.evaluator.carbon_reliability@1.3.0`** / **`ies.evaluator.sample_carbon@1.3.0`** (self-describing carbon and reliability evaluators declaring indicator catalogs and Copy-on-Pick reference factor presets, supporting constant or dynamic time-series bindings and bilingual evaluation reports).

> Note: Starting in `2.0.0`, restarting after an image upgrade incrementally converges active official plugins automatically without resurrecting admin-disabled items; see [Chapter 7: Accounts, Administration, and Troubleshooting](/en/user-guide/administration-and-troubleshooting) for online and offline upgrade instructions.

### Quick Reference for Calculation Config Fields

| Field | Guidance |
| :--- | :--- |
| Mode (`mode`) | E.g., `planning` |
| Bundle Generator / Solver / Algorithm | Either staged `generator` + `solver` (with `algorithm: null`) or unified `algorithm` (with `generator: null`, `solver: null`) |
| Precision (`precision`) | Required: `low`, `medium`, or `high` (no implicit default) |
| Time limit (s) | Solver internal wall-clock cap (prefilled from deployment defaults on new projects) |
| Seed (`seed`) | Leave blank (`null`) or enter an integer seed (booleans forbidden) |
| Outputs (`outputs`) | Required JSON array (e.g., `["solution", "metrics"]`) |
| Evaluators (`evaluators`) | JSON array (may be `[]`) of `{evaluator, parameters}`; at most 1 primary `ies.financial-evaluation@1.0.0` evaluator, unlimited generic report evaluators |
| Slotted options (`options`) | Optional JSON object partitioned by stage slot (`{"generator": {...}, "solver": {...}}` or `{"algorithm": {...}}`) |

Next: [Chapter 5: Validation and Tasks](/en/user-guide/validation-and-tasks).
