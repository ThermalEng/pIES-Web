---
title: TOU Tariffs, Demand Charges & After-Tax Evaluation
description: Practical financial engineering for integrated energy projects—two-part tariffs, tax-inclusive pricing, VAT credit pools, depreciation salvage recovery, difference evaluation, and IRR status semantics.
---

# TOU Tariffs, Demand Charges & After-Tax Evaluation

<span class="pies-badge">Tariffs & Finance</span> &nbsp; <span class="pies-badge">Financial Engineering</span>

Whether an integrated energy design reaches financial close depends on **after-tax NPV**, **IRR**, and **dynamic payback**. Unlike utility-scale export-only plants, behind-the-meter campus systems combine self-consumption, peak shaving, and multi-energy substitution—creating four critical financial modeling details.

---

## 1. Two-Part Tariffs: Energy + Monthly Peak Demand

Commercial and industrial electricity bills typically combine:
1. **Time-of-Use (TOU) Energy Charges**: Step-by-step grid import energy multiplied by sharp-peak, peak, flat, or valley tariffs;
2. **Monthly Maximum Demand Charges**: The highest power draw (kW) inside each calendar month multiplied by the monthly demand rate (e.g., `33–38 CNY/(kW·month)`):

```text
C_demand = Σ_{m=1..M} ( p_demand × max_{t ∈ T_m} P_grid_imp(t) )
```

Including monthly demand charges inside the optimization allows storage to stack peak-shaving savings on top of TOU arbitrage—such as shaving **107.85 kW** in the [B06 5-Year Office Campus case](/en/getting-started/build-from-scratch).

---

## 2. Tax-Inclusive Pricing, VAT Credit Pools & Salvage Value

Engineering feasibility studies commonly quote tariffs, CAPEX, and O&M on a **tax-inclusive (`tax_inclusive`)** basis while separating VAT internally per tax category (e.g., `13%` power trade, `9%` or `13%` equipment, `6%` maintenance services, `0%` insurance/labor):

- **Shared VAT Credit Pool**: Upfront equipment input VAT accumulates as credit and offsets monthly output VAT over the initial operating years, keeping net VAT and surcharges at zero until the credit pool clears.
- **Straight-Line Depreciation Tax Shield**: Net-of-tax depreciable capital reduces corporate income tax (`25%`) without cash outflow.
- **End-of-Horizon Book Salvage Recovery**: When evaluation life (e.g., `5` years) is shorter than equipment depreciation life (`10` years), enabling `salvage_recovery` returns remaining undepreciated book value in the final year—always document this setting transparently in reports.

---

## 3. Absolute vs. Difference Evaluation

| Evaluation Mode | Typical Use Case | Cash Flow Definition | Reference Case |
| :--- | :--- | :--- | :--- |
| **Absolute (`absolute`)** | Standalone investor / EMC asset with direct external revenue streams | Candidate after-tax cash flow `CF_c(t)` | [25-Year PV Investor Plan (B09 Case 1)](/en/tutorials/engineering-validation) |
| **Difference (`difference`)** | Campus/factory retrofit where value comes from **avoided energy bills** against a rigid baseline load | Candidate minus frozen baseline: `ΔCF(t) = CF_c(t) − CF_b(t)` | [5-Year Office PV + Storage (B06)](/en/getting-started/build-from-scratch) |

> **Practical Rule**: When a campus carries rigid baseline electric demand, total cash flow is negative every year under every option. Run and freeze a grid-only baseline first, then evaluate candidate upgrades in `difference` mode to obtain true incremental NPV, IRR, and payback.

---

## 4. Interpreting IRR `out_of_domain` vs. `no_solution`

A rigorous financial evaluator never fabricates misleading IRR values when no valid positive root exists:
- **`out_of_domain`**: Positive operating cash flows exist, but cumulative undiscounted inflows stay below upfront CAPEX, leaving only a negative mathematical root (e.g., `-22.16%`). Because pIES solves IRR over the non-negative domain (`IRR ≥ 0`), it explicitly tags `out_of_domain`.
- **`no_solution`**: Every year's cash flow is strictly negative (e.g., cost-only heating station or uncompared baseline), so no sign change occurs and no real IRR root exists.

---

## Further Reading

- Compare NPV maximization vs. cost minimization: [Two Starter Case Tutorials](/en/tutorials/basic-cases)
- Explore annual cash flow & salvage recovery charts online: [pIES Online Demo](https://demo.pies.maopao.fun/)
