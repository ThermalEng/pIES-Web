---
title: "Commercial PV & Battery Sizing Tutorial: Peak Shaving & After-Tax ROI"
description: End-to-end hands-on tutorial from an empty workspace—combining Data Generator DAGs, canonical CSV upload, 4-device bus modeling, device-bound economics, a 2-hour battery ratio constraint, and baseline vs. difference optimization in ~1 minute.
---

# Build a Project from Scratch

::: info Tutorial Goal &amp; Expected Outcome
- **Engineering Scenario**: **Office Campus PV + Storage Tutorial** (`start_year = 2026`, `5` operation years = `43,824` hourly steps, `1h` resolution, `CNY`).
- **Why 5 Years**: Captures real multi-year dispatch, a 2-hour battery C-rate constraint, 25% corporate income tax, 10-year straight-line depreciation, and terminal salvage recovery while solving end-to-end in **~1 minute** on a standard host (`21.39 s` baseline + `59.09 s` optimization).
- **Required Download**: Download the canonical solar irradiance CSV [**`office-solar-irradiance-1h.data.csv`**](/downloads/office-solar-irradiance-1h.data.csv) (`8,760` hourly POA steps, `1,309.55 kWh/m²` annual irradiation). Load and TOU tariff series are generated directly inside pIES.
:::

## Expected Results

Follow the steps below to obtain the following global optimum and financial metrics:

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Optimal Capacity Mix</div>
    <div class="pies-kpi-value">600 kWp + 400 kWh</div>
    <div class="pies-kpi-sub">600 kWp PV + 400 kWh / 200 kW Battery (2h ratio)</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">After-Tax Incremental NPV</div>
    <div class="pies-kpi-value pies-kpi-value--pos">+1,504,269.97 CNY</div>
    <div class="pies-kpi-sub">Difference vs. grid-only baseline · Gap = 0.0%</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Project IRR</div>
    <div class="pies-kpi-value pies-kpi-value--pos">26.21%</div>
    <div class="pies-kpi-sub">UI card rounds to 26.2% · Unique positive root</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">Dynamic Payback Period</div>
    <div class="pies-kpi-value">4.76 yr</div>
    <div class="pies-kpi-sub">Static payback 4.14 yr · 107.85 kW peak shave</div>
  </div>
</div>

### End-to-End Architecture Overview

Before building, review how the 4-field baseline, Data Generator DAG, device-bound economics, and difference-mode solve connect:

<figure class="pies-figure">
  <img src="/images/diagrams/b06-scratch-dag-en.svg" alt="From-scratch project architecture diagram showing locked 4-field baseline, Data Generator DAG and CSV upload, 4-device electric bus modeling, and difference-mode solve" />
  <figcaption>Figure 1: End-to-end project pipeline—immutable baseline, Data Generator DAG, device-bound economics, and sealed difference evaluation.</figcaption>
</figure>

---

## Step 1: Create the Project & Lock the Baseline

Sign in to pIES, open **Project Workspace**, and click **New project**:

1. **①** Enter **Name \*** (e.g., `Office Campus PV+Storage Tutorial`) and set **Currency** to `CNY (RMB)`.
2. **②** Lock the immutable project baseline fields: set **Start year \*** to `2026`, **Operating years \*** to `5`, and keep **Resolution** at `1h` (single-scenario mode `single` is assigned automatically as the default baseline without an extra field; across 5 years including leap year `2028`, the horizon spans `43,824` hourly steps). Click **Confirm** to enter the workbench.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-01-create-project.png" alt="New project dialog showing callout 1 on Name and Currency fields and callout 2 on immutable baseline fields Start year 2026, Operating years 5, and Resolution 1h" />
  <figcaption>Figure 2: Lock immutable baseline settings at creation (① Name &amp; Currency, ② 2026 / 5 yr / 1h).</figcaption>
</figure>

---

## Step 2: Prepare Datasets via Data Generators & CSV Upload

Navigate to **Inputs → Data** to combine built-in data generators with a canonical step CSV:

1. **①** Click **Insert Data Generator** twice to configure the load and TOU price recipes, then click **Upload data** to upload [**`office-solar-irradiance-1h.data.csv`**](/downloads/office-solar-irradiance-1h.data.csv):
   - **Office Electric Load (`office_electric_load`)**: Choose `ies.data_generator.sample_load@1.0.0` with `peak_kw = 360`, `base_ratio = 0.25`, `seasonal_amp = 0.15`, `weekday_factor = 1.15`, `annual_growth_rate = 0.0`, and output mode `data_repeat` / `year` (8,760-hour canonical `ies.device-data`: `2,225,511.92 kWh/yr`, peak `475.17 kW`, trough `65.12 kW`).
   - **Grid TOU Tariff (`grid_tou_tariff`)**: Choose `ies.data_generator.tou_tariff@1.0.0` with `unit = CNY/kWh`, `peak_price = 1.10`, `flat_price = 0.72`, `valley_price = 0.35`, `annual_escalation = 0.0`, and output mode `data_repeat` / `day` (24-row daily repeating `ies.price-series`).
   - **Rooftop Solar Irradiance (`office_solar_irradiance`)**: Upload `office-solar-irradiance-1h.data.csv` (8,760-row `ies.device-data` / `data_repeat` / `1h` in `W/m2`, peak `876.7 W/m²`, total `1,309.55 kWh/m²`).
2. **②** Click **Regenerate All** to execute the DAG in topological order inside isolated containers and publish immutable dataset versions.
3. **③** Verify in the dataset list that `office_electric_load` and `grid_tou_tariff` report **Up to date** (`office_solar_irradiance` shows **Source**) and all three display **Good quality**.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-02-data-generators.png" alt="Data Management page showing callout 1 on Insert Data Generator, callout 2 on Regenerate All, and callout 3 on Up to date and Good quality dataset statuses" />
  <figcaption>Figure 3: Materialize Data Generator recipes and canonical CSV uploads in Data (① Insert Data Generator, ② Regenerate All, ③ Up to date &amp; Good quality).</figcaption>
</figure>

---

## Step 3: Build the 4-Device Topology & Device-Bound Economics

Switch to **Inputs → System Modeling** and drag these 4 generic prototypes from **Device Palette** onto the canvas (each drop performs an independent **Copy-on-Drop**). After dropping each node, rename its **Device name** at the top of the right-hand inspector to `grid`, `pv`, `battery`, and `eload` (if cloning imports a bundled seed dataset automatically, switch the binding under **Physical &amp; Data** to the 3 datasets prepared above):

| Canvas Instance | Prototype &amp; Asset Origin | Physical &amp; Data Bindings | Economics Tab Entries |
| :--- | :--- | :--- | :--- |
| `grid` (Grid Connection) | `ies.device.grid_connection@3`<br />**Existing** (`existing`) | `max_import_power_kw = 800 kW`, `max_export_power_kw = 300 kW` | **Import (`electricity_import`, `purchase`)**: set **Pricing kind** to `Time series (time_series)` (`data_repeat`) bound to `grid_tou_tariff`, and check **Monthly max capacity charge** at **`38 CNY/kW`** (`power_trade`); **Export (`electricity_export`, `sale`)**: constant `0.32 CNY/kWh` (`power_trade`) |
| `pv` (Photovoltaic) | `ies.device.pv@3`<br />**New** (`new`) | Capacity optimized by planning; `solar_irradiance` bound to `office_solar_irradiance`; `ambient_temperature` constant `25 °C` | **Construction (`equipment`)**: linear `3,500 CNY/kWp` (`equip_10y`); **Annual fixed O&amp;M (`routine_om`)**: `50 CNY/kWp/a` (`om_service`) |
| `battery` (Battery Storage) | `ies.device.battery@3`<br />**New** (`new`) | Capacity &amp; power optimized by planning; `charge_efficiency = 0.95`, `discharge_efficiency = 0.95`, `initial_soc = 0.5`, `min_soc = 0.1`, `max_soc = 0.9` | **Construction (`equipment`)**: linear on `capacity_kwh` at `1,200 CNY/kWh` (`equip_10y`); **Annual fixed O&amp;M (`routine_om`)**: `25 CNY/kWh/a` (`om_service`) |
| `eload` (Electric Load) | `ies.device.electric_load@3`<br />**Existing** (`existing`) | `peak_power_kw = 475.17 kW`; `electricity_demand` bound to `office_electric_load` | None |

> **Why set the export price to `0.32 CNY/kWh` (strictly below the `0.35 CNY/kWh` valley import tariff)?**
> If the export tariff exceeds the lowest import tariff, LP relaxations with storage can attempt artificial buy-low-sell-immediately arbitrage cycles. Setting export at `0.32 < 0.35 CNY/kWh` reflects realistic behind-the-meter economics and keeps MILP convergence crisp.

Wire **4 electricity connections** onto a common AC bus before adding port tariffs (`grid` only exposes connected ports in **Economics**): `grid.electricity_import → eload.electricity_in`, `pv.electric_out → eload.electricity_in`, `pv.electric_out → grid.electricity_export`, and `battery.electricity ↔ eload.electricity_in`:

1. **①** Confirm all 4 devices and 4 blue electricity connections on the canvas and bind the 3 datasets in **Physical &amp; Data**.
2. **②** Before selecting tax categories in **Economics**, complete Step 4.1 (**Setup → Finance**) to reference `cn_sichuan_park_2026` so `power_trade`, `equip_10y`, and `om_service` populate the dropdown. Then switch to the **Economics** tab for each device (shown for `battery` below), enter tariffs, demand charges, CAPEX, O&amp;M, and tax category IDs, and click **Save economics** on each device.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-03-modeling-economics.png" alt="System Modeling canvas showing callout 1 on 4-device electric topology and callout 2 on Economics inspector tab for battery CAPEX and O&M" />
  <figcaption>Figure 4: Assemble topology and configure device-bound economics (① 4-device bus wiring, ② Economics tab).</figcaption>
</figure>

---

## Step 4: Bind Regional Tax Rules, Planning Objective & 2h Ratio Constraint

### 4.1 Bind Regional Tax Profile (`Finance`)

Open **Setup → Finance**, select **`cn_sichuan_park_2026`** under **Regional tax profiles**, and click **Reference / switch**:
- **Region &amp; Basis**: `CN-Sichuan`, `CNY`, `base_year = 2026`, `tax_inclusive` pricing;
- **Corporate Income Tax**: `25%` enabled (`income_tax.enabled = true`) with 5-year loss carryforward;
- **Depreciation &amp; Salvage Recovery**: `equip_10y` applies **10-year straight-line depreciation, 5% residual ratio, and `salvage_recovery = true`**—so undepreciated book value at the end of year 5 is automatically credited at horizon end.

### 4.2 Configure Planning Objective & Variables

Open **Setup → Planning Config**:

1. **①** Set **Objective direction** to **Maximize** (`maximize`) and **Restricted declarative expression** to **`system.after_tax_npv`**.
2. **②** Under **Device decision variables and bounds**, add 3 planning variables:
   - `pv_cap` → `pv`, `rated_capacity_kwp`, `[0, 600]`, unit `kWp`
   - `bat_energy` → `battery`, `capacity_kwh`, `[0, 400]`, unit `kWh`
   - `bat_power` → `battery`, `rated_power_kw`, `[0, 200]`, unit `kW`

<figure class="pies-figure">
  <img src="/images/en-v2/b06-04-finance-planning.png" alt="Planning Config page showing callout 1 on maximize system.after_tax_npv expression and callout 2 on pv_cap, bat_energy, and bat_power variables" />
  <figcaption>Figure 5: Configure NPV objective and 3 capacity variables in Planning Config (① objective expression, ② decision variables).</figcaption>
</figure>

### 4.3 Add 2-Hour Storage Ratio Constraint & Verify Setup

Scroll down to **Named constraints**:

1. **①** Click **Add constraint** to create **`battery_2h_ratio`**: type `ratio`, expression **`bat_energy == 2 h * bat_power`**, status **Enabled**—coupling storage energy and power at a standard 2-hour (`0.5C`) duration. Click **Save planning config**.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-04b-planning-constraint.png" alt="Named constraints card showing callout 1 on battery_2h_ratio constraint (bat_energy == 2 h * bat_power)" />
  <figcaption>Figure 6: Enforce a 2-hour storage duration ratio under Named constraints (① <code>battery_2h_ratio</code>).</figcaption>
</figure>

Open **Setup → Calc Config** (a newly created project starts with an unsaved blank configuration): select and enter `Mode = planning`, `Generator ref = ies.generator.highs_milp@1.3.1`, `Solver = ies.solver.highs@1.16.1`, `Evaluators = [ies.evaluator.finance@1.2.0]`, `Precision = medium`, `Time limit (s) = 300`, and `Outputs = ["solution"]`, then click **Save calculation config**. Finally, open **Execution → Validation → Run validation** and confirm **Passed · 0 diagnostics**.

::: tip Extension Tip: Add Carbon & Reliability Reports in the Same Solve
Beyond the built-in full-tax financial evaluator, you can install carbon and reliability or third-party evaluators from **Extensions**, bind canvas ports and reference factor presets (or dynamic hourly carbon-factor datasets) via dropdowns in **Calc Config**, and output bilingual Chinese/English carbon and reliability tabs alongside financial results in a single solve—see [Chapter 4: Calculation Configuration](/en/user-guide/calculation-configuration).
:::

---

## Step 5: Two-Stage Solve — Grid Baseline vs. PV + Storage Difference

Because `eload` imposes mandatory power demand, any standalone project has strictly negative cash flows (`no_solution` IRR). Standard engineering evaluation runs in **two stages** using shared confirmation settings (`construction_period = 1`, `operation_years = 5`, `evaluation_years = 6`, `discount_rate = 0.08`, `construction_payments = [{"t": 1, "ratio": 1}]`):

1. **Run 1 — Grid-Only Baseline (`absolute`)**:
   - Temporarily pin `pv_cap`, `bat_energy`, and `bat_power` bounds to `[0, 0]` (or run `calc` at `0` capacity) and submit in **Tasks** with **Absolute (`absolute`)**.
   - Completes in **`21.39 s`** (`Gap = 0.0%`): `2,225,511.92 kWh/yr` grid purchase, `475.17 kW` peak demand, `~1.939M CNY/yr` energy + demand bill, and 5-year present cost `NPV = -7,171,634.41 CNY`.
2. **Run 2 — Joint PV + Storage Optimization (`difference`)**:
   - Restore bounds (`pv_cap ∈ [0, 600] kWp`, `bat_energy ∈ [0, 400] kWh`, `bat_power ∈ [0, 200] kW`), save Planning Config, and submit `optimization` in **Tasks** with **Evaluation comparison mode = Difference (`difference`)**, selecting Run 1 as the frozen baseline task.
   - Converges in **`59.09 s`** (`relative_gap = 3.29e-16`, displayed as `Gap: 0.0%`).

Open **Results → Overview** for the difference run:

- **①** **Sealed solver status** confirms **Optimality proven** (`objective = 1,504,269.97 CNY`, `Gap: 0.0%`), with **Planning solution preview** showing `pv_cap = 600.0 kWp`, `bat_energy = 400.0 kWh`, and `bat_power = 200.0 kW`.
- **②** The incremental KPI strip reports after-tax **`NPV = +1,504,269.97 CNY`**, **`IRR = 26.2%`** (exact sealed **`26.21%`** / `0.262148`), **Static payback `4.14 yr`**, and **Dynamic payback `4.76 yr`**.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-05-results-overview.png" alt="PV + storage difference-mode Results Overview showing callout 1 on Optimality proven 1,504,269.97 CNY solver strip and callout 2 on incremental NPV, IRR 26.2%, and payback KPIs" />
  <figcaption>Figure 7: PV + storage difference-mode Results → Overview (① Optimality proven strip, ② incremental NPV, IRR, and payback KPIs).</figcaption>
</figure>

### Year-by-Year Incremental Cash Flows & Terminal Salvage

| Eval Year (`t`) | Baseline Net Flow (`CNY`) | Candidate Net Flow (`CNY`) | Incremental Net (`CF_c - CF_b`, `CNY`) | Discounted Incr. (`CNY`) | Cumulative Incr. (`CNY`) | Discounted Cumul. Incr. (`CNY`) |
| :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `0` | `0.00` | `0.00` | `0.00` | `0.00` | `0.00` | `0.00` |
| `1` (Construction) | `0.00` | `-2,580,000.00` | **`-2,580,000.00`** | `-2,388,888.89` | `-2,580,000.00` | `-2,388,888.89` |
| `2` (Op Year 1) | `-1,938,994.90` | `-1,117,161.11` | **`+821,833.79`** | `+704,590.02` | `-1,758,166.21` | `-1,684,298.87` |
| `3` (Op Year 2) | `-1,938,994.90` | `-1,117,220.06` | **`+821,774.85`** | `+652,351.37` | `-936,391.36` | `-1,031,947.50` |
| `4` (Op Year 3, leap) | `-1,943,433.31` | `-1,119,646.66` | **`+823,786.65`** | `+605,507.78` | `-112,604.70` | `-426,439.72` |
| `5` (Op Year 4) | `-1,938,993.06` | `-1,117,217.28` | **`+821,775.78`** | `+559,286.79` | `+709,171.08` | `+132,847.07` |
| `6` (Op Year 5 + Salvage) | `-1,938,993.06` | `+237,282.72` | **`+2,176,275.78`** | `+1,371,422.90` | `+2,885,446.86` | **`+1,504,269.97`** |

::: tip Why does Year 6 incremental cash flow jump to `+2,176,275.78 CNY`?
Under `cn_sichuan_park_2026`, `equip_10y` depreciates assets over **10 years** (5% residual). At the end of a **5-year** operating horizon, `pv` still holds **`1,102,500.00 CNY`** in remaining book value and `battery` holds **`252,000.00 CNY`**—a combined **`1,354,500.00 CNY`** automatically credited as end-of-horizon salvage recovery (`821,775.78 + 1,354,500.00 = 2,176,275.78 CNY`). Inspect the full breakdown under **Financials &amp; Cash Flows → End-of-horizon salvage recoveries**.
:::

---

## Step 6: Inspect Hourly Dispatch Curves, Adopt & Export

Switch to **Engineering &amp; Curves** to verify all `43,824` hourly dispatch steps:

1. **①** In the power dispatch chart, observe daytime PV self-consumption (Year-1 generation **`785,732.46 kWh`**, **`98.71%`** self-consumed, only `10,162.84 kWh` exported) paired with overnight valley charging (`0.35 CNY/kWh`) and daytime peak shaving (`1.10 CNY/kWh`):
   - **Grid import reduction**: Year-1 grid purchases drop from `2,225,511.92 kWh` to **`1,470,671.17 kWh`** (**`-33.92%`**).
   - **Monthly peak demand shaving**: Peak grid import drops from `475.17 kW` to **`367.32 kW`** (**`-107.85 kW`**, lowering Year-1 demand charges from `192,605.14 CNY` to `148,719.02 CNY`).

<figure class="pies-figure">
  <img src="/images/en-v2/b06-06-results-curves.png" alt="Engineering and Curves tab showing callout 1 on hourly dispatch plot with PV generation, battery peak shaving, and reduced grid import" />
  <figcaption>Figure 8: Engineering &amp; Curves (① hourly PV self-consumption, valley-to-peak battery cycling, and demand shaving).</figcaption>
</figure>

### Adopt, Apply Scheme & Export

1. Click **Adopt this result** in **Results**, then click **Apply scheme** to write `600.0 kWp / 400.0 kWh / 200.0 kW` back to the workspace draft and optionally freeze a named snapshot in **Versions** (e.g., `v1.0-pv-storage`).
2. Open **Exports** to download 21-sheet Chinese/English Excel workbooks or a portable `.zip` project package.

---

## Next Steps

- Compare both pre-built starter models (`campus-pv-gas.zip` and `campus-heat-pump.zip`): [**Two Starter Case Tutorials**](/en/tutorials/basic-cases)
- Verify engineering definitions and verbatim bilingual UI terms: [**Bilingual Glossary**](/en/reference/glossary)
- Check supported tariff structures, tax limits, and modeling scope: [**Capabilities, Scenarios &amp; Boundaries**](/en/overview/capabilities-and-boundaries)
