---
title: "pIES 2.1.0 Release: Smoother Visual Modeling & One-Click Web Upgrades"
description: "pIES v2.1.0 adds variable efficiency for heat pumps, chillers, and CHP, native PV/wind curtailment, one-click web upgrades, and CN/US/EU tax presets."
ogImage: /images/news/zh/v210-01-planning-objective-and-constraints.png
---

# pIES 2.1.0 Release: Smoother Visual Modeling & One-Click Web Upgrades

<span class="pies-badge">Product Release · v2.1.0 · MPL-2.0 Open Source</span>

Thank you to everyone who tried `pIES 2.0.0` during its launch week and shared candid, hands-on engineering feedback. We prioritized your most frequent requests right away and are excited to release our first major update: **`pIES v2.1.0`**.

This release focuses on four practical improvements: **more realistic variable-condition device physics, smoother point-and-click modeling, 30–60 second Docker installation with one-click web upgrades, and a complete regional tax & depreciation framework.**

## 1. Core Device Upgrades: Variable Efficiency, Native Curtailment & Timestep-Invariant Storage

- **Variable efficiency for heat pumps, chillers, and gas CHP (constant / monthly / hourly modes)**:
  - Equipment whose COP or conversion efficiency shifts significantly across seasons no longer has to rely on a single flat annual value;
  - Switch cleanly between constant, monthly, and hourly profiles—or combine the new formula data generator with local ambient temperature series to derive hourly COP curves directly.
- **Native PV & wind curtailment plus custom generation import**:
  - PV models now accept custom hourly output profiles directly (from site telemetry or external solar simulation tools);
  - **PV and wind models natively track curtailment**, keeping power balance feasible under zero-export or local absorption limits while reporting curtailed energy explicitly.
- **Hourly thermal loss rate for thermal storage tanks**: Standby heat loss is now defined as an hourly physical rate and converted automatically across `1 h` or `30 min` timesteps with zero manual rescaling.

## 2. Smoother Visual Modeling: Point, Click, and Type Numbers

- **Redesigned optimization objectives and constraints**: Common constraints are now one-click presets, and device CAPEX/O&amp;M components can be toggled directly in the objective. Custom expressions moved into **Advanced Mode** with a built-in parameter picker—no manual variable-name guesswork.
- **Cleaner cards across all 16 official devices**: Parameter panels have been streamlined so tax categories collapse into a concise summary row while CAPEX, O&amp;M, and pricing display clear engineering labels and units.
- **Inline data creation on the canvas**: Click **`+`** next to any load, generation, or tariff selector to upload or synthesize a time series in place without leaving the canvas.
- **Upgraded data generators**: Added multi-series formula synthesis alongside enhanced TOU tariffs (including negative electricity prices) and multi-year escalation schedules.

<figure class="pies-figure">
  <img src="/images/news/zh/v210-01-planning-objective-and-constraints.png" alt="pIES 2.1.0 planning objective, decision-variable sizing, and named planning constraints interface" />
  <figcaption>Figure 1 | Optimization setup UI: toggle objective cost components, pick devices with automatic physical units, and configure common or advanced planning constraints.</figcaption>
</figure>

## 3. Faster Installation & One-Click Browser Upgrades

- **30–60 second installation across platforms**: Instead of cloning source code and compiling locally, `2.1.0` ships official prebuilt multi-arch Docker images for Windows, macOS (including Apple Silicon), and Linux (see commands below or the [Installation &amp; Deployment Guide](/en/getting-started/installation)).
- **One-click upgrades from the web UI**: When a new version is available, the top bar alerts administrators automatically. Open **Settings → System Version &amp; Updates** to upgrade in one click—with automatic pre-upgrade backup, rollback on failure, and zero interruption to running tasks.
- **Lossless upgrade from `2.0.0`**: Export your project package from `2.0.0`, install `2.1.0`, and import the `.zip` archive to restore and auto-migrate cleanly (source-build mode remains available for developers).

## 4. Built-In CN / US / EU Tax & Depreciation Frameworks

To support international consulting and cross-border campus projects, selecting a project region now matches mainstream local tax rules, depreciation schedules, and currency conventions out of the box:

- **China Mainland (`CNY`)**: Tax-inclusive pricing with VAT input credit carry-forward, surtaxes, and corporate income tax;
- **United States (`USD`)**: Tax-exclusive pricing with state sales tax on procurement/construction and standard **MACRS 5-year / 7-year accelerated depreciation**;
- **Europe (`EUR`)**: Tax-exclusive pricing with standard European VAT deduction pools and straight-line depreciation;
- **Generic Pre-Tax Comparison**: Zero VAT and zero income tax for pure techno-economic screening across regions.

All 16 official device models also include **multi-region reference pricing presets** that auto-populate local CAPEX and tax categories whenever region, currency, and tax basis match.

<figure class="pies-figure">
  <img src="/images/news/zh/v210-02-regional-tax-presets.png" alt="pIES 2.1.0 regional tax preset panel showing built-in template and itemized tax categories" />
  <figcaption>Figure 2 | Regional tax presets panel: reference a regional template or instantiate tax rules, deduction pools, and depreciation categories in one click.</figcaption>
</figure>

## 5. Formal Compatibility & Migration Commitments

Engineering workbenches must protect long-lived models and custom extensions across upgrades. `2.1.0` establishes formal contract versioning and migration guarantees (full policy in [Compatibility &amp; Migration](/en/developer/compatibility-and-migration)):

- **Custom plugins survive core upgrades**: Device models, data generators, and evaluator plugins now follow explicit contract version rules so compliant team extensions continue running across normal platform upgrades.
- **Historical results remain permanently reproducible**: Completed scenarios, hourly dispatch curves, cash flows, and review records stay sealed read-only and reproducible across upgrades.
- **Smooth migration for existing projects**: Legacy project drafts and official plugins migrate automatically to the latest schema on upgrade or package import, with clear compatibility checks for third-party extensions.

## Try It & Share Feedback

We welcome engineers and researchers to upgrade and keep sending real-world project feedback:

- **Installation &amp; Upgrade Guide**: [Installation &amp; Deployment](/en/getting-started/installation)
- **Live Read-Only Demo** (best viewed on desktop): [demo.pies.maopao.fun](https://demo.pies.maopao.fun/)
- **Source Repository**: [ThermalEng/pIES on GitHub](https://github.com/ThermalEng/pIES)
- **Contact &amp; Feedback**: [pies@team.maopao.fun](mailto:pies@team.maopao.fun)

## Appendix: One-Command Install & 3-Step Migration from `2.0.0`

### One-Command Install (requires Docker &amp; Docker Compose v2)

- **Windows (PowerShell)**:

  ```powershell
  (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
  ```

- **Linux / macOS (Terminal)**:

  ```bash
  curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
  ```

Open `http://localhost:8080` after startup (default admin `admin` / `pies-admin-initial`; first sign-in prompts for a password update).

### 3-Step Lossless Upgrade for `2.0.0` Users

1. **Export from `2.0.0`**: Open each project to preserve, go to **Export** in the left navigation, and click **Export Full Project Package** to save the `.zip` archive (including topology, data, versions, and sealed results).
2. **Install `2.1.0`**: Stop the `2.0.0` containers and launch `2.1.0` using the one-command installer above.
3. **Import into `2.1.0`**: Sign in, click **Import Project Package** on the **Projects** workspace, and select your `.zip` file to restore and auto-migrate the project.

::: info Full-Database Migration & Source Mode
For multi-account team servers migrating the entire database at once, use the built-in `pies-ops` backup and restore CLI; developers who customize source code can continue running source-build mode via the installer flags (see [Installation &amp; Deployment](/en/getting-started/installation)).
:::
