---
title: v2.0.0 Release Checklist
description: Tracking items reserved for the upcoming pIES v2.0.0 public release versus the current verified v1.11.0 baseline.
---

# v2.0.0 Release Checklist

This documentation site uses **`v2.0.0`** as the target public release baseline without fabricating undelivered features. Every item that depends on final **`v2.0.0`** release work is tracked below and marked inline in Markdown source files with `<!-- TODO(v2.0.0): ... -->`.

::: info Verification Baseline
All live screenshots, commands, UI paths, and numerical results on this site are verified against the current mainline build (**`pIES v1.11.0` including PR #156**). Pending `v2.0.0` roadmap features are explicitly marked as upcoming rather than claimed as shipped.
:::

## Pre-Release Sign-Off Table

| ID | Affected Docs | Pending Item | Current Documentation Handling | Target Gate |
| :--- | :--- | :--- | :--- | :--- |
| `V2-01` | `B01` / `B03` / `B04` / `B12` | Official `v2.0.0` Git tag, GitHub Release URLs, and production documentation domain | Public copy reserves `v2.0.0`; one-command installer URLs currently point to `master` | Swap on `v2.0.0` tag cut |
| `V2-02` | `B04` | Single-host **one-command consistent backup, restore, and rollback CLI** | Deployment guide documents verified manual backup of PostgreSQL + `data/` objects + `.env`/`pies.toml` | Update once `2.0.0` backup tool ships |
| `V2-03` | `B10` / `B11` | **Frozen public contract boundary** and **formal compatibility / data migration policy** | Contract guide faithfully documents current `1.x` pre-2.0 single-contract policy (`1.0.0` schema markers) | Finalize upon `2.0.0` contract freeze |
| `V2-04` | `B04` | Clean-room fresh machine verification (zero Docker build cache) strictly following deployment guide | Covers verified installer scripts and troubleshooting; pending final clean-room sign-off | `v2.0.0` RC gate |
| `V2-05` | `B09` | Re-running the 1.7.0 25-year PV + battery engineering case under `v1.11.0` contracts with anonymized data and reconciliation tolerances | **Completed & published on `v1.11.0`** (Case 1 / 2A proven optimal with 438,288-step physical residual `≤ 3.03×10⁻⁹ kW` and NPV rel. error `≤ 6.75×10⁻¹⁵`; Case 2B/2C 900 s limit root cause & constructive lower-bound proof transparently documented) | Optional update if future `v2.0.0` solver improvements prove full 25y optimality for Cases 2B/2C |
| `V2-06` | `B13` | Additional FAQ entries collected from external pilot users | Ships with v1 FAQ distilled from internal QA and engineering acceptance runs | Roll forward after external pilot |

<!-- TODO(v2.0.0): Remove or convert this checklist to final v2.0.0 release notes once V2-01..V2-06 are closed -->
