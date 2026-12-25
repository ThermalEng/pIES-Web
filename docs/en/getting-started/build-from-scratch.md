---
title: "Commercial PV & Battery Sizing Tutorial: Peak Shaving & After-Tax ROI"
description: "Hands-on tutorial from an empty project: data_raw CSV upload, naive@2.0.0 and TOU generator DAGs, r4 devices, scalar_relation constraint, and NPV optimization."
---

# Build a Project from Scratch

::: info Tutorial Goal &amp; Expected Outcome
- **Engineering Scenario**: **Office Campus PV + Storage Tutorial** (`start_year = 2026`, `5` operation years = `43,824` hourly steps, `1h` resolution, `CNY`).
- **Why 5 Years**: Captures real multi-year dispatch, a 2-hour battery C-rate constraint, 25% corporate income tax, 10-year straight-line depreciation, and terminal salvage recovery while solving end-to-end in **~1 minute** on a standard host (historical benchmark: `21.39 s` baseline + `59.09 s` optimization).
- **Required Download**: Download the canonical raw solar irradiance CSV [**`office-solar-irradiance-1h.data.csv`**](/downloads/office-solar-irradiance-1h.data.csv) (`ies.device-data@1.0.0`, `source_mode: data_raw`, `8,760` hourly POA steps, `1,309.55 kWh/m²` annual irradiation). In Step 2, you will expand it into a 5-year `data_full` dataset via `ies.data_generator.naive@2.0.0`; load and TOU tariff series are generated directly inside pIES.
:::

::: warning Version &amp; Screenshot Note (`v2.0.0+` / `ADR-0024`)
The walkthrough steps, plugin versions, data modes, and constraint types below reflect the current pIES **`v2.0.0+`** contracts (`sample_load@2.0.0`, `tou_tariff@3.0.0`, `naive@2.0.0`, `highs_milp@1.4.1`, `highs@1.16.2`, `finance@1.3.1`, official **`r4`** device prototypes, `data_raw` → generator DAG → `data_full` unified `ies.device-data@1.0.0`, `dataset_version_id` in `energy_tariffs`, and `scalar_relation` planning constraints).

**Figures 2–8 and the historical benchmark numbers** (`21.39 s` / `59.09 s`, KPI cards, and year-by-year cash flow tables) were captured from an earlier benchmark run (when the UI still showed older plugin versions, retired `data_repeat` / `ies.price-series` modes, and the legacy `ratio` constraint label). Those historical figures are preserved verbatim without inventing new numbers; follow the updated prose instructions and Figure 1 architecture diagram when building in `v2.0.0+`.
:::

## Expected Results

Follow the steps below to configure the model. The historical benchmark optimum and financial metrics are shown below for reference (the updated `v2.0.0+` full-horizon `data_full` pipeline aligns all series directly to the `2026–2030` Gregorian calendar including leap year `2028`, so live recomputed values may differ slightly):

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
  <img src="/images/diagrams/b06-scratch-dag-en.svg" alt="From-scratch project architecture diagram showing locked 4-field baseline, data_raw irradiance CSV expanded via naive@2.0.0 and official generator DAGs to data_full ies.device-data@1.0.0, r4 4-device electric bus modeling, and difference-mode solve" />
  <figcaption>Figure 1: End-to-end project pipeline—immutable baseline, <code>data_raw</code> → generator DAG → <code>data_full</code>, <code>r4</code> device-bound economics, and sealed difference evaluation.</figcaption>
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

## Step 2: Upload Raw Irradiance CSV &amp; Configure Generator DAGs

Navigate to **Inputs → Data**. Starting in pIES `v2.0.0+`, all physical operating series and time-varying energy prices share the unified `ies.device-data@1.0.0` contract, and **only full-horizon `data_full` datasets (`43,824` steps) can be bound to canvas devices**. This step walks through the standard `data_raw` upload → generator DAG → `data_full` pipeline:

1. **①** Click **Upload data** first to import [**`office-solar-irradiance-1h.data.csv`**](/downloads/office-solar-irradiance-1h.data.csv) as a raw reference series, then click **Generate data series** three times to add the **3** generator recipes:
   - **Raw Rooftop Solar Irradiance (`office_solar_irradiance_raw`, uploaded source)**: Canonical `ies.device-data@1.0.0`, `source_mode: data_raw`, `resolution: 1h`, `8,760` rows (`step = 0..8759`), column `solar_irradiance` in `W/m2` (peak `876.7 W/m²`, total `1,309.55 kWh/m²`). `data_raw` datasets are upstream-only inputs for data generators and cannot be bound directly to device ports.
   - **Office Electric Load (`office_electric_load`, generator)**: Choose `ies.data_generator.sample_load@2.0.0` with `peak_kw = 360`, `base_ratio = 0.25`, `seasonal_amp = 0.15`, `weekday_factor = 1.15`, `annual_growth_rate = 0.0`. Outputs `data_full` `ies.device-data@1.0.0` directly (`43,824` rows, column `electricity_demand` in `kW`; historical benchmark Year-1 energy `~2,225,511.92 kWh`, peak `475.17 kW`, trough `65.12 kW`).
   - **Grid TOU Tariff (`grid_tou_tariff`, generator)**: Choose `ies.data_generator.tou_tariff@3.0.0` with `unit = CNY/kWh`, `annual_escalation = 0.0`, and configure the 24-hour `periods[]` table (customizable tiers at 30-min granularity, negative prices allowed, exact gap-free/overlap-free `00:00–24:00` coverage): valley `22:00–07:00` at `0.35`, flat `07:00–09:00` / `12:00–14:00` / `18:00–22:00` at `0.72`, peak `09:00–12:00` / `14:00–18:00` at `1.10`. Outputs `data_full` `ies.device-data@1.0.0` directly (`43,824` rows, column `price` in `CNY/kWh`, `0.75 CNY/kWh` peak-to-valley spread).
   - **5-Year Solar Irradiance (`office_solar_irradiance`, generator)**: Choose `ies.data_generator.naive@2.0.0`, set `source` to `{ dataset_id: <ID of office_solar_irradiance_raw>, column: "solar_irradiance" }`, `scale = 1.0`, and `enable_periodic_growth = false` (optionally toggle on and pick `growth_period` in `day`/`week`/`year` plus `period_multiplier`). Wraps the `8,760` raw steps modulo source length across the `2026–2030` horizon (including leap year `2028`) to emit `data_full` `ies.device-data@1.0.0` (`43,824` rows, column `solar_irradiance` in `W/m2`).
2. **②** Click **Regenerate All** to execute the DAG in topological order (`office_solar_irradiance_raw` → `naive@2.0.0` → `office_solar_irradiance`) inside isolated containers and publish immutable `data_full` dataset versions.
3. **③** Verify in the dataset list that `office_electric_load`, `grid_tou_tariff`, and `office_solar_irradiance` report **Up to date** (`office_solar_irradiance_raw` shows **Source**) and all four display **Good quality**.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-02-data-generators.png" alt="Historical screenshot of Data Management page showing callout 1 on Insert Data Generator, callout 2 on Regenerate All, and callout 3 on Up to date and Good quality statuses" />
  <figcaption>Figure 3 (historical screenshot): Materialize Data Generator recipes and canonical CSV uploads in Data (① Generate data series [legacy label: Insert Data Generator], ② Regenerate All, ③ Up to date &amp; Good quality). Captured prior to <code>v2.0.0+</code>; follow the prose above for the 3-generator <code>data_full</code> workflow.</figcaption>
</figure>

---

## Step 3: Build the 4-Device Topology & Device-Bound Economics

Switch to **Inputs → System Modeling** and drag these 4 generic prototypes (`revision: 4`, i.e., `r4`) from **Device Palette** onto the canvas (each drop performs an independent **Copy-on-Drop**; `r4` prototypes are decoupled from sample CSVs and **never bundle seed CSV datasets**). After dropping each node, rename its **Device name** at the top of the right-hand inspector to `grid`, `pv`, `battery`, and `eload`:

| Canvas Instance | Prototype &amp; Asset Origin | Physical &amp; Data Bindings | Economics Tab Entries |
| :--- | :--- | :--- | :--- |
| `grid` (Grid Connection) | `ies.device.grid_connection@4` (`r4`)<br />**Existing** (`existing`) | `max_import_power_kw = 800 kW`, `max_export_power_kw = 300 kW` | **Import (`electricity_import`, `purchase`)**: in `energy_tariffs`, set **Pricing kind** to `Time series (time_series)` (`mode: data_full`) bound via `dataset_version_id` to `grid_tou_tariff` (optional `column = price`), and check **Monthly max capacity charge** at **`38 CNY/kW`** (`power_trade`); **Export (`electricity_export`, `sale`)**: constant `0.32 CNY/kWh` (`power_trade`) |
| `pv` (Photovoltaic) | `ies.device.pv@4` (`r4`)<br />**New** (`new`) | Capacity optimized by planning; `solar_irradiance` bound to `data_full` dataset `office_solar_irradiance` (optional `column = solar_irradiance`); `ambient_temperature` defaults to constant `25 °C` | **Construction (`equipment`)**: linear `3,500 CNY/kWp` (`equip_10y`); **Annual fixed O&amp;M (`routine_om`)**: `50 CNY/kWp/a` (`om_service`) |
| `battery` (Battery Storage) | `ies.device.battery@4` (`r4`)<br />**New** (`new`) | Capacity &amp; power optimized by planning; `charge_efficiency = 0.95`, `discharge_efficiency = 0.95`, `initial_soc = 0.5`, `min_soc = 0.1`, `max_soc = 0.9` | **Construction (`equipment`)**: linear on `capacity_kwh` at `1,200 CNY/kWh` (`equip_10y`); **Annual fixed O&amp;M (`routine_om`)**: `25 CNY/kWh/a` (`om_service`) |
| `eload` (Electric Load) | `ies.device.electric_load@4` (`r4`)<br />**Existing** (`existing`) | `peak_power_kw = 475.17 kW`; `electricity_demand` bound to `data_full` dataset `office_electric_load` (optional `column = electricity_demand`) | None |

> **Note: `r4` Regional Presets (`regional_economics`) vs. Tutorial Assumptions**
> Official `r4` prototypes ship decoupled `CN-Mainland` presets (e.g., PV `3,200 CNY/kWp` / O&amp;M `45 CNY/kWp/a`, battery `1,100 CNY/kWh + 350 CNY/kW` / O&amp;M `22 CNY/kWh/a`, grid export `0.35 CNY/kWh`). Because this tutorial selects the `CN-Sichuan` tax profile (which does not match `CN-Mainland`), Copy-on-Drop initializes node `economics` empty without blocking and displays `CN-Mainland` quotes as read-only reference cards. Enter the explicit values in the table above after Step 4.1 to match the tutorial benchmark.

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

1. **①** Click **Add constraint** to create **`battery_2h_ratio`**: choose type **Scalar Relation (`scalar_relation`)** (unifying capacity, pairing-ratio, and scalar-budget constraints in `v2.0.0+`), enter expression **`bat_energy == 2 h * bat_power`**, and keep status **Enabled**—coupling storage energy and power at a standard 2-hour (`0.5C`) duration. Click **Save planning config**.

<figure class="pies-figure">
  <img src="/images/en-v2/b06-04b-planning-constraint.png" alt="Historical screenshot of Named constraints card showing callout 1 on battery_2h_ratio constraint (bat_energy == 2 h * bat_power)" />
  <figcaption>Figure 6 (historical screenshot): Enforce a 2-hour storage duration ratio under Named constraints (① <code>battery_2h_ratio</code>; select <code>scalar_relation</code> in <code>v2.0.0+</code>).</figcaption>
</figure>

Open **Setup → Calc Config** (a newly created project starts with an unsaved blank configuration): select and enter `Mode = planning`, `Generator ref = ies.generator.highs_milp@1.4.1`, `Solver = ies.solver.highs@1.16.2` (wrapping HiGHS `1.16.1`), `Evaluators = [ies.evaluator.finance@1.3.1]`, `Precision = medium`, `Time limit (s) = 300`, and `Outputs = ["solution"]`, then click **Save calculation config**. Finally, open **Execution → Validation → Run validation** and confirm **Passed · 0 diagnostics**.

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

### Year-by-Year Incremental Cash Flows &amp; Terminal Salvage (Historical Benchmark)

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
