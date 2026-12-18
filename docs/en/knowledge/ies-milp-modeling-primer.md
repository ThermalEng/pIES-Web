---
title: Full-Horizon MILP Planning Primer for IES
description: Why typical-day approximations introduce systematic bias in multi-energy planning, and how full-horizon MILP models enforce conservation, grid mutex, and bus source allocation cleanly.
---

# Full-Horizon MILP Planning Primer for IES

<span class="pies-badge">MILP Modeling</span> &nbsp; <span class="pies-badge">Full-Horizon Optimization</span>

Integrated energy system (IES) planning must answer two tightly coupled questions simultaneously: **how large each asset should be built (investment layer)** and **how every asset operates across every hour or half-hour for the next 10–25 years (dispatch layer)**. Mixed-Integer Linear Programming (MILP) solves both layers jointly in one mathematical optimization problem.

---

## 1. Why "Typical Day × 12 Months" Approximations Distort Decisions

Traditional spreadsheet tools often scale 4 or 12 representative days across a 20–25 year horizon. In real commercial and industrial reviews, that shortcut creates four structural distortions:

1. **Underestimating Monthly Demand Charges**: Two-part industrial tariffs charge demand fees on the **single highest actual grid-import peak (kW) inside each calendar month**. Averaging days into a typical day erases rare overcast weekday spikes.
2. **Breaking Multi-Day and Cross-Year Storage Continuity**: Real campuses shift energy across weekday/weekend boundaries and leap years (`Feb 29`), requiring continuous state-of-charge (SOC) continuity across every step.
3. **Distorting Multi-Year VAT Credit Pools & Depreciation**: Upfront equipment input VAT often takes 3–6 operating years to fully offset output VAT before cash VAT payments step up. Multiplying Year 1 cash flow by 25 misses tax timing completely.
4. **Misaligning Seasonal TOU Tariffs**: Monthly peak/flat/valley windows shift by calendar month; only a full calendar timeline preserves the exact coincidence between solar generation and peak tariffs.

In pIES, every project locks an immutable **4-field project baseline** (resolution, start year, operation years, scenario mode) at creation—for example `30min` × `25 years` (`438,288` continuous steps including 6 leap years)—eliminating typical-day patchwork by design.

---

## 2. Three Core Physical Conservation Rules

### 2.1 Multi-Carrier Conservation & Conversion Efficiency

Each self-contained device declares its physical conversion boundaries—for instance, a gas boiler links fuel flow to thermal output via efficiency `η` and lower heating value `LHV`:

```text
P_heat_out(t) = η × LHV × Q_gas_in(t)
```

A heat pump couples electricity and heat via its coefficient of performance `COP`:

```text
P_heat_out(t) = COP × P_elec_in(t)
```

Across all `438,288` steps of the pIES 25-year industrial validation case, maximum bus conservation residual stays within `≤ 3.03 × 10⁻⁹ kW`.

### 2.2 Grid Import / Export Mutual Exclusion

Whenever a grid-tie node exposes both import `P_imp(t)` and export `P_exp(t)` ports, **always retain the mutual-exclusion constraint**:

```text
P_imp(t) × P_exp(t) = 0
```

As demonstrated in the [25-Year Engineering Validation Report](/en/tutorials/engineering-validation) (Case 2A), omitting this mutex equation lets the solver simultaneously import grid power for campus load while exporting 100% of solar output during low-tariff hours—inflating 25-year NPV by over **9.1 million CNY**.

### 2.3 Bus Source-Allocation Equations for Multi-Party Settlement

When behind-the-meter PV self-consumption is billed at a contract rate (e.g., `0.62 CNY/kWh`) while surplus export settles at a feed-in tariff (`0.4026 CNY/kWh`), and grid rules prohibit battery-to-grid arbitrage, add **source-allocation conservation equations** on the electrical bus:
- Split each generator's output into load, battery charge, and grid export branches;
- Split load inflow by source (grid, existing PV, new PV, battery discharge);
- Structurally exclude battery discharge from the grid export branch.

---

## 3. Investment Variables & Engineering Constraints

Standard planning models combine:
- **Continuous sizing variables** such as PV capacity `q_pv ∈ [0, q_max]`, battery energy `E_bat`, and heat pump rating `P_hp`;
- **Binary build decisions (`z ∈ {0, 1}`)** gated via `0 ≤ q ≤ q_max × z` whenever fixed threshold costs exist (e.g., roof reinforcement, substation civil works, fixed annual staffing);
- **Named ratio constraints** (such as `bat_energy == 2 h * bat_power`) so optimal sizing aligns with real commercial hardware ratings.

---

## Further Reading

- Step-by-step 5-year PV + storage tutorial: [Build a Project from Scratch](/en/getting-started/build-from-scratch)
- Full 438,288-step double-precision verification: [Engineering Case Validation Report](/en/tutorials/engineering-validation)
- Inspect topology and sealed solutions online: [pIES Online Demo](https://demo.pies.maopao.fun/)
