---
title: "Chapter 4: Calculation Configuration"
description: pIES User Guide Chapter 4—configuring Regional Tax Profiles and Project Overrides (YAML), planning objectives, variables, and named constraints, and the 12-field Calculation Config with parallel evaluators.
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
   - Under **Regional tax profiles**, pick a registered profile (such as the bundled `cn_sichuan_park_2026` featuring 8 built-in tax categories) and click **Reference / switch**, or paste/author a regional YAML document, click **Register**, and reference it on the project.
   - Regional profiles **forbid** equipment unit costs, energy price catalogs, and references to project device IDs, system equation blocks, or construction unit IDs. Key sections are:
     - `profile`: Stable `id`, `region` label, `currency`, `base_year`, and `price_basis` (`tax_inclusive` or `tax_exclusive`, which must match every price entered in **System Modeling**);
     - `tax_categories`: **Standard tax &amp; depreciation dictionary** bridging device `economics` to regional tax/depreciation rules, split by `kind`:
       - `operating` (for `existing` `energy_tariffs` / `max_capacity_charge`, `new` expensed `maintenance`, and `cash_movements`): declares `display_name`, `vat_rate`, `deductible_ratio`, `credit_pool`, and `cit_included`;
       - `capital` (for `new` `construction[]`, capitalized `annual_series` overhauls, and global `assets`): declares `display_name`, `vat_rate`, `deductible_ratio`, `credit_pool`, and `depreciation` (`{method: "straight_line", life_years, residual_ratio, salvage_recovery}`);
       - `credit_pool` must be `null` **if and only if** `vat_rate` is `"0"`; any category with `vat_rate > 0` must point to a declared `credit_pools` ID (set `deductible_ratio: {value: "0", unit: "1"}` for non-creditable VAT invoices).
     - `credit_pools`: Shared VAT credit pools (`opening_credit`, `receivable_policy: end_receivable`, `refunds`);
     - `surtaxes`: Derived surtaxes (e.g., urban maintenance tax, education surcharge), selecting strictly one of `base_pool` or `base_from` (mutually exclusive) within an acyclic DAG;
     - `income_tax`: Corporate income tax rules (`enabled`, `rate`, `loss_carryforward_years`, `opening_losses`). **Straight-line book depreciation and terminal salvage recovery are strictly independent of `income_tax.enabled`**: disabling CIT skips depreciation tax deductions and sets CIT to `0` without changing ending book values or automatic terminal salvage inflows;
     - `net_cashflows` (optional): Regional after-tax net cash items (`{}` when unused).
2. **② Edit Project Overrides &amp; inspect the read-only effective snapshot**:
   - **Project overrides (`ies.finance-overrides@1.0.0`, optional)**: Standard projects run with zero overrides (minimal header-only override document). Use **Project overrides** when your project requires modified local surtax tiers (e.g., `5%` instead of `7%`), opening VAT credit balances, custom project-specific `tax_categories` (such as an 8-year overhaul class), or device-referencing project formulas (`amounts`, `cash_movements`, `assets`, `net_cashflows`); click **Clear overrides** to revert to the bare profile merge. Overrides **cannot** alter `currency`, `base_year`, or `price_basis`, delete profile categories, or change a category's `kind`.
   - **Current Effective (read-only) (`ies.effective-finance-config@1.0.0`)**: Expand the read-only panel at the bottom to verify the deterministically merged configuration. Whenever you modify the profile or overrides, re-verify **Planning Config** and each device's `tax_category` selection in **System Modeling**.

<figure class="pies-figure">
  <img src="/images/en/b07-04-finance-config.png" alt="Finance page showing callout 1 on Regional tax profiles selector and built-in categories and callout 2 on Project overrides YAML editor with expanded Current Effective (read-only) snapshot" />
  <figcaption>Figure 4-1: Setup → Finance (① Regional tax profiles, ② Project overrides &amp; expanded Current Effective read-only snapshot).</figcaption>
</figure>

::: tip Where Energy Tariffs and Maintenance Live
Energy time-series tariffs, monthly daily curves, and monthly tiered schedules are configured directly on `existing` devices in **System Modeling**; routine and periodic overhaul maintenance costs are configured directly on `new` devices in **System Modeling**—never on this page.
:::

---

## 2. Planning Configuration and System Technical Equations

Open **Setup → Planning Config** to specify your optimization objective, decision variables, and constraints:

1. **① Planning objective**: Choose **Maximize** (`maximize`) or **Minimize** (`minimize`) and enter the objective expression. To optimize full-lifecycle after-tax net present value, select **Maximize** and enter the reserved whole-objective expression **`system.after_tax_npv`**. Ordinary scalar financial objectives may reference device-bound financial identifiers (`<instance_id>__construction`, `<instance_id>__construction__<item_id>`, `<instance_id>__maintenance`, `<instance_id>__maintenance__<item_id>`, `<instance_id>__<interface_id>__energy_purchase` / `energy_sale` / `max_capacity_charge`) or named amounts.
2. **② Device decision variables &amp; bounds**: Add capacity or technical parameters to optimize with a unique variable name, target device instance, parameter name, and optional decimal lower/upper bounds (leaving a bound blank leaves that side unbounded rather than silently defaulting to zero).

<figure class="pies-figure">
  <img src="/images/en/b06-04-finance-planning.png" alt="Planning Config page showing callout 1 on maximize system.after_tax_npv objective expression and callout 2 on device decision variables and bounds table" />
  <figcaption>Figure 4-2: Planning Config upper cards (① optimization objective, ② device decision variables &amp; bounds).</figcaption>
</figure>

3. **① Named constraints**: Scroll down to **Named constraints** to add linear or ratio constraints (for example, `battery_2h_ratio` enforcing `bat_energy == 2 h * bat_power` to couple storage energy and power at a 2-hour duration).

<figure class="pies-figure">
  <img src="/images/en/b06-04b-planning-constraint.png" alt="Named constraints section showing callout 1 on battery 2-hour ratio constraint" />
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

## 3. Calculation Config (12-Field Contract, Stage Catalog & Parallel Evaluators)

Open **Setup → Calc Config** to configure solver execution plugins (**evaluation years, discount rate, and data-generator recipes do not live here**—data synthesis runs in **Data**, and evaluation timing/discount rate are confirmed at task submission). Calculation Config follows the **12 required top-level fields** of the unidirectional pipeline contract:

1. **① Dual-view switcher &amp; stage plugin selectors**:
   - **Form editor vs. Full YAML document**: Toggle cleanly at the top (YAML 1.2 accepts pasted JSON directly). The upper Form card holds core settings (`mode`, `precision`, `time_limit_seconds`, `seed`, `outputs`); the lower card queries `/api/ecosystem/stage-catalog` and displays all ready plugins enabled for your account with full parity between official and third-party plugins:
     - **Staged (`generator` + `solver`) XOR Unified (`algorithm`)**: Pick one mutually exclusive path; selecting a plugin renders scalar fields from `parameters_schema` and syncs into slotted `options` (`{"generator": {...}, "solver": {...}}` or `{"algorithm": {...}}`).
     - **Inline JSON &amp; guidance popovers**: Click **Edit in JSON** on object/array parameters or **View in YAML document** to edit raw YAML; hover or focus dotted-underlined paths/labels for two-layer engineering guidance.
     - **Parallel evaluators (`evaluators[]`)**: Compose `0..N` post-solve plugins (at most **1** primary financial evaluator producing `ies.financial-evaluation@1.0.0`, such as `ies.evaluator.finance@1.2.0`, plus unlimited generic `ies.evaluation-report@1.0.0` evaluators; `[]` skips evaluation and returns the engineering solution directly), each with per-evaluator `parameters`.
   - **Full YAML document**: Directly edit all 12 fields (custom `outputs`, unlisted plugin refs, or raw `options`) with two-way sync back to Form editor.
2. **② Save calculation config**: Click **Save calculation config** in the top right to commit the revision (e.g., `v1`). **Newly created projects start with an unsaved blank Calculation Config**—you must save it explicitly before **Validation** can pass or tasks can be submitted.

<figure class="pies-figure">
  <img src="/images/en/b07-05-calc-config.png" alt="Calc Config page showing callout 1 on Form editor / Full YAML document toggle and stage plugin selectors, and callout 2 on Save calculation config button" />
  <figcaption>Figure 4-4: Setup → Calc Config (① Form/YAML views &amp; stage plugin catalog, ② Save calculation config).</figcaption>
</figure>

### Official Baseline &amp; Replaceable Reference Plugins

The official plugins preinstalled offline on cold start (`1.10.0` baseline / verified `v1.11.0` suite) include:

- **Data generators (`data_generator`, used in Data)**: `ies.data_generator.sample_load@1.0.0`, `ies.data_generator.tou_tariff@1.0.0`, `ies.data_generator.naive@1.0.0`, `ies.data_generator.seasonal_joint@1.0.0`, and `ies.data_generator.resample@1.0.0`;
- **Solve &amp; evaluation stage plugins (used in Calc Config)**:
  - `ies.generator.highs_milp@1.3.1` (MILP bundle generator consuming self-contained project nodes and frozen datasets, supporting device-bound economics, convex/non-convex monthly tiers, max-capacity charges, composable maintenance, and terminal salvage recovery);
  - `ies.solver.highs@1.16.1` (HiGHS mathematical solver);
  - `ies.evaluator.finance@1.2.0` (primary financial evaluator matching generator semantics with hand-calculation parity).

You can also install official zero-SDK replaceable sample plugins from `pIES-Market` or locally: `ies.solver.highspy_ref` (external `highspy` `.mps` solver), `ies.algorithm.economic_dispatch` (iterative unified dispatch reference), and `ies.evaluator.carbon_reliability` / `ies.evaluator.sample_carbon` (self-describing carbon and reliability evaluators).

> Note: Rebuilding containers on already-initialized instances never overwrites local official plugins silently; see [Chapter 7: Accounts, Administration, and Troubleshooting](/en/user-guide/administration-and-troubleshooting) for online and offline upgrade instructions.

<!-- TODO(v2.0.0): Verify bundled official plugin exact versions and public contract freeze references upon v2.0.0 release -->

### Quick Reference for the 12 Calculation Config Fields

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
