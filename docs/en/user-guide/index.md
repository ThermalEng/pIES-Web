---
title: pIES User Manual
description: Official illustrated pIES v2.0.0 User Manual (8 functional reference chapters) for frontline energy, HVAC, electrical, and planning engineers.
---

# pIES User Manual

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info How This Manual Relates to Tutorials &amp; Built-In Help
- **New to pIES and want a guided walkthrough?** Follow the linear onboarding path first: [Installation &amp; Deployment](/en/getting-started/installation) → [Quick Start (5-Minute Run)](/en/getting-started/quick-start) → [Build a Project from Scratch](/en/getting-started/build-from-scratch).
- **Looking up a specific screen, field, or control?** This manual is organized into 8 illustrated reference chapters matching every live screen on **`pIES v1.11.0` (PR #156)** (aligned with **`v2.0.0`**). See the [Bilingual Glossary](/en/reference/glossary) for exact EN–ZH terms.
- **Working in an offline / air-gapped environment?** The pIES container ships a lightweight plain-text **Help Center** (`/help`) for offline rule lookup and AI assistant (MCP) grounding. Annotated screenshots, tutorials, and downloadable cases live here on the online documentation site.
:::

<!-- TODO(v2.0.0): Verify release badges, download links, and checklist sign-off across all User Manual pages upon v2.0.0 tag cut -->

## Workbench Navigation &amp; Session Overview

After signing in, the top global navigation provides cross-project tools, while opening any project reveals four ordered sidebar groups:

| Navigation Level | Group / Entry | Pages &amp; Engineering Role |
| :--- | :--- | :--- |
| **Left Sidebar · Modeling Inputs** | **System Modeling** / **Data** | Assemble multi-energy devices and device-bound economics; upload CSVs or run Data Generator DAGs |
| **Left Sidebar · Setup** | **Calc Config** / **Planning** / **Finance** | Configure regional tax profiles &amp; overrides, optimization objectives/variables/constraints, and compute/evaluator plugins |
| **Left Sidebar · Execution** | **Validation** / **Tasks** | Run full preflight checks; confirm evaluation horizon &amp; discount rate, submit tasks, and monitor progress |
| **Left Sidebar · Outputs** | **Results** / **Versions** / **Export** | Inspect optimality proof, cash flows &amp; hourly curves; freeze/restore versions; export Excel &amp; `.zip` packages |
| **Top Global Bar** | **Project Workspace** / **Extensions** / **Accounts** / **Settings** / **Help Center** | **Extensions** (`/custom`) manages local drafts and market catalog; admins see **Accounts** and **Audit logs**; **Help Center** serves offline bilingual references |

- **Sessions &amp; preferences**: Both the login screen and top bar offer `中文 / EN` and Light/Dark toggles (stored locally in the browser). Multiple windows can stay signed in independently; idle sessions expire after **8 hours** without real interaction, while **submitted background compute tasks continue unaffected**. Changing a password or disabling an account invalidates all existing sessions.

<figure class="pies-figure">
  <img src="/images/diagrams/pies-workflow-en.svg" alt="pIES 6-step engineering workflow diagram: Project Creation and 4-Field Baseline, System Modeling, Data DAG, Calculation and Finance Setup, Validation and Isolated Solve, and Results and Exports" />
  <figcaption>Figure 1: Standard 6-step pIES engineering workflow—from locked 4-field baseline to sealed evidence exports.</figcaption>
</figure>

## Chapter Navigation (Chapters 1–8)

| Chapter | Topic | Core Tasks &amp; Engineering Outcomes |
| :--- | :--- | :--- |
| Chapter 1 | [Projects and Access](/en/user-guide/projects-and-access) | Project filtering, archiving &amp; deletion, lightweight cloning, `.zip` package sharing, and immutable version restore |
| Chapter 2 | [System Modeling](/en/user-guide/system-modeling) | Device Palette &amp; Copy-on-Drop, unlocking ports/equations, device-bound economics (`existing` / `new`), Extensions, and wiring rules |
| Chapter 3 | [Data Preparation](/en/user-guide/data-preparation) | Data Generator DAGs &amp; topological regeneration, canonical step CSV uploads, modeling bindings, and profile inspection |
| Chapter 4 | [Calculation Configuration](/en/user-guide/calculation-configuration) | Regional Tax Profiles &amp; Project Overrides, planning objective/variables/named constraints, and 12-field Calc Config with parallel evaluators |
| Chapter 5 | [Validation and Tasks](/en/user-guide/validation-and-tasks) | Full project preflight validation, evaluation confirmation, absolute vs. difference mode, task submission, and queue diagnostics |
| Chapter 6 | [Results and Exports](/en/user-guide/results-and-exports) | Interpreting solver optimality, after-tax cash flows, self-describing evaluator reports, dispatch curves, Apply scheme, and Excel exports |
| Chapter 7 | [Accounts, Administration, and Troubleshooting](/en/user-guide/administration-and-troubleshooting) | Personal settings, admin account management, extension sources &amp; approval, read-only audit logs, upgrades, and troubleshooting |
| Chapter 8 | [Concepts, Units, and Current Limits](/en/user-guide/concepts-and-limits) | Core versioning policies, pure unit &amp; timezone-free step axis rules, and explicit current system boundaries |

## Companion Tutorials & Quick Links

- **Deployment & Onboarding**: [Installation & Deployment](/en/getting-started/installation) · [Quick Start (5-Minute Run)](/en/getting-started/quick-start) · [Build a Project from Scratch (5-Year PV + Storage)](/en/getting-started/build-from-scratch)
- **Cases, Extensions & AI**: [Two Starter Case Tutorials](/en/tutorials/basic-cases) · [Device Models & Plugins](/en/developer/models-and-plugins) · [MCP Quick Start](/en/ai-mcp/mcp-quick-start)
- **Reference & Support**: [Installation & Usage FAQ](/en/faq/) · [Bilingual Glossary](/en/reference/glossary) · [v2.0.0 Release Checklist](/en/reference/v2-checklist) · [Documentation Home](/en/)
