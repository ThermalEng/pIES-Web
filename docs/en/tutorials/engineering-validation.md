---
title: 25-Year Engineering Case Validation Report (B09)
description: Rigorous 25-year (438,288-step, 30-min) anonymized industrial park PV and battery validation report covering lossless 1.7.0 → v1.11.0 contract migration, 22.6×–27.7× solver speedup, double-precision physical/tax reconciliation, and constructive lower-bound proof for coupled 25-year storage.
---

# 25-Year Engineering Case Validation Report

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156 / 7210af15)</span>

::: info Verification Scope, Anonymization &amp; Release Baseline
- **Target Release vs. Live Verification Baseline**: Prepared for the **`v2.0.0`** public release documentation baseline; all timing, memory, solver, and reconciliation figures below were measured live on **`pIES v1.11.0` (`PR #156` / commit `7210af15`)** on `2026-12-17` (UTC).
- **Official Plugin Suite**: `ies.generator.highs_milp@1.3.1` + `ies.solver.highs@1.16.1` + `ies.evaluator.finance@1.2.0`, executed with official defaults (`acceleration.mode = "on_demand_mutex"`, `mode = "planning"`, `precision = "medium"`, `seed = 42`, `outputs = ["solution"]`).
- **Container Envelope**: **`16 GiB` stage memory cap / `8` CPU cores**, serialized across all four 25-year scenarios with **0 OOM events**.
- **Strict Anonymization**: All project identifiers are anonymized as **Anonymized Industrial Park**; zero proprietary names, real passwords, API tokens, or host paths appear anywhere in the inputs or outputs.
:::

<!-- TODO(v2.0.0): V2-05 Append converged 25-year Case 2B/2C optimal runs here if solver upgrades land prior to final v2.0.0 release -->

## Headline Verification Metrics

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Verified Horizon</div>
    <div class="pies-kpi-value">438,288 steps</div>
    <div class="pies-kpi-sub">25 yr · 30 min (2026–2050 incl. 6 leap years)</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Solver Speedup</div>
    <div class="pies-kpi-value pies-kpi-value--pos">22.6×–27.7×</div>
    <div class="pies-kpi-sub">Case 1 (22.59×) / Case 2A (27.71×) vs. 1.7.0</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Max Physical Residual</div>
    <div class="pies-kpi-value pies-kpi-value--pos">≤ 3.03 × 10⁻⁹ kW</div>
    <div class="pies-kpi-sub">All 438,288 steps audited without sampling</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">NPV Relative Error</div>
    <div class="pies-kpi-value pies-kpi-value--pos">≤ 6.75 × 10⁻¹⁵</div>
    <div class="pies-kpi-sub">26-yr (312-month) full-tax independent audit</div>
  </div>
</div>

<figure class="pies-figure">
  <img src="/images/diagrams/b09-25y-verification-architecture-en.svg" alt="B09 25-year engineering verification architecture showing the anonymized 5-device industrial park electrical bus and 7 source-allocation equations on the left, the 4-scenario matrix (Cases 1, 2A, 2B, 2C) on the right, and the 1.7.0 to v1.11.0 speedup and double-precision tolerance proof band at the bottom" />
  <figcaption>Figure 1: End-to-end 25-year (438,288-step) validation architecture—anonymized 5-device bus modeling, 4-scenario matrix, and double-precision independent audit.</figcaption>
</figure>

---

## 1. Verification Objectives, Environment & Version Baseline

Typical-day spreadsheets often miss multi-decade battery state-of-charge (SOC) continuity, leap-year calendar drift on February 29, monthly maximum demand peaks, and multi-year VAT input-credit carryforwards. This validation study stresses pIES on a **full-horizon 25-year (`438,288`-step, 30-minute) industrial park PV and battery benchmark** across three pillars:

1. **Lossless Public Contract Migration**: Verify that the legacy `1.6.0 / 1.7.0` engineering specification migrates faithfully onto `1.8.0–1.11.0` public contracts (device-bound economics, self-contained device nodes, and the 4-field project baseline) via `/api/mcp` with zero engine code edits, zero shortcuts, and zero artificial capacity caps;
2. **Performance & Memory Proof**: Benchmark wall-clock runtime, stage breakdown, peak RAM, and batch hourly curve retrieval on `v1.11.0` (post-PR #119 / PR #156) directly against the `1.7.0` (pre-PR-#119) historical baseline;
3. **Independent Double-Precision Audit & Honest Convergence Reporting**: Recompute every physical equation across all `438,288` steps and every financial/tax line across all `26` years (`312` tax months) in pure Python without importing any pIES code, and provide a rigorous mathematical root-cause diagnosis plus constructive lower-bound proof for the two 25-year coupled battery runs (`Case 2B` and `Case 2C`).

### 1.1 `1.7.0` Historical Baseline vs. `v1.11.0` Verification Environment

| Comparison Dimension | `1.7.0` Legacy Baseline (Pre-PR #119) | `v1.11.0` Live Baseline (PR #156 / `7210af15`) | Engineering Significance |
| :--- | :--- | :--- | :--- |
| **Runtime Build & Release Alignment** | Historical `1.7.0` benchmark runs | `pIES v1.11.0` (`7210af15`), targeting public `v2.0.0` | Establishes verified numerical & performance baseline for `v2.0.0` |
| **Official Plugin Suite** | `highs_milp@1.0.1` + `highs@1.7.3` + `finance@1.0.0` | `highs_milp@1.3.1` + `highs@1.16.1` + `finance@1.2.0` | Upgraded matrix builder, HiGHS engine, and difference-mode tax evaluator |
| **Modeling & Data Contracts** | Legacy timing fields, `_N` external refs, CSV `# device_id` | Immutable 4-field baseline (`1.10.0`), self-contained nodes (`1.9.0`), device-agnostic CSVs | Clean Copy-on-Drop isolation and multi-device CSV reuse |
| **Economics & Tax Layering** | Monolithic profile mixing asset prices & project refs | Reusable regional profile (`1.8.0`) + device-bound economics + `FinanceOverrides` | Decouples regional tax rules from project-specific CAPEX & tariffs |
| **Hourly Curve Retrieval** | 26 sequential single-field `/hourly` calls (`121–155 s`) | Single-pass paginated `GET /result/hourly?fields=...&limit=50000` | Streams all 19 × 438,288 steps in `~22–25 s` (`>5×` faster) |
| **Timeout Safety Gate** | `1,800 s` timeout emitted idle zero-dispatch pseudo-feasible KPIs | Strictly seals `insufficient_evidence` & skips financial evaluator | Eliminates misleading negative-NPV artifacts from unconverged runs |

### 1.2 Contract Migration Audit (`1.6.0 / 1.7.0` → `v1.11.0`)

| Migration Layer | Legacy `1.7.0` Form | `v1.11.0` Public Contract Form (`1.8.0`–`1.10.0`) | Mathematical Equivalence Proof |
| :--- | :--- | :--- | :--- |
| **Baseline & 14 CSVs** | Legacy time params; `# device_id` headers | Immutable `project_baseline`; `# device_id` stripped, 14 canonical CSVs preserved via `clone_project` | Annual load `17,802,560.0 kWh`, PV `762.0 h` exact match |
| **Self-Contained Nodes (`1.9.0`)** | External refs + `kind` field | 5 inline nodes with `asset_origin`; `grid` retains `electricity_export[t] × electricity_import[t] = 0`; `pv_existing`/`pv_new` keep AC cap & curtailment eqs; uncapped `battery` | 438,288-step equation residual `≤ 3.03 × 10⁻⁹ kW` |
| **Regional Tax Profile (`1.8.0`)** | Mixed prices & project refs in profile | Project-agnostic `cn-industrial-25y-benchmark` (`tax_inclusive`): 8 tax categories, `main_pool` VAT credit, `10%` surtax, `25%` CIT | Zero project-specific refs; 0 validation diagnostics |
| **Device-Bound Economics & Optional Gate** | External `finance_binding` + 4 manual `cost_occurrence` items | Case 1 `pv_new.economics` embeds CAPEX & 7 split `annual_constant` O&M items gated by `z ∈ {0, 1}` via optional unit `pv_build`; roof reinforcement sets `residual_ratio = "1"`, `salvage_recovery = false` (0 depreciation) + `5%` (`17,500 z`) terminal recovery via `FinanceOverrides.net_cashflows` | Depreciation, VAT credit, and salvage match `1.7.0` to `0.0 CNY` |
| **BESS Replacements & Tariffs (`1.8.0`)** | Top-level `maintenance_expenses` + `tariff_bindings` / `demand_bindings` | Case 2 `grid.economics.energy_tariffs` embeds 12-month `monthly_daily` TOU, `33 CNY/(kW·mo)` `max_capacity_charge`, and `0.4026 CNY/kWh` export; `battery.economics` embeds `1,360 C` CAPEX, `30 C/yr` O&M, and Year 10/20 `816 C` (`overhaul_10y`) | Identical 26-year tax & depreciation recursion |
| **Cross-Device Settlement & Working Capital** | Global `amounts` / `cash_movements` in profile | `FinanceOverrides` maps 7 `system_equations`-linked `cash_movements` (Case 1 `0.62` / `0.4026`; Case 2 factory `0.62` PV purchase) + `net_cashflows` working capital | Annual net cash flow error `≤ 1.86 × 10⁻⁹ CNY` |

::: warning Critical Modeling Check: Preserving the Grid Import/Export Mutual Exclusion Equation
During an initial Case 2A trial run, omitting the built-in `electricity_export[t] × electricity_import[t] = 0` mutual exclusion constraint from the self-contained `grid` node allowed the solver to simultaneously import cheap grid power while exporting existing PV power during daytime hours—artificially inflating the 25-year factory baseline NPV from `-135,502,701.69 CNY` to `-126,382,606.07 CNY` (a **`9,120,095.62 CNY`** distortion). Restoring the grid mutex equation immediately aligned Case 2A with the `1.7.0` reference across all **14 significant digits**.
:::

---

## 2. Anonymized Industrial Park Assumptions & Input Boundaries

### 2.1 Immutable 4-Field Baseline & 14 Canonical Datasets

- **4-Field Project Baseline (`1.10.0`)**: `resolution = "30min"` (`Δt = 0.5 h`), `start_year = 2026`, `operation_years = 25`, `scenario_mode = "single"`, `currency = "CNY"`.
- **Full-Calendar Step Count**: Spanning `2026–2050`, including `6` leap years (`2028`, `2032`, `2036`, `2040`, `2044`, `2048`), totaling `9,131` calendar days × `48` steps/day = **`438,288` contiguous 30-minute steps**.
- **Evaluation Horizon & Financing**: Construction period `K = 1` year (`100%` construction outlay at `t = 1`, `t = 0` is `0`), operation period `N = 25` years (`t = 2..26`), evaluation period `E = 26` years (`312` tax months); `100%` equity financed, after-tax discount rate `r = 6.3%`, `tax_inclusive` price basis.
- **14 Anonymized CSV Inputs**:
  - **Typical-Year Load (`eload`, `data_repeat` `17,520` steps)**: **`17,802,560 kWh/a`** (`17.80 GWh/a`), peak `5,600.0 kW`, mean `2,032.26 kW`, load factor `36.29%` (`445,341,040.00 kWh` over 25 years).
  - **Normalized PV Output (`data_repeat` `17,520` steps)**: **`762.0 h/a`** equivalent full-load hours.
  - **12 Monthly TOU Tariff CSVs (`monthly_daily`, 48 steps/day)**: Peak-to-valley price ratio **`2.90–5.31`** across all 12 months.
  - **Grid Limits & Demand Charge**: `20,000 kW` (`20 MW`) import/export cap, **`33 CNY/(kW·mo)`** natural-month maximum demand charge, and **`0.4026 CNY/kWh`** surplus grid export tariff.

### 2.2 Five Self-Contained Devices (`1.9.0`)

| Device | Asset Origin | Physical Specs &amp; Operational Bounds | Physical Equations &amp; Constraints | Economic Role (Case 1 vs. Case 2) |
| :--- | :--- | :--- | :--- | :--- |
| `grid` | `existing` | Import cap `20,000 kW`<br />Export cap `20,000 kW` | `electricity_export[t] × electricity_import[t] = 0` (grid mutex) | **Case 2**: 12-month `monthly_daily` TOU + `33 CNY/(kW·mo)` demand + `0.4026 CNY/kWh` export; **Case 1**: zero factory import bill |
| `eload` | `existing` | `17,802,560 kWh/a`<br />Peak `5,600.0 kW` · Mean `2,032.26 kW` | Step-by-step rigid demand balance (`input_load_match_kw`) | No direct tariff; pays PV and grid via source-allocation settlement |
| `pv_existing` | `existing` | `4,000 kWp` DC / `3,125 kW` AC (ratio `1.28`)<br />`762.0 h/a` → `3,048,000 kWh/a` | DC/AC inverter cap + explicit curtailment equation | **Case 2**: Factory purchases existing PV power at `0.62 CNY/kWh`; surplus exports at `0.4026 CNY/kWh` |
| `pv_new` | `new` (Case 1) | Planning bounds `q ∈ [0, 3,680] kWp`<br />`762.0 h/a` available yield | Optional gate `z ∈ {0, 1}` (`pv_build`) + AC cap + curtailment eq | **Case 1**: Investor CAPEX `3,350 q + 350,000 z`, fixed O&amp;M `48.05 q + 101,050 z`; sells to factory at `0.62` &amp; grid at `0.4026` |
| `battery` | `new` (Case 2B/2C) | `η_ch = 0.90`, `η_dis = 0.98`<br />`2 h` C-rate (`C = 2P`), no artificial size cap | Continuous SOC across `438,288` steps &amp; 24 cross-year boundaries; charge/discharge mutex; **no battery export to grid** | **Case 2B/2C**: Initial CAPEX `1,360 C`, annual O&amp;M `30 C`, Year 10 &amp; 20 `60%` replacements (`816 C` each), working capital `15 C` |

### 2.3 Electrical Bus & Seven Source-Allocation Conservation Equations

To settle distinct electricity flows under separate bilateral prices (e.g., `0.62 CNY/kWh` factory self-consumption vs. `0.4026 CNY/kWh` grid export) while structurally preventing battery-to-grid arbitrage, the electrical bus (`bus_balance_kw`) enforces **7 source-allocation conservation equations (`*_source_kw`)**:

1. `old_pv_source_kw`: Existing PV output = `old_pv → eload` + `old_pv → battery` + `old_pv → grid`;
2. `new_pv_source_kw`: New PV output = `new_pv → eload` + `new_pv → battery` + `new_pv → grid`;
3. `grid_source_kw`: Grid import = `grid → eload` + `grid → battery`;
4. `load_source_kw`: Factory demand `eload` = `grid → eload` + `old_pv → eload` + `new_pv → eload` + `battery → eload`;
5. `charge_source_kw`: Battery charging = `grid → battery` + `old_pv → battery` + `new_pv → battery`;
6. `discharge_source_kw`: Battery discharging = `battery → eload` (forbids direct battery export to `grid`);
7. `export_source_kw`: Grid export = `old_pv → grid` + `new_pv → grid` (forbids grid-to-grid or battery-to-grid export).

### 2.4 Financial, Tax & Depreciation Rules (`cn-industrial-25y-benchmark`)

| Economic / Tax Rule | Case 1 (25-Yr New PV · Investor) | Case 2A / 2B / 2C (25-Yr Factory BESS · Factory) |
| :--- | :--- | :--- |
| **Financing &amp; Horizon** | `K = 1` (`100%` at `t = 1`), `N = 25` (`E = 26`), `100%` equity, `r = 6.3%` | Same (`Case 2A` CAPEX = `0.00 CNY`) |
| **CAPEX Breakdown** | PV equipment `3,350 q` (`pv_equip_20y`) + roof reinforcement `350,000 z` (`pv_reinforcement_nondep`) | **2B/2C**: Battery initial CAPEX `1,360 C` (`battery_cap_10y`); `6,800,000.00 CNY` at `5 MWh / 2.5 MW` |
| **Annual Fixed O&amp;M** | 7 split items totaling `48.05 q + 101,050 z`: insurance `6.70 q + 700 z` (`om_no_vat` `0%`), repair `3.35 q + 350 z` (`om_vat_6` `6%`), materials `8.00 q` &amp; other `30.00 q` (`om_vat_13` `13%`), labor `100,000 z` (`om_no_vat` `0%`) | **2B/2C**: Fixed O&amp;M `30 C` (`150,000.00 CNY/yr` in Case 2B) |
| **Year 10 &amp; 20 Replacements** | None | `60%` of initial CAPEX at Year 10 &amp; Year 20: `816 C` each (`4,080,000.00 CNY` in Case 2B), category `overhaul_10y` |
| **Working Capital** | `30 q` (`110,400.00 CNY` at `q* = 3,680`), outflow `t = 2`, recovery `t = 26` | `15 C` (`75,000.00 CNY` in Case 2B), outflow `t = 2`, recovery `t = 26` |
| **VAT, Surtax &amp; CIT** | `13%` VAT (`power_trade`, `om_vat_13`), `9%` (`pv_equip_20y`), `6%` (`om_vat_6`), `0%` (`om_no_vat`); `main_pool` credit; `10%` surtax (`5% + 5%`); `25%` CIT (`0` loss carryforward) | `13%` VAT (`power_trade`), `9%` (`battery_cap_10y`, `overhaul_10y`); `main_pool` credit; `10%` surtax; `25%` CIT |
| **Depreciation &amp; Salvage** | Equipment: 20-yr straight-line ex-VAT, `5%` salvage recovered (`565,504.59 CNY`); reinforcement: 0 depreciation (`residual_ratio = "1"`, `salvage_recovery = false`) + `5%` (`17,500 z`) recovery via `net_cashflows` | Initial battery: 10-yr straight-line ex-VAT, `5%` salvage (`311,926.61 CNY` in 2B); replacements: 10-yr straight-line ex-VAT, `0%` salvage |
| **Comparison Mode** | `absolute` | Case 2A is `absolute` frozen baseline; Cases 2B &amp; 2C use `difference` vs. `T18 / E11` (`CF_c − CF_b`) |

---

## 3. Four-Scenario Verification Results & `1.7.0 → v1.11.0` Performance

### 3.1 Master Scenario Matrix (`pIES v1.11.0 / PR #156`)

| Scenario | Project / Task / Evidence | Budget &amp; Wall-Clock | Stage Breakdown (Gen / Solve / Eval) | Peak RAM (`16 GiB` Cap) | `math_status` / Reason / `Gap` | Optimal Sizing | Sealed After-Tax NPV (CNY) | Sealed After-Tax IRR |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- | ---: | ---: |
| **Case 1**: 25-Yr New PV Sizing (Investor) | `P10 / T17 / E10` | `900 s` / **`321.5 s` (`5m 21s`)** | `215.2 s` / **`73.9 s`** / `32.5 s` | `5.01 GiB` (`0 OOM`) | **`solved` / `optimal` / `0.0`** | `q* = 3,680.0 kWp`, `z* = 1` | **`+827,273.96`** | **`7.0597%`** (`normal`) |
| **Case 2A**: 25-Yr Factory Baseline (No BESS) | `P11 / T18 / E11` | `600 s` / **`227.8 s` (`3m 48s`)** | `199.4 s` / **`6.0 s`** / `22.4 s` | `6.96 GiB` (`0 OOM`) | **`solved` / `optimal` / `0.0`** | `C = 0 kWh`, `P = 0 kW` | **`-135,502,701.69`** | `null` (`no_solution`) |
| **Case 2B**: 25-Yr Fixed `5 MWh / 2.5 MW` BESS (vs. `T18`) | `P12 / T19 / E12` | `900 s` / `1,205.8 s` (`20m 06s`) | `302.4 s` / `902.1 s` / `1.3 s` (`skipped`) | `9.34 GiB` (`0 OOM`) | `not_solved` / `time_limit` / `null` (`insufficient_evidence`) | No full-mutex feasible solution in `900 s` | `null` (`outcome_not_normal`, safely skipped) | `null` |
| **Case 2C**: 25-Yr Free-Size `2h` BESS (`C = 2P`, vs. `T18`) | `P13 / T20 / E13` | `900 s` / `1,653.5 s` (`27m 34s`) | `750.7 s` / `901.5 s` / `1.3 s` (`skipped`) | `8.38 GiB` (`0 OOM`) | `not_solved` / `time_limit` / `null` (`insufficient_evidence`) | No full-mutex feasible solution in `900 s` | `null` (`outcome_not_normal`, safely skipped) | `null` |

### 3.2 Live Sealed Results in Web UI (Case 1 & Case 2A)

Inspecting **Results → Overview** in the live web workbench confirms exact agreement between sealed evidence and UI display:

- **Case 1 (Figure 2)**:
  - **①** The sealed solver status strip certifies **Optimality proven**, objective **`827,273.96 CNY`**, and **`Gap: 0.0%`** (matching `best_bound = 827,273.96`);
  - **②** The financial KPI strip shows after-tax **`NPV = 827,273.96 CNY`**, after-tax **`IRR = 7.0597%`** (card rounded to 1 decimal place: `7.1%`), static payback **`12.37 yr`**, and dynamic payback **`22.54 yr`**.
  - **Additional verified figures**: Initial CAPEX `12,678,000.00 CNY` (`12,328,000.00` equipment + `350,000.00` reinforcement), fixed O&M `277,874.00 CNY/yr`, terminal salvage `583,004.59 CNY`; 25-year new PV generation `70,132,333.73 kWh` (`61,378,042.14 kWh` or `87.52%` to factory, `8,754,291.59 kWh` or `12.48%` exported, `0.00 kWh` curtailed).

<figure class="pies-figure">
  <img src="/images/en/b09-01-case1-results.png" alt="Case 1 Results Overview in pIES web UI: callout 1 highlights Optimality proven 827,273.96 CNY with Gap 0.0%; callout 2 highlights financial KPI cards showing NPV 827,273.96 CNY, IRR 7.1% (exact 7.0597%), static payback 12.37 yr, and dynamic payback 22.54 yr" />
  <figcaption>Figure 2: Case 1 Results → Overview (① Optimality proven &amp; Gap 0.0%, ② 26-year NPV, IRR, and payback KPI strip).</figcaption>
</figure>

- **Case 2A (Figure 3)**:
  - **①** The solver status strip certifies **Optimality proven** and **`Gap: 0.0%`** in just **`6.0 s`** solve time;
  - **②** The financial KPI strip reports the frozen 25-year no-storage factory baseline **`NPV = -135,502,701.69 CNY`** and **`IRR = No solution` (`no_solution`)**, serving as the frozen reference (`T18 / E11`) for Cases 2B and 2C.
  - **Additional verified figures**: 25-year load `445,341,040.00 kWh`, grid import `407,927,654.72 kWh`, existing PV generation `47,375,137.32 kWh` (`9,961,752.04 kWh` exported); 300 monthly demand peaks span `3,600.00–5,600.00 kW` (mean `4,265.36 kW`, Year-1 demand bill `1,681,164.50 CNY`). Because pure-expense cash flows remain strictly negative (`VAT paid = 0.00 CNY`, `CIT = 0.00 CNY`), `irr_status = "no_solution"` is reported transparently rather than fabricating `0%`.

<figure class="pies-figure">
  <img src="/images/en/b09-02-case2a-baseline.png" alt="Case 2A Results Overview in pIES web UI: callout 1 highlights Optimality proven and Gap 0.0%; callout 2 highlights the frozen 25-year factory baseline KPI cards showing NPV -135,502,701.69 CNY and IRR No solution" />
  <figcaption>Figure 3: Case 2A Results → Overview (① 6.0 s Optimality proven &amp; Gap 0.0%, ② frozen baseline NPV -135.50M CNY &amp; IRR No solution).</figcaption>
</figure>

### 3.3 `1.7.0` vs. `v1.11.0` Performance & Memory Comparison

| Benchmark Dimension | `1.7.0` (Pre-PR #119 Baseline) | `v1.11.0` (`PR #156` Measured) | Speedup / Resource Gain |
| :--- | :--- | :--- | :--- |
| **Case 1 Wall-Clock / Solve** | Web `46m 41s` (solve `1,668 s`); MCP `1,800 s` timeout | Total **`5m 21s`** (`321.5 s`), solve **`73.9 s`** (`Gap = 0.0`) | **`8.71×`** total speedup, **`22.59×`** solve speedup, exact digit parity |
| **Case 2A Wall-Clock / Solve** | `18m 34s`–`18m 49s` (solve `166 s`, peak RAM `5.7 GiB`) | Total **`3m 48s`** (`227.8 s`), solve **`6.0 s`** (`Gap = 0.0`) | **`4.89×`** total speedup, **`27.71×`** solve speedup, 14-digit NPV match |
| **Case 2B Matrix Gen &amp; Peak RAM** | Gen `18–19 min`, `1,800 s` idle stall, `13.33 GiB` RAM | Gen **`5m 02s`** (`302.4 s`), peak **`9.34 GiB`** (`0 OOM`) | **`3.67×`** gen speedup, **`-30.0%`** RAM, safe `insufficient_evidence` gate |
| **Case 2C Matrix Gen &amp; Peak RAM** | Gen `18–19 min`, `1,800 s` `C = 0` stall, `14.19 GiB` RAM | Gen **`12m 31s`** (`750.7 s`), peak **`8.38 GiB`** (`0 OOM`) | **`1.52×`** gen speedup, **`-40.9%`** RAM (`~30%–41%` lower peak RAM) |
| **25-Yr Full Hourly Retrieval** | 26 serial single-field `/hourly` calls (`121–155 s`) | Paginated `GET /result/hourly` (19 × 438,288 steps in **`~22–25 s`**) | **`> 5×`** faster, eliminating single-worker blocking |

---

## 4. Full 438,288-Step Physical & 26-Year Financial Audit Tolerances

To avoid circular self-validation, an independent pure-Python verifier (importing zero pIES modules or solver libraries) pulled all `18–19` × `438,288` curves in a single pass via `GET /result/hourly?fields=...&limit=50000` (`~22–25 s` per task vs. `121–155 s` in `1.7.0`) and recomputed every physical invariant and 26-year (`312`-month) tax recursion from scratch.

### 4.1 Full `438,288`-Step Physical Conservation & Invariants (Zero Sampling)

| Audited Invariant | Case 1 (`T17`) Max Residual / Excess | Case 2A (`T18`) Max Residual / Excess | Strict Audit Threshold | Status |
| :--- | ---: | ---: | ---: | :--- |
| Public Electrical Bus Balance (`kW`) | `9.09 × 10⁻¹³` | `3.03 × 10⁻⁹` | `< 1.0 × 10⁻⁵` | **PASS** |
| Input Load Curve Step Fidelity (`kW`) | `0.0` | `0.0` | `< 1.0 × 10⁻⁵` | **PASS** |
| Max Residual Across 7 Source-Allocation Eqs (`kW`) | `9.09 × 10⁻¹³` | `3.03 × 10⁻⁹` | `< 1.0 × 10⁻⁵` | **PASS** |
| PV AC Limit / DC-AC Ratio / Curtailment Balance (`kW`) | `4.55 × 10⁻¹³` | `4.55 × 10⁻¹³` | `< 1.0 × 10⁻⁵` | **PASS** |
| Battery SOC Step &amp; 24 Cross-Year Continuity (`kWh`) | `0.0` | `0.0` | `< 1.0 × 10⁻⁵` | **PASS** |
| Charge/Discharge Mutex `max_t min(ch, dis)` (`kW`) | `0.0` | `0.0` | `< 1.0 × 10⁻⁵` | **PASS** |
| Grid Import/Export Mutex `max_t min(in, out)` (`kW`) | `0.0` | `0.0` | `< 1.0 × 10⁻⁵` | **PASS** |
| 300-Month Peak Demand Error (`kW`) | — | `0.0` | `< 1.0 × 10⁻⁵` | **PASS** |
| 300-Month Demand Charge Bill Error (`CNY`) | — | `2.91 × 10⁻¹¹` | `< 1.0 × 10⁻²` | **PASS** |

### 4.2 Full 26-Year (`t = 0..26`) Financial & Tax Reconciliation

| Audited Line Item | Case 1 (`T17`) pIES Sealed | Case 1 Independent | Case 1 Abs / Rel Error | Case 2A (`T18`) Abs / Rel Error | Status |
| :--- | ---: | ---: | ---: | ---: | :--- |
| Initial CAPEX Total (`CNY`) | `12,678,000.00` | `12,678,000.00` | `0.0` / `0.0` | `0.0` / `0.0` | **PASS** |
| Annual Fixed O&amp;M Total (`CNY/yr`) | `277,874.00` | `277,874.00` | `0.0` / `0.0` | `0.0` / `0.0` | **PASS** |
| Terminal Salvage Recovery (`t = 26`, `CNY`) | `583,004.59` | `583,004.59` | `0.0` / `0.0` | `0.0` / `0.0` | **PASS** |
| Annual VAT Paid Max Error (`CNY`) | — | — | `1.02 × 10⁻¹⁰` | `0.0` | **PASS** |
| Year-End VAT Credit Max Error (`CNY`) | — | — | `1.16 × 10⁻¹⁰` | `9.31 × 10⁻⁸` | **PASS** |
| Annual Surtax (`10%`) Max Error (`CNY`) | — | — | `1.09 × 10⁻¹¹` | `0.0` | **PASS** |
| Annual Straight-Line Depreciation Max Error (`CNY`) | — | — | `1.16 × 10⁻¹⁰` | `0.0` | **PASS** |
| Annual Taxable Income Max Error (`CNY`) | — | — | `6.98 × 10⁻¹⁰` | `5.59 × 10⁻⁹` | **PASS** |
| Annual CIT (`25%`) Max Error (`CNY`) | — | — | `1.75 × 10⁻¹⁰` | `0.0` | **PASS** |
| Annual After-Tax Net Cash Flow Max Error (`CNY`) | — | — | `6.98 × 10⁻¹⁰` | `1.86 × 10⁻⁹` | **PASS** |
| **After-Tax NPV (`r = 6.3%`, `CNY`)** | `827,273.96341552` | `827,273.96341553` | **`5.59 × 10⁻⁹`** / **`6.75 × 10⁻¹⁵`** | **`5.96 × 10⁻⁸`** / **`4.40 × 10⁻¹⁶`** | **PASS** |
| **After-Tax IRR** | `7.05971275807706%` | `7.05971275807708%` | **`1.53 × 10⁻¹⁶`** | `null / no_solution` (exact match) | **PASS** |

### 4.3 Engineering Tolerance Criteria & Analytical Checkpoints

| Audit Category | Target Acceptance Tolerance | Worst Observed Deviation | Margin Above Criterion |
| :--- | ---: | ---: | :--- |
| **Full-Horizon Physical Balance** | `≤ 10⁻⁶ kW` (script threshold `< 10⁻⁵ kW`) | `3.03 × 10⁻⁹ kW` (`9.09 × 10⁻¹³ kW` in Case 1) | Exceeds criterion by **330×–1,100,000×** |
| **Annual Cash Flow &amp; Tax Recursion** | `≤ 10⁻⁴ CNY` | `1.86 × 10⁻⁹ CNY` (`≤ 9.31 × 10⁻⁸` credit balance) | Exceeds criterion by **~5 orders of magnitude** |
| **26-Year After-Tax NPV Relative Error** | `≤ 10⁻⁹` | `6.75 × 10⁻¹⁵` (`4.40 × 10⁻¹⁶` in Case 2A) | Exceeds criterion by **5–6 orders of magnitude** (IEEE 754 floor) |

- **Analytical Specification Checkpoints Verified**:
  1. **Case 1 Checkpoint (`q = 2,800 kW, z = 1`)**: CAPEX `3,350 × 2,800 + 350,000 = 9,730,000.00 CNY`; fixed O&M `48.05 × 2,800 + 101,050 = 235,590.00 CNY` (`19,460.00` insurance + `9,730.00` repair + `22,400.00` materials + `84,000.00` other + `100,000.00` labor); working capital `84,000.00 CNY` — 100% exact match.
  2. **Case 2B Checkpoint (`C = 5,000 kWh, P = 2,500 kW`)**: Initial CAPEX `6,800,000.00 CNY`; annual fixed O&M `150,000.00 CNY`; Year 10 & 20 replacements `4,080,000.00 CNY` each; working capital `75,000.00 CNY`; initial ex-VAT asset basis `6,238,532.11 CNY`; terminal salvage `311,926.61 CNY` — 100% exact match.

---

## 5. Case 2B / 2C Convergence Root Cause, Constructive Proof & Best Practices

### 5.1 Transparent Timeout Handling (`insufficient_evidence` Gate)

Within the **`900 s`** single-run solver time limit, both Case 2B (`P12 / T19`, peak RAM `9.34 GiB`) and Case 2C (`P13 / T20`, peak RAM `8.38 GiB`) completed cleanly with **0 OOM** and reported `math_status = "not_solved"` / `termination_reason = "time_limit"`:

- Business outcome is strictly sealed as **`insufficient_evidence`** with **`financial_absence = "outcome_not_normal"`**;
- `ies.evaluator.finance@1.2.0` is safely **`skipped`**, preventing un-converged relaxation iterates from polluting official KPI cards;
- By contrast, `1.7.0` timed out at `1,800 s` and still routed an idle zero-discharge stall (`-13,191,618.46 CNY` / `-1,839,216.21 CNY`) into financial reporting.

### 5.2 Exact Mathematical Root Cause of the 25-Year Storage Bottleneck

Why does Case 2A prove global optimality in **`6.0 s`** across the exact same `438,288` steps and grid mutex constraint, whereas Cases 2B and 2C do not converge within `900 s`?

1. **`~174,850` Sunny Half-Hours Trigger Grid Mutex Relaxation Conflicts**: In Case 2, the factory buys existing PV at `0.62 CNY/kWh` and exports surplus to the grid at `0.4026 CNY/kWh`. Whenever grid purchase price satisfies `p_grid[t] < 0.62 + 0.4026 = 1.0226 CNY/kWh` during a sunny step, the linear relaxation gains by setting `grid_import > 0` and `grid_export > 0` simultaneously (exporting PV for `0.4026` while buying grid electricity to avoid `0.62` PV billing). Across the `17,520`-step typical year, **`6,994` out of `7,686` sunny steps (`91.0%`)** satisfy this condition—accumulating **`~174,850` coupled binary mutex steps** over 25 years.
2. **Why Presolve Eliminates Them in Case 2A, Not in Case 2B/2C**:
   - In **Case 2A (no storage)**, whenever available PV is below simultaneous load, physical `grid_export` cannot be positive, so HiGHS Presolve statically fixes nearly all grid mutex binaries to `0` (`6.0 s` solve, `Gap = 0.0`);
   - In **Case 2B/2C (with storage)**, battery discharge `discharge[t]` can stack on top of existing PV to exceed load, preventing static elimination of those `~174,850` grid mutex binaries. Coupled with `438,288` battery charge/discharge binaries, `24` cross-year SOC links, and `300` monthly peak demand constraints, a single monolithic 25-year MILP cannot close all mutexes within `900 s`.

### 5.3 Independent Constructive Lower-Bound Proof (`Case 2B ≥ +817,801 CNY` / `IRR ≥ 7.87%`)

To determine conclusively whether `2 h` storage delivers positive after-tax incremental value under the `6.3%` discount rate and Year `10 / 20` `60%` replacements, we built a pure-Python **100% physically feasible single-cycle/day peak-shaving & valley-filling heuristic** (strictly enforcing SOC limits, `η_ch = 0.90 / η_dis = 0.98`, charge/discharge mutex, grid import/export mutex, and zero battery grid export) and evaluated it through the exact Case 2A 26-year tax engine:

1. **Idle Storage Cost Floor & Exact Explanation of `1.7.0` Numbers**: For `5,000 kWh / 2,500 kW` with zero charging/discharging over 25 years, total discounted CAPEX, O&M, two `60%` replacements, working capital, and salvage yield **`-11,352,402.25 CNY`**. Adding `1.7.0`'s `-1,839,216.21 CNY` existing-PV mis-dispatch (the `1.7.0` Case 2C `C = 0` artifact) reproduces `1.7.0` Case 2B's `-13,191,618.46 CNY` to 13 significant digits—proving the legacy negative value was purely an unconverged stall.
2. **Feasible `2 h` Storage Sweep (`C = 2P`, `1–6 MWh`)**: With monthly TOU peak-to-valley ratios of `2.90–5.31` (net single-cycle arbitrage margin `0.468–0.923 CNY/kWh`), even a conservative 1-cycle/day feasible dispatch guarantees strictly positive incremental NPV and IRR across the entire `1–6 MWh` sweep:

| Battery Sizing (`C / P`) | Annual Arbitrage Saving (CNY/yr) | Annual Demand Shave (CNY/yr) | Gross Annual Bill Saving (CNY/yr) | Annual Discharge (MWh/yr) | 25-Yr Incremental NPV Lower Bound (CNY) | Incremental IRR Lower Bound |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `1,000 kWh / 500 kW` | `210,070.61` | `39,847.60` | `249,918.21` | `359.48` | **`+651,168.33`** | **`12.11%`** |
| `2,000 kWh / 1,000 kW` | `410,710.19` | `44,570.70` | `455,280.89` | `710.23` | **`+781,463.76`** | **`9.91%`** |
| `3,000 kWh / 1,500 kW` | `604,006.68` | `48,459.77` | `652,466.46` | `1,047.06` | **`+816,165.41`** | **`8.86%`** |
| `4,000 kWh / 2,000 kW` | `795,602.30` | `57,564.50` | `853,166.80` | `1,374.04` | **`+891,956.22`** | **`8.41%`** |
| **`5,000 kWh / 2,500 kW` (Case 2B)** | **`983,476.23`** | **`57,564.50`** | **`1,041,040.73`** | **`1,689.46`** | **`+817,800.86`** | **`7.87%`** |
| `6,000 kWh / 3,000 kW` | `1,168,781.49` | `57,564.50` | `1,226,345.99` | `1,996.29` | **`+713,616.65`** | **`7.45%`** |

::: tip Constructive Proof Takeaways &amp; Best Practices for 25-Year Storage Sizing
- **Bankable Investment Proof**: Because every physically feasible dispatch forms a strict lower bound for a maximization MILP, **Case 2B (`5 MWh / 2.5 MW`) is mathematically proven to achieve incremental NPV ≥ `+817,800.86 CNY` and IRR ≥ `7.87%`**, and **Case 2C's true optimal `2 h` size is strictly positive** (already **`+891,956.22 CNY` / `8.41%`** at `4 MWh / 2 MW` under conservative 1-cycle dispatch, rising further with 2-cycle daily operation).
- **Recommended Two-Stage Engineering Workflow**:
  1. **Stage 1 — Fast Horizon / Hourly Screening**: Screen battery capacity on a `1–5` year project (or `1h` resolution `8,760–43,824` steps), where HiGHS converges rapidly with `Gap = 0.0%`;
  2. **Stage 2 — Fixed-Capacity or Narrow-Bound 25-Year Verification**: Carry the shortlisted battery capacity (or tightened bounds) into a 25-year verification project with an adequate solver time budget, or remove artificial arbitrage relaxation conflicts by modeling captive self-consumption directly;
  3. **Audit Discipline**: Always verify `math_status = "solved"` before citing NPV/IRR; never interpret an `insufficient_evidence` timeout gate as negative project economics.
:::

---

## Related Reading

- Hands-on 5-year PV + battery difference modeling in ~1 minute: [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
- Compare NPV maximization vs. total-cost minimization: [**Two Starter Case Tutorials**](/en/tutorials/basic-cases)
- Explore pIES contracts, plugin architecture, and container boundaries: [**Developer Handbook**](/en/developer/)
- Review authoritative UI labels &amp; v2.0.0 tracking items: [**Bilingual Glossary**](/en/reference/glossary) · [**v2.0.0 Release Checklist**](/en/reference/v2-checklist)
