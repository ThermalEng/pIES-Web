---
title: "Campus PV + Gas Heating & Heat Pump Optimization Cases & Downloads"
description: Complete walkthrough of both official starter packages (Campus PV & Gas Heating vs. Campus Heat Pump), comparing NPV maximization vs. cost minimization, device-bound economics, fixed vs. variable O&M, IRR semantics, and expected optimization results.
---

# Two Starter Case Tutorials

::: info Guide Scope &amp; Modeling Paradigms
Built around both official starter packages shipped with **`pIES v2.0.0`** (verified live on `v2.0.0`), this guide walks through pIES's two core planning paradigms side by side: **after-tax NPV maximization** and **total-cost minimization**, covering parameters, objective expressions, and expected financial results. All starter package devices now carry canonical `category` metadata (`boundary` / `generation` / `conversion` / `load`) for out-of-the-box binding with typed evaluators such as `ies.evaluator.carbon_reliability@1.3.0`. (*Note: wall-clock timings such as `5.16 s` / `5.11 s` and UI screenshots reflect the initial baseline capture; current `v2.0.0+` official defaults are `highs_milp@1.4.1`, `highs@1.16.2`, `finance@1.3.1`, and `carbon_reliability@1.3.0`.*)
:::

## Side-by-Side Comparison & Downloads

| Dimension | Case 1: Campus PV &amp; Gas Heating | Case 2: Campus Heat Pump |
| :--- | :--- | :--- |
| **Starter Package** | [**`campus-pv-gas.zip`**](/downloads/campus-pv-gas.zip) | [**`campus-heat-pump.zip`**](/downloads/campus-heat-pump.zip) |
| **4-Field Baseline &amp; Currency** | `1h` / `2025` / `1 yr` / `single` / `CNY` | `1h` / `2025` / `1 yr` / `single` / `CNY` |
| **Model Size** | 5 devices · 3 connections (constant inputs, no external CSV) | 4 devices · 3 connections (constant inputs, no external CSV) |
| **Energy Carriers** | <span class="pies-carrier pies-carrier--elec">Electricity</span> <span class="pies-carrier pies-carrier--heat">Heat</span> <span class="pies-carrier pies-carrier--gas">Gas</span> | <span class="pies-carrier pies-carrier--elec">Electricity</span> <span class="pies-carrier pies-carrier--heat">Heat</span> |
| **Planning Objective** | **Maximize** `system.after_tax_npv` | **Minimize** `grid1__electricity_import__energy_purchase + hp1__construction + hp1__maintenance` |
| **Decision Variable &amp; Bounds** | `pv_cap` (`pv1.rated_capacity_kwp`) ∈ `[50, 200] kWp` | `hp_cap` (`hp1.rated_heat_kw`) ∈ `[50, 1000] kW` |
| **O&amp;M Structure** | Annual fixed O&amp;M only (`30 CNY/kWp/a`) | Fixed O&amp;M (`28 CNY/kW/a`) + **Variable port-flow O&amp;M** (`0.008 CNY/kWh`) |
| **Expected Optimal Size** | `50.0 kWp` (`Gap = 0.0%` · `5.16 s`) | `50.0 kW` (`Gap = 0.0%` · `5.11 s`) |
| **Construction Total (CAPEX)** | `150,000.00 CNY` | `140,000.00 CNY` |
| **Year-1 Operating Net Cash Flow** | `+116,760.00 CNY` (net solar export revenue) | `-361,160.69 CNY` (grid electricity + O&amp;M) |
| **1-Year After-Tax NPV** | `-41,888.89 CNY` | `-474,408.04 CNY` |
| **IRR Status** | `out_of_domain` (Out of domain) | `no_solution` (No solution) |

<figure class="pies-figure">
  <img src="/images/diagrams/b08-cases-topology-en.svg" alt="Both official starter packages comparison diagram showing Case 1 Campus PV and Gas Heating on the left and Case 2 Campus Heat Pump on the right" />
  <figcaption>Figure 1: Side-by-side comparison of topology, Existing/New asset boundaries, device-bound economics, and expected MILP outcomes.</figcaption>
</figure>

---

## Case 1: Campus PV and Gas Heating (`campus-pv-gas.zip`)

### 1.1 Scenario & 4-Field Baseline

Case 1 models a **revenue-generating campus multi-energy system**: a newly planned solar PV array exports all generation to the grid at `0.60 CNY/kWh`, while an existing gas supply and gas boiler serve a constant `10 kW` campus heating demand (`87,600 kWh/a`). For zero-friction onboarding, no external CSV datasets are required; irradiance, temperature, and heat demand use `constant` values inside device `predefined_interfaces`.

- **4-Field Project Baseline**: `resolution = 1h` (`8,760` steps), `start_year = 2025`, `operation_years = 1`, `scenario_mode = single`, `currency = CNY`.

### 1.2 Devices, Connections & Device-Bound Economics

| Device | Asset Origin | Prototype | Key Physical Specs &amp; Constant Inputs | Device-Bound Economics |
| :--- | :--- | :--- | :--- | :--- |
| `grid1` (Grid Connection) | `existing` | `ies.device.grid_connection@rev3` | `max_import_power_kw = 800 kW`, `max_export_power_kw = 200 kW` | Export tariff (`electricity_export`, `sale`): `0.60 CNY/kWh` (`op_elec`) |
| `pv1` (Photovoltaic (PV)) | `new` | `ies.device.pv@rev3` | Default `rated_capacity_kwp = 100 kWp` (optimized); `reference_irradiance = 1000 W/m²`, `stc_reference_temperature = 298.15 K`, `temp_coeff = -0.004`; constant `solar_irradiance = 500 W/m²`, `ambient_temperature = 25 °C` | Construction (`pv_array`): `3,000 CNY/kWp` (`cap_equip`); annual fixed O&amp;M (`annual_om`): `30 CNY/kWp/a` (`op_maint`) |
| `boiler1` (Gas Boiler) | `existing` | `ies.device.gas_boiler@rev3` | `rated_heat_kw = 50 kW`, `thermal_efficiency = 0.90`, `lhv_kwh_per_m3 = 9.97 kWh/m³` | Heat purchase cost (`heat_out`, `purchase`): `0.15 CNY/kWh` (`op_heat`) |
| `gassupply` (Campus Gas Supply) | `existing` | `acme.device.campus_gas_supply@rev1` | `gas_out` range `[0, 100] m³/h` | None |
| `heatload` (Heat Load) | `existing` | `ies.device.heat_load@rev3` | `peak_heat_kw = 10 kW`; constant `heat_demand = 10 kW` (`87,600 kWh/a`) | None |

**Topology connections (3)**:
1. `c-pv-grid`: `pv1.electric_out` → `grid1.electricity_export` (<span class="pies-carrier pies-carrier--elec">Electricity</span>)
2. `c-gas-boiler`: `gassupply.gas_out` → `boiler1.gas_in` (<span class="pies-carrier pies-carrier--gas">Gas</span>)
3. `c-boiler-heat`: `boiler1.heat_out` → `heatload.heat_in` (<span class="pies-carrier pies-carrier--heat">Heat</span>)

### 1.3 Finance, Planning & Calculation Configs

- **Finance**: References Regional Tax Profile `campus-pv-gas` (`base_year = 2025`, `currency = CNY`, `price_basis = tax_inclusive`, `region = CN-North`, `income_tax.enabled = false`). Defines `cap_equip` (15-year straight-line depreciation, residual ratio `0`, `salvage_recovery = false`) plus `op_elec`, `op_heat`, and `op_maint` (all `0` VAT rate), with empty `finance_overrides`.
- **Planning Config**: `maximize system.after_tax_npv`; decision variable `pv_cap` → `pv1.rated_capacity_kwp` ∈ `[50, 200] kWp`; no extra constraints.
- **Calc Config (current `v2.0.0+` official suite)**: `mode = planning`, `generator = ies.generator.highs_milp@1.4.1`, `solver = ies.solver.highs@1.16.2`, `evaluators = [ies.evaluator.finance@1.3.1]`, `precision = medium`, `time_limit_seconds = 600`, `outputs = ["solution"]`.

### 1.4 Walkthrough & Annotated Views

1. **Import & inspect the model**: Import [**`campus-pv-gas.zip`**](/downloads/campus-pv-gas.zip) in **Project Workspace** and open **System Modeling**:
   - **①** Verify all 5 devices and the 3 electricity, gas, and heat connections on the canvas;
   - **②** Select `pv1` and inspect **Physical &amp; Data / Economics / Advanced: Ports &amp; Equations** (`500 W/m²` irradiance, `3,000 CNY/kWp` CAPEX);
   - **③** Click **Validation** in the sidebar and run **Run validation** to confirm **Passed · 0 diagnostics**.

<figure class="pies-figure">
  <img src="/images/en-v2/b05-02-canvas-overview.png" alt="Case 1 System Modeling canvas showing callout 1 on 5-device topology, callout 2 on pv1 tabs, and callout 3 on Validation link" />
  <figcaption>Figure 2: Case 1 System Modeling view (① 5-device topology, ② <code>pv1</code> inspector tabs, ③ Validation entry).</figcaption>
</figure>

2. **Submit the 1-year optimization & review Overview**: In **Tasks**, submit `optimization` with `construction_period = 0`, `operation_years = 1`, `evaluation_years = 1`, `discount_rate = 0.08`, `construction_payments = [{"t": 0, "ratio": 1}]`, and `comparison = absolute`. After `5.16 s`, open **Results → Overview**:
   - **①** Switch across **Overview / Financials &amp; Cash Flows / Process &amp; Tax / Engineering &amp; Curves**;
   - **②** Confirm Construction total `150,000.00 CNY`, `NPV = -41,888.89 CNY`, and `IRR = Out of domain` (`out_of_domain`);
   - **③** Verify **Sealed solver status** reads **Optimality proven** (`Gap: 0.0%`), and scroll down to see `pv_cap = 50.0 kWp`.

<figure class="pies-figure">
  <img src="/images/en-v2/b05-05-results-overview.png" alt="Case 1 Results Overview showing callout 1 on tabs, callout 2 on KPI cards, and callout 3 on solver status strip" />
  <figcaption>Figure 3: Case 1 Results → Overview (① tabs, ② financial KPI cards, ③ Optimality proven strip).</figcaption>
</figure>

3. **Inspect 8,760-hour step curves**: Open **Engineering &amp; Curves**:
   - **①** Use **Previous window / Next window / Starting compute step / View window** to step through all `8,760` un-downsampled hourly values;
   - **②** Observe overlapping constant series: `pv1.electric_out` and `grid1.electricity_export` at `25.0 kW`, `boiler1.heat_out` and `heatload.heat_in` at `10.0 kW`, and `boiler1.gas_in` / `gassupply.gas_out` at `1.114 m³/h` (the banner highlights identical overlapping pairs, and legend items toggle individual series).

<figure class="pies-figure">
  <img src="/images/en-v2/b08-pv-curves.png" alt="Case 1 Engineering and Curves tab showing callout 1 on window navigation controls and callout 2 on multi-energy step curves" />
  <figcaption>Figure 4: Case 1 Engineering &amp; Curves (① step-window controls, ② constant 8,760-step dispatch series).</figcaption>
</figure>

### 1.5 Case 1 Expected Results

| Metric | Expected Value | Engineering &amp; Financial Basis |
| :--- | ---: | :--- |
| Wall-clock time / Status / Gap | `5.16 s` · `optimal` · `0.0%` | Initial baseline runtime `~5.16 s` (current default suite: `highs_milp@1.4.1` + `highs@1.16.2`) |
| Optimal PV Capacity (`pv_cap`) | `50.0 kWp` | Converges to lower bound of `[50, 200] kWp` on a 1-yr horizon |
| Construction Total (CAPEX) | `150,000.00 CNY` | `50.0 kWp × 3,000 CNY/kWp` (paid at `t = 0`) |
| Annual PV Export Energy | `219,000.00 kWh` | `50.0 kWp × (500 / 1000) × 8,760 h` (`25.0 kW` constant) |
| Annual Heat / Gas Consumption | `87,600.00 kWh` / `9,762.62 m³` | `10.0 kW × 8,760 h`; gas `87,600 / (0.90 × 9.97) = 9,762.6212 m³` |
| Year-1 Energy Net Cash Flow | `+118,260.00 CNY` | PV sale `+131,400.00` (`× 0.60`) − boiler heat `13,140.00` (`× 0.15`) |
| Year-1 Fixed O&amp;M | `1,500.00 CNY` | `50.0 kWp × 30 CNY/kWp/a` |
| Year-1 Operating Net Cash Flow | `+116,760.00 CNY` | `Year 0 = -150,000.00 CNY`, `Year 1 = +116,760.00 CNY` |
| 1-Year After-Tax NPV (`8%`) | `-41,888.89 CNY` | `-150,000.00 + 116,760.00 / 1.08 = -41,888.8889 CNY` |
| IRR &amp; Payback | `out_of_domain` / `not_recovered` | Single-year inflows leave only a negative IRR root (`-22.16%`) |
| Bilingual Excel Export | `21` sheets (`report-<project_id>-<task_id>.xlsx`) | Complete ZH &amp; EN engineering and financial workbooks (~`271 KB`) |

> **Excel Workbook Note**: Because `outputs` is set to `["solution"]` (without separate summary metrics enabled), the **主要指标** (Key Metrics) sheet contains no summary metric rows; all core figures live in **求解状态**, **设备配置**, **财务摘要**, **建设决策**, **经济明细**, **步序列目录**, and **步序列值**.

::: tip Extending Case 1 to a Multi-Year Profitable Study
Over 1 year, each kWp generates `2,628 − 30 = 2,598 CNY/kWp` net cash (`2,405.56 CNY/kWp` discounted at `8%`), which is below the `3,000 CNY/kWp` upfront CAPEX—so maximizing 1-year NPV picks the `50.0 kWp` lower bound. To convert this into a profitable **10–25 year** feasibility study:
1. Because the **4-Field Project Baseline** (`operation_years`) is immutable after project creation, create a new project in **Project Workspace** with `operation_years = 15` (or `20`/`25`) and `resolution = 1h`;
2. Wire the same 5 devices with identical costs and tariffs (optionally uploading real 8,760-hour irradiance and load CSVs in **Data**);
3. For any horizon `≥ 2` years (`4,634.77 CNY/kWp` discounted return `> 3,000` CAPEX), the solver automatically scales PV up to the profitable optimum with positive NPV and a unique positive IRR.
:::

---

## Case 2: Campus Heat Pump (`campus-heat-pump.zip`)

### 2.1 Scenario & 4-Field Baseline

Case 2 models a **cost-minimization electro-thermal campus**: all electricity (`50 kW` constant base electric load plus heat pump power) is purchased from the grid at `0.70 CNY/kWh`, while a newly installed heat pump (`COP = 3.5`) meets a constant `30 kW` heat load (`262,800 kWh/a`). This case highlights **custom total-cost objective expressions** and **combined fixed + variable port-flow O&amp;M**.

- **4-Field Project Baseline**: `resolution = 1h` (`8,760` steps), `start_year = 2025`, `operation_years = 1`, `scenario_mode = single`, `currency = CNY` (constant inputs, no external CSV datasets).

### 2.2 Devices, Connections & Device-Bound Economics

| Device | Asset Origin | Prototype | Key Physical Specs &amp; Constant Inputs | Device-Bound Economics |
| :--- | :--- | :--- | :--- | :--- |
| `grid1` (Grid Connection) | `existing` | `ies.device.grid_connection@rev3` | `max_import_power_kw = 800 kW`, `max_export_power_kw = 200 kW` | Import tariff (`electricity_import`, `purchase`): `0.70 CNY/kWh` (`op_elec`) |
| `load1` (Electric Load) | `existing` | `ies.device.electric_load@rev3` | `peak_power_kw = 200 kW`; constant `electricity_demand = 50 kW` (`438,000 kWh/a`) | None |
| `hp1` (Heat Pump) | `new` | `ies.device.heat_pump@rev3` | `cop = 3.5`; default `rated_heat_kw = 600 kW` (optimized) | Construction (`heat_pump_unit`): `2,800 CNY/kW` (`cap_equip`); fixed O&amp;M (`annual_om`, `annual_constant`): `28 CNY/kW/a`; **variable O&amp;M** (`running_om`, `interface_flow` on `electricity_in`): `0.008 CNY/kWh` (`op_maint`) |
| `heatload` (Heat Load) | `existing` | `ies.device.heat_load@rev3` | `peak_heat_kw = 0 kW` (placeholder); constant `heat_demand = 30 kW` (`262,800 kWh/a`) | None |

**Topology connections (3)**:
1. `c-grid-load1`: `grid1.electricity_import` → `load1.electricity_in` (<span class="pies-carrier pies-carrier--elec">Electricity</span>)
2. `c-grid-hp1`: `grid1.electricity_import` → `hp1.electricity_in` (<span class="pies-carrier pies-carrier--elec">Electricity</span>)
3. `c-hp-heat`: `hp1.heat_out` → `heatload.heat_in` (<span class="pies-carrier pies-carrier--heat">Heat</span>)

### 2.3 Finance, Planning & Calculation Configs

- **Finance**: References Regional Tax Profile `campus-heat-pump` (`base_year = 2025`, `currency = CNY`, `price_basis = tax_inclusive`, `region = CN-North`, `income_tax.enabled = false`). Defines `cap_equip` (15-year straight-line depreciation, residual ratio `0`) plus `op_elec` and `op_maint` (all `0` VAT rate), with empty `finance_overrides`.
- **Planning Config**: **Minimize** (`minimize`) the total cost expression `grid1__electricity_import__energy_purchase + hp1__construction + hp1__maintenance`; decision variable `hp_cap` → `hp1.rated_heat_kw` ∈ `[50, 1000] kW`; no extra constraints.
- **Calc Config (current `v2.0.0+` official suite)**: `mode = planning`, `generator = ies.generator.highs_milp@1.4.1`, `solver = ies.solver.highs@1.16.2`, `evaluators = [ies.evaluator.finance@1.3.1]`, `precision = medium`, `time_limit_seconds = 600`, `outputs = ["solution"]`.

### 2.4 Walkthrough & Annotated Views

1. **Import & inspect dual O&amp;M on `hp1`**: Import [**`campus-heat-pump.zip`**](/downloads/campus-heat-pump.zip) and open **System Modeling**:
   - **①** Review the 4-device electro-thermal topology (`grid1` feeding both `load1` and `hp1`, which supplies `heatload`);
   - **②** Select `hp1` and open its **Economics** tab to verify `2,800 CNY/kW` CAPEX, `28 CNY/kW/a` fixed O&amp;M, and `0.008 CNY/kWh` variable O&amp;M metered on `electricity_in`.

<figure class="pies-figure">
  <img src="/images/en-v2/b08-hp-canvas.png" alt="Case 2 System Modeling canvas showing callout 1 on 4-device electro-thermal topology and callout 2 on hp1 Economics inspector tab" />
  <figcaption>Figure 5: Case 2 System Modeling (① electro-thermal topology, ② <code>hp1</code> CAPEX plus fixed &amp; variable O&amp;M).</figcaption>
</figure>

2. **Verify cost-minimization planning setup**: Open **Setup → Planning Config**:
   - **①** Confirm objective sense is **Minimize** with expression `grid1__electricity_import__energy_purchase + hp1__construction + hp1__maintenance`;
   - **②** Confirm variable `hp_cap` binds to `hp1.rated_heat_kw` with bounds `[50, 1000] kW`.

<figure class="pies-figure">
  <img src="/images/en-v2/b08-hp-planning.png" alt="Case 2 Planning Config page showing callout 1 on minimize objective expression and callout 2 on hp_cap bounds" />
  <figcaption>Figure 6: Case 2 Planning Config (① cost-minimization objective expression, ② <code>hp_cap</code> bounds <code>[50, 1000] kW</code>).</figcaption>
</figure>

3. **Validate & solve**: Run **Validation** (`Passed · 0 diagnostics`), then submit `optimization` in **Tasks** (`construction_period = 0`, `operation_years = 1`, `evaluation_years = 1`, `discount_rate = 0.08`, `[{"t": 0, "ratio": 1}]`, `absolute`), converging in `5.11 s`.

4. **Review sealed total cost & `no_solution` IRR**: Open **Results → Overview**:
   - **①** **Sealed solver status** certifies **Optimality proven** (`Gap: 0.0%`) with feasible objective **`501,160.69 CNY`** (matching undiscounted total cost `140,000.00 + 359,160.00 + 1,400.00 + 600.69`);
   - **②** The financial KPI strip reports 1-year `NPV = -474,408.04 CNY` and `IRR = No solution` (`no_solution`), noting explicitly that an absent IRR root on pure-cost cash flows does not indicate a solver failure.

<figure class="pies-figure">
  <img src="/images/en-v2/b08-hp-results.png" alt="Case 2 Results Overview showing callout 1 on Optimality proven 501,160.69 CNY solver strip and callout 2 on NPV and No solution IRR KPIs" />
  <figcaption>Figure 7: Case 2 Results → Overview (① solver status &amp; objective cost, ② NPV &amp; <code>no_solution</code> IRR status).</figcaption>
</figure>

5. **Verify hourly electro-thermal balance**: Switch to **Engineering &amp; Curves**:
   - **①** Confirm energy conservation across all 8,760 steps: `load1.electricity_in = 50.0 kW`, `hp1.heat_out` overlapping `heatload.heat_in` at `30.0 kW`, heat pump power input `30.0 / 3.5 = 8.5714 kW` (`hp1.electricity_in`), and total grid import `50.0 + 8.5714 = 58.5714 kW` (`grid1.electricity_import`).

<figure class="pies-figure">
  <img src="/images/en-v2/b08-hp-curves.png" alt="Case 2 Engineering and Curves tab showing callout 1 on hourly dispatch plot for grid import 58.57 kW, electric load 50 kW, heat load 30 kW, and heat pump power 8.57 kW" />
  <figcaption>Figure 8: Case 2 Engineering &amp; Curves (① steady electro-thermal dispatch &amp; overlap detection).</figcaption>
</figure>

### 2.5 Case 2 Expected Results

| Metric | Expected Value | Engineering &amp; Financial Basis |
| :--- | ---: | :--- |
| Wall-clock time / Status / Gap | `5.11 s` · `optimal` · `0.0%` | Initial baseline runtime `~5.11 s` (current default suite: `highs_milp@1.4.1` + `highs@1.16.2`) |
| Objective Value (Total Cost) | `501,160.69 CNY` | Exact `501,160.6857 CNY` (`CAPEX + electricity + fixed & variable O&M`) |
| Optimal Heat Pump (`hp_cap`) | `50.0 kW` | Lower bound of `[50, 1000] kW`, fully serving `30 kW` heat load |
| Construction Total (CAPEX) | `140,000.00 CNY` | `50.0 kW × 2,800 CNY/kW` |
| Annual Base Load / HP Electricity | `438,000.00` / `75,085.71 kWh` | `load1` `50 kW × 8,760`; `hp1` `8.571429 kW × 8,760 = 75,085.7143 kWh` |
| Annual Grid Import / Heat Output | `513,085.71 kWh` / `262,800.00 kWh` | Grid `438,000 + 75,085.7143`; heat `30 kW × 8,760 h` |
| Year-1 Electricity Purchase | `359,160.00 CNY` | `513,085.7143 kWh × 0.70 CNY/kWh` |
| Year-1 Fixed O&amp;M | `1,400.00 CNY` | `50.0 kW × 28 CNY/kW/a` |
| Year-1 Variable O&amp;M | `600.69 CNY` | Exact `600.6857 CNY` (`75,085.7143 kWh × 0.008 CNY/kWh`) |
| Year-1 Operating Net Cash Flow | `-361,160.69 CNY` | `Year 0 = -140,000.00 CNY`, `Year 1 = -361,160.6857 CNY` |
| 1-Year After-Tax NPV (`8%`) | `-474,408.04 CNY` | `-140,000.00 - 361,160.6857 / 1.08 = -474,408.0423 CNY` |
| IRR &amp; Payback | `no_solution` / `not_recovered` | Strictly negative cash flow sequence has zero real IRR roots |
| Bilingual Excel Export | `21` sheets (`report-<project_id>-<task_id>.xlsx`) | Complete ZH &amp; EN engineering and financial workbooks (~`252 KB`) |

---

## Cross-Case Engineering Takeaways

1. **Choose Objective Sense to Match Project Cash Profile**
   - Use **`maximize system.after_tax_npv`** whenever a system earns energy export revenue or is evaluated via before/after **`difference`** comparison so discounting, tax rules, and depreciation drive sizing directly.
   - Use **`minimize`** with explicit purchase, construction, and maintenance terms (as in Case 2) for cost-center utility stations with zero external sales.
2. **Distinguish `out_of_domain` vs. `no_solution` IRR**
   - **`out_of_domain`** (Case 1): Positive operating inflows (`+116,760.00 CNY`) partially offset upfront CAPEX (`150,000.00 CNY`), leaving a negative mathematical root (`-22.16%`) outside pIES's non-negative (`≥ 0`) IRR domain.
   - **`no_solution`** (Case 2): Every cash flow is negative (`-140,000.00`, `-361,160.69`), so cash flows never change sign and no real IRR exists. **Neither status indicates a solver error.**
3. **Layer Fixed and Flow-Driven O&amp;M Cleanly**
   - Inside a new device's **Economics** tab (`maintenance[]`), combine capacity-proportional `annual_constant` charges (`28 CNY/kW/a`) with metered `interface_flow` charges (`0.008 CNY/kWh` on `electricity_in`) whenever wear-and-tear scales with actual dispatch hours.

::: tip Extension Tip: Add Carbon &amp; Reliability Evaluation (`pIES v2.0.0` Verified Reference)
Because every starter-package device ships with canonical `category` metadata, you can attach `ies.evaluator.carbon_reliability@1.3.0` directly in **Calc Config** (using default grid factor `0.5703 kgCO2/kWh` and natural gas factor `2.162 kgCO2/m³`) to emit bilingual reports alongside finance. Initial `pIES v2.0.0` baseline verification (`Gap = 0.0%` on both cases):
- **Case 1 (`campus-pv-gas.zip`)**: objective `-41,888.89 CNY`, total emissions **`21.11 tCO2`** (exact `21.106787 tCO2` from `9,762.62 m³` gas combustion; `0 kWh` grid import), renewable electricity share **`100.0%`** (`219,000.0 kWh`; supply reliability marked unavailable because no electric demand device is bound);
- **Case 2 (`campus-heat-pump.zip`)**: objective `501,160.69 CNY`, total emissions **`292.61 tCO2`** (exact `292.612783 tCO2` from `513,085.71 kWh` grid import), supply reliability **`100.0%`** (`438,000.0 kWh` electric demand; `0.0%` renewable share).

See [Chapter 4: Calculation Configuration](/en/user-guide/calculation-configuration).
:::

---

## Related Reading

- 5-minute guided walkthrough: [**Quick Start: Your First Calculation**](/en/getting-started/quick-start)
- Build a 5-year PV + battery project end to end: [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
- Concept definitions and verbatim UI pairs: [**Bilingual Glossary**](/en/reference/glossary)
- Full 11-device catalog &amp; 10-year campus showcase: [**Product Introduction**](/en/overview/product-introduction)
