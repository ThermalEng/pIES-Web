---
title: "Quick Start: Your First Calculation (B05)"
description: Complete your first end-to-end calculation in 5 minutes—download campus-pv-gas.zip, import it, inspect the topology, run validation, solve a 1-year optimization, and export bilingual Excel reports.
---

# Quick Start: Your First Calculation

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Goal &amp; Expected Duration
- **Goal**: Complete a full closed-loop run in **~5 minutes**—from downloading a starter project package to importing, inspecting the canvas, preflight validation, MILP optimization, reading sealed results, and exporting an Excel workbook (solver + financial evaluation take **~5.2 s**).
- **Prerequisites**: Access to a running pIES instance (default `http://localhost:18110`) signed in with an engineer or owner account, plus the official starter package [**`campus-pv-gas.zip`**](/downloads/campus-pv-gas.zip) (uses built-in constant irradiance and heat demand, so no external CSV is needed).
:::

<!-- TODO(v2.0.0): Verify official GitHub Release download URL for campus-pv-gas.zip upon v2.0.0 release tagging -->

## Verify Your Run in 5 Seconds

After importing the starter package and running the 1-year `optimization` task, your sealed results should match the numbers below (verified on `pIES v1.11.0`):

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Optimal PV Capacity (pv_cap)</div>
    <div class="pies-kpi-value">50.0 kWp</div>
    <div class="pies-kpi-sub">Optimality proven · Gap = 0.0% · ~5.2 s</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Construction Total (CAPEX)</div>
    <div class="pies-kpi-value">150,000 CNY</div>
    <div class="pies-kpi-sub">50 kWp × 3,000 CNY/kWp</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Year-1 Operating Net Flow</div>
    <div class="pies-kpi-value pies-kpi-value--pos">+116,760 CNY</div>
    <div class="pies-kpi-sub">Sale 131,400 − Heat 13,140 − O&amp;M 1,500</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">1-Year After-Tax NPV</div>
    <div class="pies-kpi-value">-41,888.89 CNY</div>
    <div class="pies-kpi-sub">IRR: Out of domain (out_of_domain)</div>
  </div>
</div>

---

## Step 1: Download & Import the Starter Package

Download [**`campus-pv-gas.zip`**](/downloads/campus-pv-gas.zip) locally, then open **Project Workspace** in pIES:

1. **①** Click **Import project package** in the top-right corner, select `campus-pv-gas.zip`, review the staged project name and currency in the proposal dialog, and click **Confirm import** (importing always creates an independent new project without overwriting existing work).
2. **②** Once the table refreshes, locate **园区光伏与燃气供热 / Campus PV and Gas Heating** and click its row to enter the project workbench.

<figure class="pies-figure">
  <img src="/images/en/b05-01-projects-import.png" alt="Project Workspace page showing callout 1 on Import project package button and callout 2 on the imported Campus PV and Gas Heating project row" />
  <figcaption>Figure 1: Import <code>campus-pv-gas.zip</code> from Project Workspace (① start import, ② open the imported project).</figcaption>
</figure>

---

## Step 2: Inspect Topology & Device-Bound Economics

Opening the project lands on **Inputs → System Modeling**:

1. **①** Review the **5 wired devices** on the canvas—`pv1` (Photovoltaic), `grid1` (Grid Connection), `gassupply` (Campus Gas Supply), `boiler1` (Gas Boiler), and `heatload` (Heat Load)—connected by color-coded <span class="pies-carrier pies-carrier--elec">Electricity</span>, <span class="pies-carrier pies-carrier--gas">Gas</span>, and <span class="pies-carrier pies-carrier--heat">Heat</span> edges.
2. **②** Click `pv1` on the canvas and switch across the three right-hand inspector tabs—**Physical &amp; Data / Economics / Advanced: Ports &amp; Equations**—to inspect its constant resource inputs (`500 W/m²` solar irradiance, `25 °C` ambient temperature) and device-bound costs (`3,000 CNY/kWp` CAPEX and `30 CNY/kWp/a` fixed O&amp;M).
3. **③** When ready, click **Validation** under **Execution** in the left sidebar.

<figure class="pies-figure">
  <img src="/images/en/b05-02-canvas-overview.png" alt="System Modeling canvas showing callout 1 on the 5-device topology, callout 2 on pv1 inspector tabs, and callout 3 on the Validation sidebar link" />
  <figcaption>Figure 2: Inspect the 5-device topology and <code>pv1</code> parameters (① canvas topology, ② inspector tabs, ③ Validation entry).</figcaption>
</figure>

---

## Step 3: Run Preflight Validation

Run a full preflight check before submitting a compute task to ensure topology wiring, units, interface bindings, and configurations are complete:

1. **①** Click **Run validation** in the top-right corner.
2. **②** Confirm that the result card shows **Passed** with **0 diagnostics** (zero blocking issues, errors, or warnings).
3. **③** Click **Tasks** in the left sidebar (or click **Go to Submit Task** next to the status badge).

<figure class="pies-figure">
  <img src="/images/en/b05-03-validation-pass.png" alt="Project Validation page showing callout 1 on Run validation button, callout 2 on Passed 0 diagnostics card, and callout 3 on Tasks sidebar link" />
  <figcaption>Figure 3: Confirm zero blocking issues in Project Validation (① Run validation, ② Passed 0 diagnostics, ③ open Tasks).</figcaption>
</figure>

---

## Step 4: Submit the 1-Year Optimization Task

On the **Tasks** page, click **+ Submit task** to open the submission modal and enter the official 1-year evaluation parameters (all fields require explicit input with no silent defaults):

| Submission Field | Entered Value | Engineering Basis |
| :--- | :--- | :--- |
| Task type | **Optimization** (`optimization`) | Co-optimizes PV capacity within bounds and 8,760-hour dispatch |
| Construction period (years, 0 allowed) | `0` | Demo CAPEX is incurred at construction year `0` |
| Operating years | `1` (inherited) | Inherited from the immutable **4-Field Project Baseline** |
| Evaluation years | `1` (derived) | Automatically derived as `E = K + N = 0 + 1` |
| Discount rate (decimal) | `0.08` | Standard `8%` annual discount rate |
| Construction payment ratios (JSON) | `[{"t": 0, "ratio": 1}]` | `100%` of construction cost paid at `t = 0` |
| Evaluation comparison mode | **Absolute (`absolute`)** | Standalone evaluation with no baseline difference subtraction |

1. **①** Verify that task type is set to **Optimization** (`optimization`) and confirm the evaluation parameters above inside the modal.
2. **②** Click **Submit task** at the bottom-right to freeze an immutable calculation snapshot and dispatch the job to an isolated container.

<figure class="pies-figure">
  <img src="/images/en/b05-04-task-submit.png" alt="Submit task modal showing callout 1 on the optimization type and evaluation confirmation fields, and callout 2 on the Submit task button" />
  <figcaption>Figure 4: Confirm the 1-year evaluation parameters and submit the optimization run (① review fields, ② Submit task).</figcaption>
</figure>

Back on the **Tasks** list view:

1. **①** You can click **+ Submit task** anytime to launch additional scenarios or sensitivity runs.
2. **②** After roughly **5 seconds** (`5.16 s` measured), the task row transitions to **Completed** (with solver termination `optimal`).
3. **③** Click **View results** in the right-hand detail panel to inspect the sealed outputs.

<figure class="pies-figure">
  <img src="/images/en/b05-04b-task-completed.png" alt="Tasks page showing callout 1 on + Submit task button, callout 2 on Completed task row, and callout 3 on View results button" />
  <figcaption>Figure 5: Task converges in ~5 seconds (① submit another run, ② Completed status, ③ open View results).</figcaption>
</figure>

---

## Step 5: Inspect Sealed Results & Interpret 1-Year KPIs

Under **Outputs → Results**, every chart and figure comes strictly from read-only **Sealed Evidence**:

1. **①** Use the four top tabs to inspect each layer: **Overview / Financials &amp; Cash Flows / Process &amp; Tax / Engineering &amp; Curves**.
2. **②** On **Overview**, verify the core financial KPI strip: Construction total `C = 150,000.00 CNY`, 1-year `NPV = -41,888.89 CNY`, and `Project IRR = —` tagged with **Out of domain** (`out_of_domain`).
3. **③** Check the **Sealed solver status** bar underneath: verify **Optimality proven** and `Gap: 0.0%`. Scroll slightly down to **Planning solution preview** to see optimal PV capacity converged at `pv_cap = 50.0 kWp`.

<figure class="pies-figure">
  <img src="/images/en/b05-05-results-overview.png" alt="Results Overview page showing callout 1 on the four tabs, callout 2 on financial KPI cards, and callout 3 on Sealed solver status bar" />
  <figcaption>Figure 6: Results → Overview displaying sealed KPIs and mathematical optimality proof (① tabs, ② financial KPIs, ③ solver status).</figcaption>
</figure>

::: tip Why does a 1-year demo package report negative NPV, pv_cap at the 50 kWp lower bound, and IRR = out_of_domain?
This behavior is completely expected mathematically and financially—not a solver or configuration error:
1. **Intentional 1-year smoke-test horizon**: `campus-pv-gas.zip` fixes `operation_years = 1` so new users can experience the complete modeling, MILP solving, and financial accounting pipeline in ~5 seconds without preparing multi-year CSVs.
2. **One year of inflows cannot recover upfront CAPEX**: At `50.0 kWp` and constant `500 W/m²` irradiance, annual PV generation (`219,000 kWh`) yields `+131,400.00 CNY` in electricity sales. Subtracting boiler heat purchases (`13,140.00 CNY`) and fixed PV O&amp;M (`1,500.00 CNY`) leaves **`+116,760.00 CNY`** in Year-1 net operating cash flow. Discounted at `8%` (`+108,111.11 CNY`), this is still below the `150,000.00 CNY` upfront CAPEX, producing `NPV = -41,888.89 CNY`. Because each kWp returns `2,405.56 CNY/kWp` discounted in Year 1 versus `3,000 CNY/kWp` CAPEX, maximizing NPV puts `pv_cap` at its lower bound (`50.0 kWp`).
3. **Meaning of `out_of_domain`**: With `-150,000` followed by `+116,760`, only a negative mathematical IRR root (`-22.16%`) exists. Rather than faking `0%`, pIES restricts IRR searches to `≥ 0` and explicitly reports **Out of domain (`out_of_domain`)**, guiding you back to NPV.

In realistic **10–25 year** projects (by setting `operation_years` to `10` or `25` at project creation), multi-year solar revenue easily recovers CAPEX and produces positive NPV and IRR—see the 10-year campus showcase in [Product Introduction](/en/overview/product-introduction) and the extension guide in [Two Starter Case Tutorials](/en/tutorials/basic-cases).
:::

---

## Step 6: Export Bilingual Excel Workbooks & Full Project Package

Navigate to **Outputs → Exports** in the left sidebar to package deliverables:

1. **①** Select your desired **Report language** (`简体中文` or `English`).
2. **②** Click **Export Excel report** to download a linked **21-sheet workbook** (containing solver status, device specs, financial summary, construction decisions, economic details, and full 8,760-hour step series—e.g., `report-5-3.xlsx`, ~`271 KB`).
3. **③** To archive or share the complete model, version history, and sealed evidence with colleagues, click **Export full project package** on the right to download a portable `.zip` archive (owner-only; excludes user accounts and credentials).

<figure class="pies-figure">
  <img src="/images/en/b05-06-export-excel.png" alt="Exports page showing callout 1 on Report language selector, callout 2 on Export Excel report button, and callout 3 on Export full project package card" />
  <figcaption>Figure 7: Export evidence-backed Chinese/English Excel workbooks or a full project package (① language, ② Export Excel report, ③ Export full project package).</figcaption>
</figure>

---

## Next Steps

- Build a 5-year PV + battery project from an empty workspace (Data Generator DAGs, 2h storage constraint, and difference evaluation): follow [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
- Walk through both official starter packages side by side (NPV maximization vs. cost minimization, variable O&amp;M, and step-curve inspection): read [**Two Starter Case Tutorials**](/en/tutorials/basic-cases)
- Cross-check engineering concepts and verbatim bilingual UI terms: consult the [**Bilingual Glossary**](/en/reference/glossary)
- Review supported physical horizons, tax boundaries, and solver guarantees: see [**Capabilities, Scenarios &amp; Boundaries**](/en/overview/capabilities-and-boundaries)
