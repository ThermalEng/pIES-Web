---
title: "5 Energy Systems Cases in pIES vs. PyPSA Benchmark"
description: 5 classic Energy Systems cases in pIES v2.0.0 with 7-step setup, 12 screenshots, Run 5 walkthrough video, and 3-way China vs. PyPSA benchmark.
ogImage: /images/tutorials/es-cases/10-run5-park-topology.webp
---

# 5 Energy Systems Cases in pIES vs. PyPSA Benchmark

::: info Executive Summary & Historical Baseline Scope
Using the historical **`iesplan 1.11.0`** capture baseline (`ies.generator.highs_milp@1.3.1` + `ies.solver.highs@1.16.1` + `ies.evaluator.finance@1.2.0` + `ies.evaluator.carbon_reliability@1.1.0`), we reproduced 5 classic modeling cases from TU Berlin's *Energy Systems* course across **24 solved scenario records** (13 China-parameter scenarios + 11 original PyPSA / European-parameter scenarios): **23 records** achieve `relative_gap = 0.0`, while the 10-year `87,648`-step MILP storage run stops at HiGHS `relative_gap = 0.00514%` (`5.14e-5`, absolute gap `1,964.66 CNY`). Because `iesplan 1.11.0` supports `CNY` and `USD` currency enums, all European counterpart runs use `USD` as a strict 1:1 numerical proxy for `EUR` (`€`) under a zero-tax pre-tax financial profile.

**`pIES v2.0.0+` Equivalents**: References to `ies.price-series`, `data_repeat`, and `@1.3.1 / @1.16.1 / @1.2.0 / @1.1.0` reflect the **`iesplan 1.11.0` capture baseline**. Under `pIES v2.0.0+`, official devices are at `r4` (`regional_economics`, no embedded CSV), series data uses unified `ies.device-data@1.0.0` with `data_full` (expanded from `data_raw` via `naive@2.0.0` / `monthly_tou@2.0.0`, etc.), and core plugins upgraded to `ies.generator.highs_milp@1.4.1`, `ies.solver.highs@1.16.2`, `ies.evaluator.finance@1.3.1`, and `ies.evaluator.carbon_reliability@1.3.0`. All measured values, screenshots, and walkthrough videos remain truthfully preserved from the original capture baseline.
:::

This tutorial walks energy, HVAC, electrical, and consulting engineers through the exact 7-step pIES configuration order, 12 real UI screenshots, a full end-to-end Run 5 walkthrough video, and a transparent 3-way comparison highlighting where pIES matches PyPSA and where their physics/market scopes intentionally diverge.

---

## 1. Three-Way Quantitative Benchmark Summary

| Case | Topic & Lecture Citation | China-Param pIES Run | PyPSA / EU-Param pIES Run | Original Lecture / PyPSA Reference | Key Takeaway & Variance Analysis |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Run 1** | 100 kWp Rooftop PV 20-Year Finance (`es-12` pp. 11–18) | `0.35 CNY/kWh` (r = 5%): NPV `+152,348.41 CNY`, IRR `10.122%`, LCOE `249.09 CNY/MWh`; `0.50 CNY/kWh`: NPV `+378,817.71 CNY`, IRR `16.728%` | `0.10 €/kWh` (r = 5%): NPV **`+19,723.11 €`**, IRR **`7.758%`**, LCOE **`84.18 €/MWh`**; r = 8%: NPV **`-1,435.91 €`** | r = 5%: NPV **`+19,698 €`**, IRR `7.75%`, LCOE `84.19 €/MWh`; r = 8%: NPV `-1,454 €` | Near-exact match; the `+25.43 €` (`+0.13%`) delta comes strictly from pIES counting all 5 Gregorian leap days across 2025–2044 (`175,320 h`). |
| **Run 2** | 10 MW / 20 MWh Standalone Storage Arbitrage (`es-6` pp. 18–20; `es-11` pp. 19, 61) | Shandong 8,760 h calibrated spot (`871` neg-price h), 10 y @ 6%: Yr-1 discharge `12,593.68 MWh` (`629.7` nom. cycles), margin `5.191M CNY/a`, NPV `+17.562M CNY`, IRR `23.62%`, storage-only LCOS `222.78 CNY/MWh` | German 8,760 h calibrated spot (`645` neg-price h), `300 €/kW + 200 €/kWh`, RTE `81.0%`, 20 y @ 7%: discharge **`15,036.1 MWh`** (`751.8` cycles), margin **`1,017.6 k€/a`**, NPV **`+1.56 M€`**, IRR **`9.74%`**, storage-only LCOS **`57.91 €/MWh`** | `es-6` p. 20 `10%/a` formula at `200` cycles/a evaluates to `175 €/MWh` (slide typo printed `22.5`); `es-9` p. 77 DE wind+H<sub>2</sub> `43 / 144 €/MWh` | Higher EU 2030 CAPEX and lower RTE (`81%` vs. `88.36%`) yield a lower IRR than China's low-CAPEX LFP market; under the `10%/a` convention at `751.8` cycles/a, LCOS drops to `46.55 €/MWh`. |
| **Run 3** | 2-Region Corridor Congestion & Curtailment (`es-5` pp. 56–57; `es-12` p. 28) | NW → East (coal `0.36 / 0.34 CNY/kWh`, strict mutex): 800 → 2,000 MW curtails `10.98% → 1.47%` (congested `2,515 → 0 h`), saves `180.1M CNY/a` fuel, abates `0.413 MtCO₂/a` | North → South DE (OCGT `54` vs. CCGT `37 €/MWh`, strict mutex): 800 → 2,000 MW curtails **`11.18% → 1.32%`** (congested **`2,597 → 0 h`**), saves **`21.012 M€/a`** fuel, abates `0.189 MtCO₂/a` | `es-5` p. 57 PyPSA SciGRID 585-node DC-OPF congestion & wind curtailment | Strict bidirectional mutex (`flow_ab[t] × flow_ba[t] = 0`) closes both regional energy balances to `0.000000 GWh`; KCL/NTC omits meshed KVL loop flows; fuel savings exclude line CAPEX. |
| **Run 4** | 4-Region 95% CO<sub>2</sub>-Cap Greenfield Expansion (`es-1` pp. 66–71; `es-11` pp. 59–67) | China 4-region NTC (`672 h` rep. weeks, weighted load `10,196.42 TWh/a`): island `389.14` → optimal `295.12 CNY/MWh` (**`+31.9%`** island penalty), optimal grid `1,247.0 TW·km` | EU 4-region NTC (`672 h` rep. weeks, weighted load `3,190.50 TWh/a`, exact 2030 costs): island **`98.25`** → optimal **`87.44 €/MWh`** (**`+12.4%`** penalty), optimal grid **`307.5 TW·km`**, gas `4.4%` of gen (`4.7%` of load) | Lecture slides: `86 → 64 €/MWh` (`+34.4%`); Schlachtberger (2017) Table 2: `84.1 → 64.8 €/MWh` (`+29.8%`), optimal grid `285.70 TW·km`, gas `5%` | Optimal grid volume (`307.5` vs. `285.70 TW·km`) aligns closely; higher pure-greenfield LCOE reflects excluding 14%–15% zero-CAPEX legacy EU hydro, while 4-region copperplate aggregation narrows the island penalty. |
| **Run 5** | Park / Building Power-Heat Coupling (`es-13` pp. 35–40; `es-12` p. 11) | North China park (8,760 h): **100% electric heating** (PV `1,500 kWp` + ASHP `1,081.36 kW` + TES `1,774.09 kWh` + **boiler `0 kW`**), 10 y inc. NPV `+9.819M CNY`, payback `2.81 yr`, CO<sub>2</sub> **`-39.49%`** | EU building params (ASHP `1,050` vs. boiler `175 €/kW`, gas `0.80 €/m³`, no CO<sub>2</sub> cap): **hybrid heating** (PV `1,500 kWp` + ASHP **`63.85 kW`** + TES `239.12 kWh` + **boiler `1,145.66 kW`**), 20 y inc. NPV **`+2,804.06 k€`**, payback `2.60 yr`, CO<sub>2</sub> **`-22.88%`** | `es-13` pp. 42, 52: without carbon pricing/caps, low-CAPEX gas boilers remain economical for European winter peaks | Highlights structural policy contrast: low Chinese ASHP CAPEX plus high industrial gas prices drive spontaneous 100% electrification, whereas Europe's 6× ASHP/boiler CAPEX ratio retains peak boilers absent a CO<sub>2</sub> constraint. |

---

## 2. Standard 7-Step pIES Workbench Configuration Order

Every project inside `pIES v2.0.0` follows the same deterministic 7-step modeling workflow across the left navigation rail:

1. **Create Project & Baseline** (`Projects → New Project`): Lock the immutable 4-field baseline—`resolution` (`1h`), `start_year` (`2025`), `operation_years` (`1`, `10`, or `20`), `scenario_mode` (`single`), and `currency` (`CNY` / `USD`).
2. **Data Management** (`Modeling Inputs → Data`): Upload `ies.device-data@1.0.0` CSVs (irradiance, wind/PV capacity factors, electric/heat loads) and tariff series (the `iesplan 1.11.0` capture baseline used `ies.price-series@1.0.0`; `v2.0.0+` merges price columns into unified `ies.device-data@1.0.0`, expanded from `data_raw` to `data_full` via generators) as immutable `v1` versions.
3. **System Modeling** (`Modeling Inputs → System Modeling`):
   - **Canvas Topology**: Drag built-in prototypes or custom `.device.yaml` models onto the canvas and connect ports by carrier color (<span class="pies-carrier pies-carrier--elec">Electricity</span> <span class="pies-carrier pies-carrier--heat">Heat</span> <span class="pies-carrier pies-carrier--cool">Cooling</span> <span class="pies-carrier pies-carrier--gas">Gas</span>); `iesplan` compiles connected ports into nodal KCL buses automatically.
   - **Physical Parameters Tab**: Set `asset_origin` (`existing` vs. `new`), capacities, efficiencies, and SOC bounds, then bind `predefined_interfaces` to Step 2 datasets (`data_repeat` or `constant` in the `iesplan 1.11.0` baseline; `data_full` or `constant` in `v2.0.0+`).
   - **Economics Tab**: Enter `construction[]` and `maintenance[]` on `new` devices, and port `energy_tariffs` (constant or time-series) on `existing` grid/gas boundaries.
   - **Advanced: Ports & Equations Tab**: Inspect or edit custom port declarations and equations (such as Run 3's bidirectional exclusivity constraint `flow_ab[t] * flow_ba[t] = 0`).
4. **Finance Setup** (`Parameters → Finance`): Reference a regional `FinanceProfile` preset (and optional `FinanceOverrides`) to materialize the effective finance snapshot required before saving planning configs.
5. **Planning & System Equations** (`Parameters → Planning`): Configure `objective`, decision `variables`, and linear `constraints` (storage duration ratios, `cap_trans_limit`) in the top form, and author cross-device cumulative constraints (e.g., Run 4's `co2_budget`) in the bottom `SystemEquationsEditor`.
6. **Calc Config, Validation & Task Submission** (`Parameters → Calc Config` → `Validation` → `Tasks`): The `iesplan 1.11.0` capture baseline used `ies.generator.highs_milp@1.3.1`, `ies.solver.highs@1.16.1`, and evaluators (`ies.evaluator.finance@1.2.0`, `ies.evaluator.carbon_reliability@1.1.0`); `v2.0.0+` equivalents are `highs_milp@1.4.1`, `highs@1.16.2`, `finance@1.3.1`, and `carbon_reliability@1.3.0`. Verify zero blocking diagnostics and submit.
7. **Results Analysis & Export** (`Outputs → Results`): Inspect `Overview`, `Finance & Cash Flow`, `Tax & Process`, `Engineering & Curves`, and dynamically mounted evaluator tabs (`Carbon & Reliability Report`), with one-click bilingual Excel export.

---

## 3. End-to-End Walkthrough Video (Run 5)

The walkthrough video below demonstrates **Run 5 (`ES13_EU_Building_PowerHeat`, PyPSA/EU parameters, 20 yr / `175,320 h`)** inside `pIES v2.0.0`, from a clean Day-0 instance through dataset uploads, 3-carrier topology, greenfield gas-boiler baseline 5A, and `difference` comparison 5B (`preload="none"` ensures zero bandwidth is consumed until you click Play):

<figure class="pies-figure">
  <video controls preload="none" poster="/images/tutorials/es-cases/10-run5-park-topology.webp" style="width:100%;border-radius:8px;border:1px solid var(--ies-border)">
    <source src="/videos/run5-park-walkthrough-en.mp4" type="video/mp4" />
    Your browser does not support HTML5 video playback. Download the <a href="/videos/run5-park-walkthrough-en.mp4">English MP4 walkthrough (16.7 MB)</a> or see Section 4.5 below.
  </video>
  <figcaption>Video 1: Full manual pIES v2.0.0 English UI walkthrough for Run 5 (PyPSA/EU, 20 yr, native EUR, pre-tax): clean Day-0 login, 4 CSV uploads, 8-device drag-and-wire, greenfield gas-boiler baseline 5A, and <code>difference</code> comparison 5B (NPV <code>+3,010.81 k€</code>, IRR <code>36.7%</code>, static payback <code>2.72 yr</code>, dynamic payback <code>3.13 yr</code>; 4:33, 16.7 MB MP4, loaded on demand).</figcaption>
</figure>

---

## 4. Detailed Case Configurations, Screenshots & 3-Way Analysis

### 4.1 Run 1: 100 kWp Rooftop PV 20-Year Financial Evaluation ([Lecture 12](/courses/energy-systems/en/es-12-dynamics.html){target="_blank"})

**Configuration Order**: `New Project` (`1h`, `2025`, `20` years) → `Data` (8,760 h calibrated irradiance CSV) → `System Modeling` (built-in `ies.device.pv` connected to `ies.device.grid_connection`; bind `solar_irradiance` and `ambient_temperature = 25 °C`; enter CAPEX, annual FOM, and export tariff) → `Planning` (`maximize system.after_tax_npv`, `pv_cap ∈ [100, 100] kWp`) → `Results → Finance & Cash Flow`.

| Parameter | China Params (Run 1-CN) | PyPSA / EU Params (Run 1-PyPSA) | Lecture Source |
| :--- | :--- | :--- | :--- |
| Capacity & Horizon | `100 kWp` · `20 yr` (`175,320 h`, 5 leap years) | `100 kWp` · `20 yr` (`175,320 h`, 5 leap years) | `es-12-dynamics.pdf` p. 11 |
| Overnight CAPEX | `3,200 CNY/kWp` (`320,000 CNY`) | `800 €/kWp` (`80,000 €`) | `es-12` pp. 11, 14 |
| Fixed O&M | `45 CNY/kWp/a` (`4,500 CNY/a`) | `20 €/kWp/a` (`2,000 €/a`) | `es-12` pp. 11, 14 |
| Tariff & Full-Load Hours | `0.35` (FIT) / `0.50 CNY/kWh` (self-use) · `1,211.0 h/a` | `0.10 €/kWh` (FIT) · `1,000.0 h/a` (Germany 51°N) | `es-12` p. 11 |
| Discount Rates | `5%` / `8%` / `10%` (pre-tax) | `5%` / `8%` (pre-tax) | `es-12` pp. 16–18 |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/01-run1-pv-topology-params.webp" alt="Run 1 System Modeling UI showing 100 kWp PV physical parameters and 1,211 h irradiance dataset binding" loading="lazy" />
  <figcaption>Figure 1 (Run 1): <code>System Modeling → pv → Physical Parameters</code> with <code>rated_capacity_kwp = 100 kWp</code> and 8,760 h irradiance dataset binding.</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/02-run1-pv-finance-results.webp" alt="Run 1 Finance and Cash Flow results showing 20-year NPV 152,348.41 CNY and IRR 10.1 percent" loading="lazy" />
  <figcaption>Figure 2 (Run 1): <code>Results → Finance & Cash Flow</code> (0.35 CNY/kWh, r = 5%), yielding NPV <code>152,348.41 CNY</code>, IRR <code>10.1%</code>, and static/dynamic payback <code>8.44 / 11.25 yr</code>.</figcaption>
</figure>

**Reconciliation**: Under original European parameters, pIES computes NPV **`+19,723.11 €`** (r = 5%), IRR **`7.758%`**, LCOE **`84.18 €/MWh`**, and NPV **`-1,435.91 €`** (r = 8%)—matching the textbook analytical solution (`+19,698 €`, `7.75%`, `84.19 €/MWh`, `-1,454 €`) within `+25.43 €` (`+0.13%`), strictly accounted for by the 5 leap-year days (`2,000.452 MWh` vs. `2,000.000 MWh`).

---

### 4.2 Run 2: 10 MW / 20 MWh Standalone Storage Spot Arbitrage ([Lecture 6](/courses/energy-systems/en/es-6-storage.html){target="_blank"} & [Lecture 9](/courses/energy-systems/en/es-9-complex_markets.html){target="_blank"})

**Configuration Order**: `Data` (upload 8,760 h spot CSV; `ies.price-series` in the `iesplan 1.11.0` baseline, unified `ies.device-data@1.0.0` `data_full` in `v2.0.0+`) → `System Modeling` (connect `ies.device.grid_connection` and `ies.device.battery`; bind both `electricity_import` and `electricity_export` tariffs to the spot curve) → `Calc Config` (enable `on_demand_mutex` for `charge[t] * discharge[t] = 0` to prevent simultaneous charge/discharge arbitrage during negative-price hours) → `Results → Engineering & Curves / Overview`.

| Parameter | China Params (Run 2-CN: Shandong Spot) | PyPSA / EU Params (Run 2-PyPSA: German Spot) | Lecture Source |
| :--- | :--- | :--- | :--- |
| Power / Energy / Duration | `10 MW / 20 MWh` (2 h LFP) | `10 MW / 20 MWh` (2 h Battery) | `es-6-storage.pdf` pp. 18–20 |
| CAPEX & Fixed O&M | `900 CNY/kWh` (`18.0M CNY`) · FOM `360k CNY/a` | `300 €/kW + 200 €/kWh` (`7.00 M€`) · FOM `210 k€/a` (`3%/a`) | `es-6` pp. 18–19; `es-1` p. 66 |
| Efficiency & SOC Window | `0.94 × 0.94 = 88.36%` · SOC `10%–90%` (`init 50%`) | `0.90 × 0.90 = 81.00%` · SOC `0%–100%` (`init 0%`) | `es-6` pp. 18–19 |
| Horizon & Exogenous Spot Curve | `10 yr` (`87,648 h`), r = 6%; calibrated Shandong spot (mean `0.3418 CNY/kWh`, `871` neg. h, floor `-0.08`) | `20 yr`, r = 7%; calibrated German spot (mean `66.76 €/MWh`, `645` neg. h, floor `-60 €/MWh`) | `es-11` p. 19 (DE-AT spot statistics) |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/03-run2-bess-tariff-economics.webp" alt="Run 2 System Modeling grid economics tab binding both import and export ports to the 8,760 h Shandong spot price series" loading="lazy" />
  <figcaption>Figure 3 (Run 2): <code>System Modeling → grid → Economics</code> binding both import and export ports to the 8,760 h spot price series.</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/04-run2-bess-dispatch-results.webp" alt="Run 2 Engineering and Curves tab showing hourly battery SOC cycling between 2 and 18 MWh during a spring week" loading="lazy" />
  <figcaption>Figure 4 (Run 2): <code>Results → Engineering & Curves</code> (steps <code>3008–3175</code>), showing hourly SOC cycling across <code>2–18 MWh</code> at ±10 MW.</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/05-run2-bess-finance-results.webp" alt="Run 2 Results Overview showing 10-year NPV 17,561,842.50 CNY and IRR 23.6 percent" loading="lazy" />
  <figcaption>Figure 5 (Run 2): <code>Results → Overview</code> (10 yr, r = 6%), NPV <code>17,561,842.50 CNY</code>, IRR <code>23.6%</code>; HiGHS <code>relative_gap = 0.00514%</code> relative to raw operating PV (~38.21M CNY; absolute gap <code>1,964.66 CNY</code>, or <code>0.01119%</code> of net NPV, displayed rounded to <code>0.0%</code> in the 1-decimal badge).</figcaption>
</figure>

**SOC Boundary & Modeling Caveats**: Because built-in `ies.device.battery` defaults to `initial_soc = 50%` (`10.0 MWh`) without a cyclic terminal constraint, Year 1 discharges `8.0 MWh` of initial stored energy (`+7.52 MWh` AC), lifting Year-1 `discharge / charge` to `88.413%`, whereas Years 2–10 maintain `E_in = E_out = 2.0 MWh` and match `88.360%` exactly. Setting `initial_soc = 0%` in the EU counterpart yields an exact `81.000%` Year-1 ratio. Both runs assume perfect foresight and omit cycling degradation costs, representing theoretical arbitrage upper bounds under exogenous price-taker curves.

---

### 4.3 Run 3: 2-Region Transmission Corridor Congestion & Curtailment ([Lecture 5 §3.1](/courses/energy-systems/en/es-5-power_flow.html){target="_blank"})

**Configuration Order**: Import 3 custom `.device.yaml` prototypes (`cn.device.curtailable_wind`, `cn.device.thermal_gen`, `cn.device.elec_corridor_mutex`) → `System Modeling` (wire two regional buses; verify `loss_rate = 0.04` and strict mutual exclusivity `flow_ab[t] * flow_ba[t] = 0` under `Advanced: Ports & Equations`) → `Planning` (minimize total two-region fuel cost across `800 MW` vs. `2,000 MW` corridor capacities with carbon evaluation) → `Results → Engineering & Curves`.

| Metric | China pIES (NW → East: `800 → 2,000 MW`) | PyPSA / EU pIES (North → South DE: `800 → 2,000 MW`) |
| :--- | :--- | :--- |
| Wind Resource & Thermal Marginal Costs | `2,500 MW` (`5,800 GWh/a`) · NW `0.36` / East `0.34 CNY/kWh` | `2,500 MW` (`6,000 GWh/a`) · North OCGT `54` / South CCGT `37 €/MWh` |
| Upstream Wind Curtailment | `637.01 GWh` (`10.98%`) → `85.31 GWh` (`1.47%`) | **`670.74 GWh` (`11.18%`) → `79.19 GWh` (`1.32%`)** |
| Forward Congested Hours / Simultaneous Flow | `2,515 h` (`28.71%`) → **`0 h`** · Simultaneous **`0 h`** | **`2,597 h` (`29.65%`) → `0 h`** · Simultaneous **`0 h`** |
| Economic Reverse Flow (Downstream → Upstream) | `220.85 GWh` sent (`212.02 GWh` delivered, `1,661 h`) | `168.85 GWh` sent (`162.09 GWh` delivered) |
| Curtailment Cut / Thermal Displaced | `551.70 GWh` / `529.64 GWh` (exact `× 0.96` ratio) | **`591.55 GWh` / `567.89 GWh`** (exact `× 0.96` ratio) |
| Annual Fuel Savings (**Excl. Line CAPEX**) | `180.1M CNY/a` (`2.4666 → 2.2865B CNY/a`) | **`21.012 M€/a`** (`262.370 → 241.358 M€/a`) |
| CO<sub>2</sub> Abated & Balance Residuals | `-0.413 MtCO₂/a` (coal `0.78`) · Residual **`0.000000 GWh`** | `-0.189 MtCO₂/a` (CCGT `0.333`) · Residual **`0.000000 GWh`** |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/06-run3-corridor-topology-mutex.webp" alt="Run 3 System Modeling UI showing 6-node two-region topology and strict bidirectional flow exclusivity equation" loading="lazy" />
  <figcaption>Figure 6 (Run 3): <code>System Modeling → corridor → Advanced: Ports & Equations</code> declaring 4% loss and strict exclusivity <code>flow_ab[t] * flow_ba[t] = 0</code>.</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/07-run3-corridor-results.webp" alt="Run 3 Engineering and Curves UI showing 800 MW corridor saturation and simultaneous wind curtailment peaks" loading="lazy" />
  <figcaption>Figure 7 (Run 3): <code>Results → Engineering & Curves</code> (steps <code>8472–8639</code>), showing corridor flow capped at <code>800,000 kW</code> with wind curtailment spikes and <code>flow_ba = 0</code>.</figcaption>
</figure>

::: tip Modeling Lesson: Why Lossy Bidirectional Corridors Require `flow_ab[t] * flow_ba[t] = 0`
Without explicit mutual exclusivity, LP degeneracy during zero-cost renewable surplus hours can push simultaneous forward and reverse flows through a lossy line to burn excess energy via line losses—understating real curtailment and fabricating false congestion hours. Enforcing `flow_ab[t] * flow_ba[t] = 0` via `on_demand_mutex` eliminates simultaneous flow (`0 h`) and closes both regional energy balances to `0.000000 GWh`.
:::

---

### 4.4 Run 4: 4-Region 95% CO<sub>2</sub>-Cap Greenfield Expansion ([Lecture 1](/courses/energy-systems/en/es-1-orga_intro.html){target="_blank"} & [Lecture 11](/courses/energy-systems/en/es-11-renewables.html){target="_blank"})

**Configuration Order**: `System Modeling` (4 regional buses with 22 intra-region devices + 4 or 5 bidirectional corridors at `1:10⁶` homogeneous scaling so `1 kW = 1 GW` and `1,000 kW·km = 1 TW·km`) → `Planning` (continuous capacity variables, storage energy-to-power ratio constraints, and `cap_trans_limit`) → `System Equations` (sparse cumulative CO<sub>2</sub> budget `cum_co2[t] <= annual_cap / 13.035714`) → pure LP solve across 4 representative seasonal weeks (`672 h`, annualization weight `w_t = 8,760 / 672 ≈ 13.0357`).

| Metric (All Solved at `relative_gap = 0.0`) | China 4-Region pIES (Island → Optimal) | EU 4-Region PyPSA-Param pIES (Island → Optimal) | Published PyPSA-Eur 30-Country Reference |
| :--- | :--- | :--- | :--- |
| Nominal / Weighted Annual Load | `10,000` / **`10,196.42 TWh/a`** | `3,150` / **`3,190.50 TWh/a`** | Europe-30 ~`3,150 TWh/a` |
| **System LCOE** | `389.14 → 295.12 CNY/MWh` (**`+31.9%`** penalty) | **`98.25 → 87.44 €/MWh`** (**`+12.4%`** penalty) | Slides: `86 → 64 €/MWh` (`+34.4%`); Schlachtberger (2017) Table 2: `84.1 → 64.8 €/MWh` (`+29.8%`) |
| **Optimal Grid Expansion** | `1,247.0 TW·km` | **`307.5 TW·km`** | Schlachtberger (2017) Table 2: **`285.70 TW·km`** |
| Generation Shares (**Total-Gen Normalized**, sums to `100%`) | Island `58.2 / 31.9 / 9.9%` → Optimal **`87.1 / 7.6 / 5.3%`** (Wind / PV / Gas) | Island `69.6 / 26.0 / 4.4%` → Optimal **`72.4 / 23.2 / 4.4%`** (Wind / PV / Gas) | Optimal: Wind `64%` / PV `17%` / Gas `5%` / Legacy Hydro `15%` |
| Load-Denominated Sum (Incl. Line & Storage Losses) | Island `104.57%` (`4.57%` storage) → Optimal `106.01%` (`1.32%` line + `4.69%` storage) | Island `107.85%` (`7.85%` storage) → Optimal `107.57%` (`0.98%` line + `6.59%` storage) | — |
| Storage Sizing Shift (Island → Optimal) | Battery `4,123.0 → 1,239.8 GWh`; H<sub>2</sub> `23.18 → 10.11 TWh` | Battery `82.1 → 0.0 GWh` (6 h); H<sub>2</sub> `62.14 → 51.68 TWh` (168 h) | Grid expansion sharply reduces storage needs |
| `672 h` Open-Terminal Electric Boundary Release | Island `1.11%` (batt `0.25%` + H<sub>2</sub> `0.86%`); other sweeps `0.39%–0.46%` | **`6.12%–7.38%`** (fixed 168 h H<sub>2</sub> drained on compressed 672 h horizon) | Cyclic SOC over full 8,760 h |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/08-run4-4region-topology.webp" alt="Run 4 System Modeling topology showing 4 Chinese regions with 22 intra-region devices and 4 bidirectional UHV corridors" loading="lazy" />
  <figcaption>Figure 8 (Run 4): <code>System Modeling</code> full topology (4 regions, 22 intra-region devices + 4 bidirectional corridors at <code>1:10⁶</code> homogeneous scale).</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/09-run4-planning-co2-eq.webp" alt="Run 4 Planning and System Equations showing cap_trans_limit transmission constraint and co2_budget cumulative carbon cap" loading="lazy" />
  <figcaption>Figure 9 (Run 4): <code>Planning</code> constraints (<code>cap_trans_limit ≤ 500,000 kW·km</code> = <code>500 TW·km</code> equivalent) and <code>System Equations</code> (<code>cum_co2[t] ≤ 29.917808 tCO2</code> = <code>390 MtCO₂/a</code>).</figcaption>
</figure>

**Variance Analysis**: Under exact `es-1` p. 66 European 2030 costs, pIES's optimal transmission volume (`307.5 TW·km`) tracks Schlachtberger (2017) Table 2 (`285.70 TW·km`) closely. Higher absolute LCOE reflects a pure-greenfield model without Europe's 14%–15% zero-CAPEX legacy hydro, while aggregating 30 countries into 4 macro-regions smooths intra-region variance and narrows the island penalty. In the EU run, forcing 168 h hydrogen duration on an open-terminal 672 h horizon releases `6.12%–7.38%` of horizon load from initial storage—full-year production studies should add a cyclic SOC constraint in `system_equations`.

---

### 4.5 Run 5: Industrial Park / Building Power-Heat Coupling ([Lecture 13](/courses/energy-systems/en/es-13-sector_coupling.html){target="_blank"}, Full 8,760 h)

**Configuration Order**: `Data` (upload electric/heat loads, irradiance, and 24 h TOU tariff) → `System Modeling` (wire 8 devices across electricity, heat, and gas buses: grid, PV, electric load, `ies.device.heat_pump`, `ies.device.thermal_storage`, gas supply, `ies.device.gas_boiler`, heat load, using CRF-annualized CAPEX) → `Planning` (co-size 5 continuous capacity variables with `tes_cap ≥ 2 h × tes_pow`) → `Calc Config` (attach `ies.evaluator.carbon_reliability@1.1.0`; `@1.3.0` in `v2.0.0+`) → `Results → Engineering & Curves / Carbon & Reliability Report`.

| Metric (Full `8,760 h`, `relative_gap = 0.0`) | North China Park pIES (Baseline 5A → Coupled 5B) | EU Building Params pIES (Baseline 5A → Coupled 5B) |
| :--- | :--- | :--- |
| Tariffs & Emission Factors | TOU `0.38 / 0.72 / 1.12`, export `0.35 CNY/kWh`, gas `3.50 CNY/m³`; grid `0.5366`, gas `2.162 kg/m³` | TOU `0.18 / 0.24 / 0.30`, export `0.10 €/kWh`, gas `0.80 €/m³`; EU grid `0.250`, gas `2.020 kg/m³` |
| Heat Pump vs. Boiler CAPEX (COP 3.0, Boiler 90%) | ASHP `1,450` vs. Boiler `380 CNY/kW` (10 yr, r = 6%) | ASHP `1,050` vs. Boiler `175 €/kW` (20 yr, r = 7%, `es-13` p. 40) |
| **Optimal Capacities (Coupled 5B)** | PV `1,500 kWp` + ASHP **`1,081.36 kW`** + TES `1,774.09 kWh` + **Boiler `0.0 kW`** | PV `1,500 kWp` + ASHP **`63.85 kW`** + TES `239.12 kWh` + **Boiler `1,145.66 kW`** |
| **Verified Energy Closures** | Elec: `2,070.00` PV + `3,410.98` import − `192.61` export = `4,200.00` load + `1,088.37` HP (`0.000000` residual); Heat: `3,265.12` HP + `501.56` dis − `566.68` chg = `3,200.00` (`0.000000` residual) | Elec: `1,500.00` PV + `2,909.49` import − `85.64` export = `4,200.00` + `123.85` HP; Heat: `371.55` HP + `2,833.56` boiler + `12.27` dis − `17.38` chg = `3,200.00` |
| Incremental CAPEX / Year-1 OPEX Savings | `+6.0645M CNY` / **`-2.1581M CNY/a`** | `+910.60 k€` / **`-350.63 k€/a`** |
| Lifecycle Inc. NPV / Static Payback | `+9.8189M CNY` (10 yr) / **`2.81 yr`** | **`+2,804.06 k€`** (20 yr) / **`2.60 yr`** |
| Annual CO<sub>2</sub> (`carbon_reliability@1.1.0`) | `3,024.74 → 1,830.33 tCO₂/a` (**`-39.49%`**) | `1,770.38 → 1,365.26 tCO₂/a` (**`-22.88%`**) |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/10-run5-park-topology.webp" alt="Run 5 System Modeling UI showing 8-device electricity, heat, and gas topology with optimal 1,081.36 kW heat pump" loading="lazy" />
  <figcaption>Figure 10 (Run 5): <code>System Modeling → hp → Physical Parameters</code> showing the 3-carrier 8-device topology and optimal <code>1,081.36 kW</code> heat pump (<code>COP = 3</code>).</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/11-run5-park-results-dispatch.webp" alt="Run 5 Engineering and Curves UI showing winter week heat pump and thermal storage dispatch with zero boiler output" loading="lazy" />
  <figcaption>Figure 11 (Run 5): <code>Results → Engineering & Curves</code> (steps <code>1176–1343</code>), showing ASHP + TES meeting 100% of winter heat load with gas boiler output at <code>0</code>.</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/12-run5-park-carbon-report.webp" alt="Run 5 Carbon and Reliability Report showing 1,830.33 tCO2 annual emissions and 100 percent reliability" loading="lazy" />
  <figcaption>Figure 12 (Run 5): <code>Results → Carbon & Reliability Report</code> confirming <code>1,830.33 tCO₂/a</code> (<code>-39.5%</code> vs. baseline) and <code>100%</code> supply reliability.</figcaption>
</figure>

---

## 5. Architecture Boundaries: pIES vs. PyPSA

| Dimension | pIES (`v2.0.0` / `iesplan 1.11.0`) | PyPSA / PyPSA-Eur | Selection Guidance |
| :--- | :--- | :--- | :--- |
| **Network Physics** | Nodal KCL conservation & NTC transport (with lossy bidirectional mutex) | Native AC / linearized DC-OPF (KVL cycles, reactance, phase angles, PTDF) | Use pIES for multi-energy parks & NTC corridors; use PyPSA for meshed KVL / N−1 grids |
| **Dual Prices / LMP** | Primal `col_value` export only (exogenous price-taker tariffs) | Native nodal duals `row_dual` (endogenous LMP & congestion negative prices) | Use pIES for tariff/spot arbitrage; use PyPSA for endogenous market clearing |
| **After-Tax Finance** | Built-in `ies.evaluator.finance@1.2.0` (`iesplan 1.11.0` baseline; `@1.3.1` in `v2.0.0+`) — VAT credit pools, depreciation, CIT, exact leap-year cash flows, bilingual Excel | Annualized system cost focus; tax cash flows must be coded externally | Use pIES for bankable project feasibility & investment review |
| **Bilinear Exclusivity** | Native `x[t] * y[t] = 0` with `on_demand_mutex` cut generation | Pure LP by default; degeneracy under negative prices requires manual handling | pIES prevents simultaneous charge/discharge and loop-loss dumping out of the box |

> **Next Steps**: Study the full 14-lecture theoretical derivations in the [*Energy Systems* English Open Courseware](/courses/energy-systems/en/index.html){target="_blank"} (and the [Course Case Guide & Results Manifest](/courses/energy-systems/en/pies-cases-guide.html){target="_blank"}), explore the workbench in the [Live Interactive Demo](https://demo.pies.maopao.fun/){rel="nofollow"}, try the downloadable [Two Starter Cases](/en/tutorials/basic-cases), inspect the 25-year benchmark in [Engineering Case Validation](/en/tutorials/engineering-validation), or review the full [Software Comparison](/en/overview/comparison).
