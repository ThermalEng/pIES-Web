---
title: "Chapter 5: Validation and Tasks"
description: Run full preflight project validation, enter required evaluation confirmation parameters with visual absolute/difference baseline selection, freeze immutable calculation snapshots, monitor the unidirectional pipeline, and retry failed tasks or single evaluators.
---

# Chapter 5: Validation and Tasks

::: info Chapter Goal & Prerequisites
- **Goal**: Catch topology, unit, dataset, and tax-rule defects before spending solver runtime; enter required evaluation confirmation inputs (including **Absolute** vs. **Difference Comparison** baseline selection); dispatch immutable snapshot runs; and inspect progress or recover cleanly via task or single-evaluator retries.
- **Prerequisites**: Completed canvas topology and device-bound economics ([Chapter 2: System Modeling](/en/user-guide/system-modeling)), synchronized dataset versions ([Chapter 3: Data Preparation](/en/user-guide/data-preparation)), and saved finance, planning, and calculation configs ([Chapter 4: Calculation Configuration](/en/user-guide/calculation-configuration)).
:::

---

## 1. Run Preflight Project Validation

Before dispatching an optimization run, open **Execution → Validation** to verify the complete project statically:

1. **①** Click **Run validation** in the top-right corner. The preflight engine inspects six areas end-to-end:
   - **Model topology & ports**: Island detection, energy-carrier compatibility, and port wiring (note that all unconnected connectable ports enter the mathematical equations as **zero-flow closed boundaries**—pIES never supplies silent free energy).
   - **Device-bound economics**: Strict `existing` vs. `new` separation and valid `tax_category` references.
   - **Dataset & price bindings**: Step length, time-resolution alignment, and whether **Data Generator DAGs** are up to date.
   - **Regional finance setup**: Consistency across `FinanceProfile` and `FinanceOverrides`.
   - **Planning & calculation configs**: Valid decision-variable bindings, bounded constraint expressions, saved **Calc Config**, and valid entity/port/factor bindings for evaluators and algorithms (if a bound device was deleted, a port changed, or a factor unit/dataset column became incompatible, preflight emits **`VALID-CONFIG-002`** blocking the run and pointing back to [Chapter 4: Calculation Configuration](/en/user-guide/calculation-configuration) to re-select valid devices/ports, compatible units, or non-`data_raw` dataset columns and re-save).
2. **②** Inspect the validation result card. Outcomes are **Passed**, **Warnings**, or **Blocked**. Any blocking diagnostic disables task submission; once **Passed · 0 diagnostics** appears, the project is ready for execution.
   *(Note: Passing validation proves structural and rule completeness; whether a mathematically feasible or optimal solution exists is still determined by the solver during execution.)*
3. **③** Click **Tasks** in the left navigation (or the adjacent shortcut button) to open task scheduling.

<figure class="pies-figure">
  <img src="/images/en-v2/b05-03-validation-pass.png" alt="Project Validation page showing callout 1 on Run validation button, callout 2 on Passed 0 diagnostics card, and callout 3 on Tasks left navigation link" />
  <figcaption>Figure 1: Complete six-part preflight validation (① Run validation, ② confirm 0 blocking diagnostics, ③ open Tasks).</figcaption>
</figure>

---

## 2. Submit Calculation Task & Confirm Evaluation Parameters

After confirming **Calc Config** is saved, open **Tasks** and click **+ Submit task** in the top-right corner to open the submission modal.

::: warning Why are there no silent defaults at task submission?
To prevent unintended financial assumptions, **construction period, discount rate, construction payment ratios, and evaluation comparison mode have no silent defaults** and must be confirmed explicitly (entries autosave into your working draft while composing). For concrete 1-year and 5-year examples, see [Quick Start](/en/getting-started/quick-start) and [Build a Project from Scratch](/en/getting-started/build-from-scratch).
:::

### 2.1 Evaluation Confirmation Inputs

| Modal Field | Input Rule | Engineering Notes & Examples |
| :--- | :--- | :--- |
| **Task type** | **Calculation** (`calc`) or **Optimization** (`optimization`) | Use `calc` for fixed-capacity simulation; use `optimization` to co-optimize sizing and dispatch |
| **Construction period (`K`)** | Non-negative integer years (`0` allowed) | Enter `0` for immediate Year-0 investment or `1+` for multi-year construction schedules |
| **Operating years (`N`)** | Read-only, inherited from the **4-Field Project Baseline** | Locked permanently at project creation; pIES derives total evaluation horizon `E = K + N` automatically |
| **Discount rate** | Decimal within `0..1` | Enter `0.08` for an `8%` discount rate (entering `8` triggers `TASK-REQ-015`) |
| **Construction payment ratios** | JSON array such as `[{"t": 0, "ratio": 1}]` | Integer `t` within `0..K`; all `ratio` entries must sum strictly to `1` |

> **Routine O&M and periodic overhauls**: Routine fixed O&M, throughput-based `interface_flow` variable maintenance, and scheduled replacements (e.g., Year-10/20 cell swaps) live in each `new` device's `economics.maintenance[]` tab under [System Modeling](/en/user-guide/system-modeling) rather than a separate task-submission maintenance list.

### 2.2 Evaluation Comparison Mode (`absolute` vs. `difference`)

The submission form includes a visual switch between standalone evaluation and retrofit comparison:

1. **Absolute (`absolute`, default)**: Evaluates the candidate scheme's standalone after-tax cash flows from construction through end of operation. Ideal for greenfield stations or baseline cost runs (such as a grid-only reference).
2. **Difference (`difference`)**: Designed for retrofit or replacement comparisons (such as grid-only baseline vs. PV + storage). Selecting **Difference** opens:
   - A **completed baseline task dropdown selector** auto-populating a sealed `task_result` reference in the same currency;
   - Required comparability fields: **Service basis** (`service_basis`) and **Confirmed differences** (`differences`).
   - **Independent taxation rule**: Each side is taxed independently under its own frozen tax rules **before** computing `CF_candidate − CF_baseline`—pIES never re-taxes the difference stream.
3. **Advanced JSON comparison mode (optional)**: To use `reference` mode (attaching frozen baseline constants for planning formulas or budget constraints) or manually declared (`declared`) baseline cash flows, edit the comparison JSON directly (contract details: [Public Contracts & File Formats](/en/developer/contracts)):

```json
{
  "mode": "difference",
  "baseline": {
    "kind": "declared",
    "currency": "CNY",
    "evaluation_years": 2,
    "annual_net_flows": ["-100", "60", "60"],
    "facts": {}
  },
  "facts": {},
  "comparability": {
    "service_basis": "Same service demand and economic scope",
    "differences": "Confirmed differences of this alternative"
  }
}
```

### 2.3 Freeze Snapshot & Dispatch Execution

1. **①** Inside the modal, review the task type, configuration revision summary, and every **Evaluation confirmation** input above.
2. **②** Click **Submit task** at the bottom. Upon submission, pIES freezes your current project draft, dataset versions, finance/planning/calculation revisions, and evaluation confirmation into an immutable **calculation snapshot**—subsequent workspace edits never alter submitted runs.

<figure class="pies-figure">
  <img src="/images/en-v2/b05-04-task-submit.png" alt="Submit task modal showing callout 1 on task type, config summary, and evaluation confirmation fields, and callout 2 on the bottom Submit task button" />
  <figcaption>Figure 2: Confirm required evaluation inputs and comparison basis (① review fields, ② freeze snapshot and Submit task).</figcaption>
</figure>

---

## 3. Observing Progress, Status & Runtime Resources

Returning to **Tasks**, click any row in **Task list** to inspect its stage progress, attempt count, snapshot reference, and runtime resource metrics:

1. **①** Click **+ Submit task** anytime to launch sensitivity sweeps or alternative scenarios.
2. **②** Running tasks display a rotating spinner and settle to `100%` upon normal completion (e.g., **Completed / `optimal`**); failed, timed-out, or cancelled tasks stay at the percentage of the stage where execution stopped.
3. **③** Click **View results** on a completed row to jump straight to [Chapter 6: Results and Exports](/en/user-guide/results-and-exports).

<figure class="pies-figure">
  <img src="/images/en-v2/b05-04b-task-completed.png" alt="Tasks list page showing callout 1 on + Submit task button, callout 2 on the Completed optimal task row, and callout 3 on View results shortcut" />
  <figcaption>Figure 3: Track task execution and open sealed outputs (① submit new run, ② completed optimal row, ③ View results).</figcaption>
</figure>

### Runtime Mechanics & Snapshot Restoration

- **Runtime resources (latest stage observation)**: Displays the Worker container's shared memory hard limit, swap limit, and container-lifetime memory peak for operational troubleshooting (shared container observations, not dedicated per-task reservations).
- **Load snapshot to workspace**: Clicking a row only previews frozen inputs without touching your current draft. To resume tuning from a historical run, click **Load snapshot to workspace** in the task detail header to restore its frozen topology, device parameters, dataset references and economics, finance/planning/calc configs, and evaluation parameters verbatim into the workspace.
- **Unidirectional pipeline & technical vs. business status**: Calculation tasks consume deterministic frozen dataset versions (data generators always run upstream in **Data**) and execute in one pass:
  1. **Bundle generation & solve** (`generator` + `solver`, or unified `algorithm`);
  2. **Engineering solution conversion** translating raw solver outputs into physical quantities and dispatch series with engineering units;
  3. **Parallel post-solve evaluation** across `0..N` `evaluators[]`.
  Once core solving succeeds, top-level task outcome reflects the core solve; isolated evaluator failures are recorded explicitly **without invalidating the sealed engineering solution** (infeasible or failed core solves skip post-solve evaluators).

---

## 4. Cancelling, Retrying & Failure Troubleshooting

| Scenario | Recommended Action | How It Works |
| :--- | :--- | :--- |
| **Abort a queued or running job** | Click **Cancel task** in task details | Transitions through **Cancelling**, stops the isolated compute container, and enters **Cancelled** |
| **Invalid input, constraint, or stale dataset** (`TASK-REQ-010` / `TASK-REQ-015`) | Fix the root cause and **submit a new task** | Re-run **Regenerate All** in [Data Preparation](/en/user-guide/data-preparation) for stale generator datasets, or fix ratios summing to `1` |
| **Binding preflight failure (`VALID-CONFIG-002`)** | Open **Calc Config**, rebind valid devices/ports (watch for `(not in draft)`), compatible factor units, or non-`data_raw` dataset columns, and click **Save calculation config** | Deleting or modifying canvas devices, ports, or datasets invalidates existing plugin bindings until re-saved |
| **Dataset deletion blocked (`409 DATA-DAG-002`)** | Remove downstream generator or **Calc Config** factor references (and re-save) before deleting the dataset in **Data** | Datasets referenced by generator recipes or Calc Config are protected from deletion |
| **Core solve interrupted by host reboot / outage** | Click **Retry task** in task details | Reuses the original frozen snapshot and committed stage checkpoints (mid-solve interruptions restart from the generated bundle) |
| **Core solve succeeded, single evaluator failed** | Open **Results → Overview** and click **Retry Evaluator** | Creates an independent retry task that re-runs **only that evaluator** on the sealed engineering solution—without re-running the MILP solver or overriding the project's latest task pointer |
| **`Resource exhausted` (OOM)** | Ask an admin to raise container memory limits, then **Retry task** | Inspect **Runtime resources (latest stage observation)** first to gauge headroom |

---

## Next Steps

- Interpret all four result tabs, tax/depreciation/salvage ledgers, and 21-sheet bilingual Excel exports: continue to [**Chapter 6: Results and Exports**](/en/user-guide/results-and-exports)
- Look up common `TASK-REQ-010`, `TASK-REQ-015`, and convergence troubleshooting answers: consult [**Installation & Usage FAQ**](/en/faq/)
- Walk through verified 1-year and 5-year difference-mode optimizations end-to-end: see [**Quick Start**](/en/getting-started/quick-start) and [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
