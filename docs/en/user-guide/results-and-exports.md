---
title: "Chapter 6: Results and Exports"
description: Interpret sealed solver status, financial KPIs, after-tax cash flows, terminal salvage, VAT/depreciation ledgers, raw-step engineering curves, dynamic evaluator tabs, scheme application, and 21-sheet bilingual Excel / project package exports.
---

# Chapter 6: Results and Exports

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Core Concept: Sealed Evidence
Once a task finishes, pIES freezes solver outputs, annual financial cash flows, 8,760-step dispatch series, and input snapshots into read-only, immutable **Sealed Evidence**. Every UI chart, paginated drill-down table, Excel workbook, and AI report reads from this single source of truth; subsequent draft edits or dataset uploads **never** alter historical task results.
:::

---

## 1. Opening Results & Layered Navigation

Click **View results** on a completed run from [Chapter 5: Validation and Tasks](/en/user-guide/validation-and-tasks), or open **Outputs → Results** in the left navigation (defaults to the latest completed task, switchable via the top evidence selector).

- **Progressive loading order**: Headline KPIs, solver summary, financial evaluation, and planning solution render first, followed sequentially by step curves per series (switching tasks or pages automatically cancels obsolete requests).
- **Absent results & network retries**: Unfinished or infeasible tasks display an explicit business explanation; if a transient network glitch interrupts loading, click **Retry** to re-fetch without re-running the computation.
- **Level-1 charts, Level-2 tables & dynamic evaluator tabs**:
  - The pinned header hosts **Result summary**, the evidence selector, a quick **Export Excel** action, and an **Export center** link;
  - Below sit **4 fixed top-level tabs** (**Overview / Financials & Cash Flows / Process & Tax / Engineering & Curves**) plus **dynamic evaluator tabs** (each evaluator plugin emitting `ies.evaluation-report@1.0.0` automatically receives its own tab after **Engineering & Curves**, addressable via `?tab=eval:<evaluator>`, falling back to **Overview** when switching to a task without that evaluator);
  - High-volume sequences open as Level-1 charts; click **View data table** in a card header to drill into a filtered, paginated Level-2 table preserving exact sealed decimals with breadcrumb navigation.

---

## 2. Overview Tab & Optimality Proof (`Overview`)

On **Results → Overview**, start by checking solver convergence and headline financial performance:

1. **①** **Sealed solver status summary bar**: Clearly distinguishes **Optimality proven** (shown here at `1,504,269.97 CNY` with `Gap: 0.0%`), feasible without proven optimality (**Results restricted**, e.g., time limit reached with a feasible incumbent), and **No usable feasible solution was found**. Objective value, best bound, and relative gap appear in actual units, or `—` when unavailable.
2. **②** **Core financial KPI strip**: Displays after-tax `NPV`, perspective-labeled `IRR` and status, plus static and dynamic payback according to the primary financial evaluator's declared `perspective`. **Precision display note**: UI summary cards round percentage indicators to **1 decimal place** (e.g., **`26.2%`**), whereas Level-2 drill-down tables and Excel exports preserve full sealed precision (**`26.21%`**).

<figure class="pies-figure">
  <img src="/images/en/b06-05-results-overview.png" alt="Results Overview page showing callout 1 on Optimality proven solver status summary bar and callout 2 on core financial KPI strip" />
  <figcaption>Figure 1: Results → Overview (① Sealed solver status and Gap proof, ② core financial KPI strip with 1-decimal card rounding).</figcaption>
</figure>

Scrolling down **Overview** reveals three additional summaries:

- **Evaluator Execution Status cards**: Tracks succeeded, failed, timed-out, cancelled, and skipped outcomes per evaluator. Reports with self-describing output include a **View report** jump button, and failed entries expose **Retry Evaluator** (spawning an independent `evaluator_retry` sub-task over the sealed engineering solution without re-solving).
- **Sealed construction decisions**: Lists each declared construction unit's activation state (`built`) and planning scales.
- **Planning solution preview**: Summarizes solved optimal values across all decision variables (e.g., `pv_cap = 600.0 kWp`, `bat_energy = 400.0 kWh`, `bat_power = 200.0 kW`) alongside the **Apply scheme** action.

---

## 3. Financials, Cash Flows, Tax & Depreciation Ledgers

### 3.1 `Financials & Cash Flows` Tab & Yearly Cash Flows

Switch to **Financials & Cash Flows** to trace construction outlays, operating components, baseline comparisons, and terminal salvage:

1. **①** Verify the active **Financials & Cash Flows** tab and **Sealed evaluation cash flows** card: the header displays the primary financial evaluator's declared **`perspective`** (such as `project`, `equity`, or a plugin-defined perspective with optional `perspective_description`), covering construction payments over `t = 0..K`, annual operating net inflows over `t = K+1..K+N` (`energy_net` less mutually exclusive `fixed_om`, `variable_om`, `maintenance`, and `demand_charge`), NPV, IRR, and payback periods.
2. **②** Inspect the **Annual cash flows `CF[0..E]`** combined chart and yearly breakdown table. Scrolling further down the same tab reveals grouped annual operating component bars, **End-of-horizon salvage recoveries (`salvage_recoveries`)**, explicit after-tax **net cashflows (`net_cashflows`)**, and under **Difference Comparison Evaluation**, confirmed service basis, differences, comparison plots, and the baseline comparison table (click **View data table** for Level-2 exact decimal strings and `facts`).

<figure class="pies-figure">
  <img src="/images/en/b07-06-results-finance-tax.png" alt="Financials and Cash Flows tab showing callout 1 on active tab and Sealed evaluation cash flows card with perspective project, and callout 2 on Annual cash flows CF[0..E] chart and table" />
  <figcaption>Figure 2: Financials &amp; Cash Flows tab (① active tab and <code>project</code>-perspective sealed cash flow card, ② <code>CF[0..E]</code> chart and annual table).</figcaption>
</figure>

### 3.2 Financial, Tax & Audit Ledger Rules

| Ledger / Metric | Authoritative Rule & Interpretation |
| :--- | :--- |
| **IRR & payback status tags** | Always read IRR alongside its status (`normal`, `no_solution` for strictly negative streams, multiple solutions, `— / Degenerate` & `— / Not applicable` when no funding deficit or construction outlay occurs). The official financial evaluator searches **non-negative rates (≥ 0) only**; when positive inflows exist but fall short of CAPEX (only a negative root exists), IRR returns `null` tagged **`— / Out of domain (out_of_domain)`**. |
| **Difference comparison taxation (`difference`)** | Candidate cash flow, baseline cash flow, and evaluation difference stay strictly distinct: candidate and baseline are **each taxed independently under their own frozen tax rules** before subtracting (`CF_candidate - CF_baseline`), never re-taxing the difference stream. |
| **Automatic terminal salvage (`salvage_recoveries`)** | For `capital` assets whose `tax_category` sets `salvage_recovery: true`, undepreciated remaining book value at `t = E` (residual value once fully depreciated) is automatically credited as an after-tax inflow in `salvage_recoveries` (`asset_id`, `instance_id`, `component` in `{construction, maintenance, composite_asset}`, `item_id`, `t`, `amount`) and **already rolled into `annual_net_flows[E]`**; `false` produces no automatic terminal inflow. |
| **Pool VAT (`tax_cash.vat`) & category recognition (`tax_cash.vat_categories`)** | Under **Process & Tax**, `tax_cash.vat` charts monthly pool-level VAT paid, refunds claimed/arrived, and carry-forward; `tax_cash.vat_categories` records monthly output tax and creditable input VAT per `tax_category` and `pool` (**without allocating pool cash payments**). Closing VAT carry-forward and post-horizon refund receivables do not enter in-horizon cash inflows. |
| **Straight-line depreciation (`tax_cash.depreciation`) & `income_tax.enabled`** | Keyed by stable asset IDs (`construction:<instance_id>:<item_id>`, `maintenance:<instance_id>:<item_id>:op_year_<j>`, or global `<asset_id>`). **Book depreciation and `assets[].book_values` are strictly independent of `income_tax.enabled`**: disabling CIT skips tax deductions and sets `tax_cash.income` to `0` **without altering book depreciation or terminal salvage recovery**; depreciation never creates a second cash outflow. Loss carry-forward balances and `tax_cash.derived` surtaxes appear alongside. |
| **Device & port economic ledger (`cost_items`)** | Logs every `instance_id`, `component` (`construction` / `maintenance` / `energy_purchase` / `energy_sale` / `max_capacity`), `item_id` or `interface_id`, `tax_category`, `axis`, and `period` with exact `raw`, `gross`, `deductible_input`, `output_tax`, `net_basis`, and `net_revenue`—strictly an audit trail and **never double-counted**. |
| **Monthly demand (`monthly_demand`) & tiered bills (`monthly_tiered_bills`)** | Shows per-device, per-port calendar-month peak power/rate/charge and per-tier breakdown (`tier_index`, `quantity`, `rate`, `charge`) plus monthly totals in frozen `price_basis` raw contract terms (matching same-month `cost_items.raw`, with VAT-split `gross` sealed in `cost_items` and rolled into annual operating totals). |
| **Named amounts, movements & book values** | `amounts` (grouped by axis/unit), `cash_movements`, `net_cashflows`, and `assets[].book_values` are each inspectable via **Process & Tax** and Level-2 paginated filters. |

---

## 4. Engineering Curves & Dynamic Evaluator Tabs

Switch to **Engineering & Curves** to inspect electric/thermal/cooling balances, emissions boundaries, and full contiguous dispatch series:

1. **①** The raw-step dispatch plot supports interactive legend toggles per series (automatically listing overlapping series such as PV output and grid export). Use the window controls to page across **up to `1,000` contiguous raw steps per view** (**Previous window / Next window / Starting step**) while **preserving true demand peaks without smoothing raw step data**, or click **View step data table** to inspect exact row-by-row values.
   *(Note: Device series group by instance and variable name; auxiliary system series are labeled `System <block>.<variable>`, and legacy sealed evidence packages remain readable verbatim.)*

<figure class="pies-figure">
  <img src="/images/en/b06-06-results-curves.png" alt="Engineering and Curves tab showing callout 1 on multi-energy raw-step dispatch curves and interactive legend toggles" />
  <figcaption>Figure 3: Engineering &amp; Curves tab (① raw-step multi-energy dispatch plot and legend toggles preserving peak demand).</figcaption>
</figure>

When non-financial `evaluator` plugins (`ies.evaluation-report@1.0.0`) run alongside solving, each automatically mounts its own top-level tab rendering plugin-declared `summary`, `metrics`, `line`/`bar`/`area`/`scatter` `charts`, and `tables`.

---

## 5. Applying Schemes & Result Adoption

- **Apply scheme**: Click **Apply scheme** next to **Planning solution preview** on **Overview**. Starting from the project version referenced by the task snapshot, pIES writes solved planning parameters back onto device instances and derives a **new immutable project version** as the current workspace (previewing exact diffs in a confirmation modal; unsealed draft edits made after task submission are not carried over).
- **Adoption & reference markers**: Single-solution `adopt` or `reference` markers can be recorded via UI, REST API, or MCP to flag recommended designs across multi-scenario comparisons.

---

## 6. Exporting Excel Reports & Full Project Packages

Use the header shortcut or open **Outputs → Exports** in the sidebar. Every download authenticates directly against your active login session and project permissions.

1. **①** Select the **Report language** (**`简体中文`** or **`English`**—independent of your modeling UI locale).
2. **②** Click **Export Excel report** to download a **21-sheet formula-injection-safe workbook** sourced strictly from the same Sealed Evidence as the UI.
3. **③** Project owners can click **Export full project package** to download a portable `.zip` archive (containing models, versions, datasets, and historical sealed evidence—excluding user accounts and credentials) for migration or sharing (import steps: [Chapter 1: Projects and Access](/en/user-guide/projects-and-access)).

<figure class="pies-figure">
  <img src="/images/en/b05-06-export-excel.png" alt="Exports page showing callout 1 on Report language selector, callout 2 on Export Excel report button, and callout 3 on Export full project package card" />
  <figcaption>Figure 4: Export deliverables backed by Sealed Evidence (① Report language, ② 21-sheet Excel report, ③ Full project package).</figcaption>
</figure>

### Excel Workbook Sheet Structure

| Sheet Group | Included Worksheets |
| :--- | :--- |
| **Core overview sheets** | Task overview, solver status, equipment configuration, environmental summary, and engineering summary |
| **Sealed financial sheets**<br />*(when a primary financial evaluator ran)* | **Financial Summary (`财务摘要`)** (`perspective`, description, construction payments, operating breakdown, `CF[0..E]`, baseline comparison, `tax_cash.vat`, refunds, `tax_cash.income`, `tax_cash.depreciation`, loss carry-forward, NPV/IRR/payback), **Sealed Construction Decisions (`建设决策`)**, **Monthly Max Capacity Bills (`最大容量费账单`)**, **Monthly Tiered Bills (`阶梯计价账单`)**, **Sealed Salvage Recoveries (`期末残值回收`)**, **Sealed Cost & Revenue Items (`经济明细`)**, **Sealed Named Amounts (`命名金额`)**, **Sealed Cash Movement Occurrences (`收付发生项`)**, **Sealed Payments Including Post-horizon (`收付支付计划`)**, **Sealed Asset Bases (`资产基础`)**, **Sealed Book Values (`资产账面值`)** (not cash recoveries), **Category VAT Recognition (`科目级增值税`)** (not pool payments), and **Sealed Derived Tax Accruals and Payments (`派生税费`)** |
| **Step series & evaluator sheets** | Full un-decimated **Step Series Catalog** and **Step Series Values**, plus sanitized `<=31`-character worksheets for every non-financial `evaluation_reports` block |

### Export Troubleshooting

- **Button disabled**: Confirm the task completed with usable results (full project package export also requires project owner role).
- **Download blocked**: Check that your browser allows file downloads from the site and retry.
- **Persistent error**: Record project ID, task ID, error text, and product version, then follow [Chapter 7: Accounts, Administration, and Troubleshooting](/en/user-guide/administration-and-troubleshooting).

---

## Next Steps

- Manage MCP credentials, extension approvals, upgrades, and runtime troubleshooting: continue to [**Chapter 7: Accounts, Administration, and Troubleshooting**](/en/user-guide/administration-and-troubleshooting)
- Review all 7 version concepts, units, and platform hard limits: read [**Chapter 8: Concepts, Units, and Current Limits**](/en/user-guide/concepts-and-limits)
- Connect AI assistants to summarize sealed outputs via `get_task_result`: see [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
