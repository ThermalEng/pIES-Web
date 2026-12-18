---
title: PV + Storage Co-Sizing & Dispatch Engineering Guide
description: Five practical engineering rules for co-optimizing behind-the-meter solar PV and battery storage—C-rate ratio constraints, efficiency & SOC limits, value stacking, export-tariff anti-arbitrage, and mid-life replacement.
---

# PV + Storage Co-Sizing & Dispatch Engineering Guide

<span class="pies-badge">PV & Storage</span> &nbsp; <span class="pies-badge">Engineering Practice</span>

Rules of thumb such as "size storage at 10–20% of PV capacity" rarely match site-specific load shapes, TOU spreads, and monthly demand charges. Full-horizon MILP co-optimization captures all of these jointly—provided five key engineering rules are modeled properly.

---

## 1. Enforcing Standard C-Rate Ratios (e.g., 2-Hour / `0.5C`)

Battery cost and dispatch depend on both **energy capacity `E_bat` (kWh)** and **rated power `P_bat` (kW)**. Leaving both completely unconstrained often yields unbuildable hardware ratios. For standard commercial 2-hour cabinets (`0.5C`), add a named ratio constraint:

```text
E_bat = 2 h × P_bat
```

Run sensitivity comparisons against `1 h` (`1C`) or `4 h` (`0.25C`) systems when peak-shaving spikes are very narrow or solar curtailment windows are long.

---

## 2. Efficiency, SOC Operating Windows & Inter-Step Continuity

Track battery energy with distinct charge efficiency `η_ch` and discharge efficiency `η_dis` (typically `0.90–0.95` each way):

```text
SOC(t) = SOC(t − 1) + ( η_ch × P_ch(t) − P_dis(t) / η_dis ) × Δt
```

Constrain SOC to warranty-compliant operating limits (such as `10%–90%`, i.e., `80%` usable depth of discharge) across all steps and year boundaries.

---

## 3. Stacking Three Value Streams on One Timeline

Co-optimized storage simultaneously monetizes three streams:
1. **TOU Energy Arbitrage**: Charging during valley windows (`0.35 CNY/kWh`) and discharging during peak windows (`1.10 CNY/kWh`) whenever spread exceeds round-trip loss and degradation;
2. **Monthly Demand Peak Shaving**: Discharging during the highest monthly net-load spike to cut recurring demand charges (`33–38 CNY/(kW·month)`);
3. **Midday PV Surplus Absorption**: Capturing weekend or low-load solar surplus instead of exporting at low feed-in prices or curtailing.

---

## 4. Preventing Unrealistic Grid-to-Battery-to-Grid Arbitrage

In single-bus PV + storage models, check the export feed-in tariff against the lowest valley import tariff:
- If export price exceeds valley import price without source-allocation restrictions, an unconstrained LP/MILP will buy valley grid power solely to export it back for artificial profit;
- Keep export prices realistic (typically below valley import, e.g., `0.32 < 0.35 CNY/kWh`), and in multi-party industrial models add explicit **bus source-allocation equations** (as in [the 25-Year Engineering Validation study](/en/tutorials/engineering-validation)) to prohibit battery-to-grid export structurally.

---

## 5. Mid-Life Battery Replacement in 15–25 Year Horizons

PV modules typically operate for `25` years whereas LFP battery cells under daily cycling last `8–10` years. Multi-decade planning must include mid-life replacement outlays (for example, `60%` of initial CAPEX in Years `10` and `20`, each assigned its own 10-year depreciation tax category) to avoid overstating long-term storage NPV.

---

## Further Reading

- Complete 5-year PV + storage walkthrough: [Build a Project from Scratch](/en/getting-started/build-from-scratch)
- 25-year coupled storage convergence analysis: [Engineering Case Validation Report](/en/tutorials/engineering-validation)
- Inspect summer 7-day peak-shaving & SOC curves online: [pIES Online Demo](https://demo.pies.maopao.fun/)
