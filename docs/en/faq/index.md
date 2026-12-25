---
title: Installation & Usage FAQ
description: Troubleshooting and usage FAQ for pIES covering installation, sign-in & project baselines, modeling & device-bound economics, data generator DAGs, finance & solver convergence, extensions, and AI MCP integration.
---

# Installation & Usage FAQ

::: info Scope & How to Use This FAQ
This FAQ compiles common troubleshooting solutions across installation, project modeling, data generator DAGs, financial &amp; solver convergence, extensions, and AI (MCP) integration. Each answer maps directly to exact UI labels and diagnostic codes for quick self-service resolution.
:::

---

## 1. Installation, Startup & Upgrades

### Q1: Port `8080` is already in use during startup—how do I change it?

- **Cause**: Another web service or existing container on the host is listening on `8080`.
- **Fix**:
  1. Inspect occupying processes: `ss -tulpn | grep 8080` or `lsof -i :8080` on Linux/macOS; `netstat -ano | findstr 8080` on Windows.
  2. Switch pIES to a free port such as `8081`: re-run `bash scripts/install.sh --port 8081` (Linux/macOS) or `.\scripts\install.ps1 -Port 8081` (Windows), or update `PIES_PORT=8081` and `PIES_APP_URL=http://localhost:8081` in `.env` and run `docker compose up -d`.
  3. Port precedence is strictly: **CLI flag (`--port` / `-Port`) &gt; `PIES_PORT` env var &gt; existing `.env` &gt; default `8080`**.

### Q2: How long does the first installation take before opening the web UI?

- **Cause**: The default **prebuilt multi-arch image mode** pulls ready-made app and `pies-plugin-base` images and typically becomes ready in **30–60 seconds**; when `--source` is passed for a local source build, cold startup pulls base images and compiles the bundled official solver and evaluator plugins in **2–5 minutes**.
- **Fix**: Wait for `/api/readyz` polling (up to `360 s`), or monitor progress with `docker compose logs -f backend job_runner`. Subsequent restarts via `docker compose up -d` complete in seconds.

### Q3: How are official plugins updated when upgrading pIES?

- **Cause & mechanism**: Starting in `v2.0.0`, backend cold startup performs **incremental official suite convergence**—automatically installing newly added official artifacts and refreshing changed active built-in artifacts while **never resurrecting** admin-disabled official artifacts, **never overwriting** non-built-in local/market replacements, and preserving per-user enablement preferences. Administrators can inspect sync results read-only under `official_suite` on `GET /api/admin/health`.
- **Fix**:
  1. Drain all `queued` / `running` / `cancelling` tasks first (historical sealed evidence remains read-only). In **prebuilt image mode (default)**, upgrade in the browser via **Settings → System Version &amp; Updates**, or run `bash scripts/pies-ops.sh upgrade --tag <new-version-tag|latest> --auto-rollback` without Git (Windows: `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 upgrade -Tag <new-version-tag|latest> -AutoRollback`); **source-build deployments** use `--branch master --auto-rollback` (`-Branch master -AutoRollback`). Roll back manually anytime with `bash scripts/pies-ops.sh rollback` (Windows: `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 rollback`).
  2. **Manual or offline fallback**: Online instances can also upgrade inside **Extensions → Market & Installed** (e.g., to `ies.generator.highs_milp@1.4.1`). To extract and upload manually offline:
     ```bash
     docker compose cp backend:/app/official-suite/ies.generator.highs_milp-1.4.1.algorithm.zip ./
     ```
     Import the ZIP under **Extensions → My Creations / Drafts** (approve in **Extensions → Sources & Approval** if approval is enabled), then re-select the new plugin version in each project's **Calc Config** and save.

### Q4: Will moving or renaming the installation directory lose projects or corrupt mounts?

- **Cause**: `docker-compose.yml` pins `name: pies`, but `.env` stores `PIES_JOB_RUNNER_HOST_STAGE_ROOT`, so moving folders while containers are running can leave mismatched bind paths.
- **Fix**: Run `docker compose down` first, move/rename the entire directory (keeping `./data` and `.env` intact), update `PIES_JOB_RUNNER_HOST_STAGE_ROOT` in `.env` (or re-run the one-command installer to auto-sync `.env`), and run `docker compose up -d --build`.

### Q5: How do I back up and restore data safely? Is there a one-command rollback tool?

- **Cause & mechanism**: The web GUI omits backup buttons, and copying only PostgreSQL or only `./data` leaves an inconsistent state.
- **Fix**: `v2.0.0` includes the cross-platform single-node operations CLI **`scripts/pies-ops.sh`** (Linux / macOS) and **`scripts/pies-ops.ps1`** (Windows), providing `backup`, `verify`, `restore` (single-transaction PostgreSQL restore), `upgrade`, and `rollback` (reusing `pies-rollback-*` app and ready plugin image tags) with interoperable `ies.ops-backup@1.0.0` archives. See [Installation & Deployment Guide · Section 4](/en/getting-started/installation#backup-restore-ops) for full commands and `rollback` vs. `restore` boundaries.

---

## 2. Sign-In, Accounts & Project Baseline

### Q6: What is the default administrator password, and why am I forced to change it on first sign-in?

- **Cause**: Fresh cold starts seed account `admin` with default password `pies-admin-initial` (unless overridden via `PIES_DEFAULT_ADMIN_PASSWORD`). First sign-in enforces an immediate password change for security.
- **Fix**: Sign in with `admin` / `pies-admin-initial`, enter a strong new password when prompted, then sign in again using the new password.

### Q7: I forgot my password—why is there no "Forgot password" self-service link?

- **Cause**: Because pIES targets local and private-intranet deployments without mandatory SMTP infrastructure, the GUI omits self-service email password recovery.
- **Fix**: Ask your instance administrator to open **Accounts** and click **Reset password** on your user row. This generates a one-time temporary password, revokes all active sessions and MCP credentials, and prompts you to set a new password upon next sign-in.

### Q8: Why are resolution, start year, and operating years locked after project creation, and why isn't `scenario_mode` in the New Project dialog?

- **Cause**: `resolution`, `start_year`, `operation_years`, and `scenario_mode` form the immutable **4-Field Project Baseline**, governing hourly step counts (including Gregorian leap years), dataset alignment, and financial horizons. The web **New project** dialog sets `scenario_mode = "single"` automatically to keep setup concise (API/MCP `create_project` accepts it explicitly).
- **Fix**: Whenever you need a different time resolution or operating horizon, create a new project (or export and reconfigure under a new baseline).

### Q9: Can one project mix CNY and USD costs with automatic FX conversion?

- **Cause**: Each project locks a **single settlement currency** (`CNY` or `USD`) at creation; automatic intra-project currency conversion is not supported.
- **Fix**: Convert any foreign-currency equipment quotes or tariffs into your project currency at your reference exchange rate before entering them.

### Q10: My browser session expired after 8 hours of inactivity—did my long-running optimization job stop?

- **Cause**: `pies.toml` sets `[session] ttl_minutes = 480` (8 hours) by default, and only active user interactions renew the session (background status polling does not).
- **Fix**: **Your calculation is completely safe.** Compute jobs run asynchronously inside backend queues and isolated containers. Simply sign back in and open **Tasks** or **Results** to inspect progress or sealed outputs.

---

## 3. System Modeling & Device-Bound Economics

### Q11: Why is the `tax_category` dropdown empty inside a device's **Economics** tab?

- **Cause**: Device-bound costs pull VAT rates, depreciation rules, and salvage switches from the project's bound **Regional Tax Profile** (`FinanceProfile`). Newly created projects start with no profile referenced, leaving the dropdown empty.
- **Fix**: Open **Setup → Finance**, select a regional profile (e.g., `cn_sichuan_park_2026`), and click **Reference / switch**. Return to **System Modeling → Economics**, and the `operating` (`power_trade`, `om_service`) and `capital` (`equip_10y`) categories populate immediately.

### Q12: After dropping a Grid Connection (`grid`) node onto the canvas, why are no port tariff forms shown in **Economics**?

- **Cause**: To prevent orphaned tariffs and direction errors, **Economics** lists **only currently wired** unidirectional non-negative ports on the canvas and derives `purchase` vs. `sale` direction directly from port wiring.
- **Fix**: Wire `grid.electricity_import` to a load/bus (or wire a generator's `electric_out` to `grid.electricity_export`) on the **System Modeling** canvas first, then reopen `grid` → **Economics** to configure tariffs and monthly demand charges.

### Q13: If I upgrade or uninstall a device prototype in **Extensions**, will my existing projects break?

- **Cause**: Dragging a prototype onto the canvas triggers **Copy-on-Drop**, deep-cloning parameters, ports, equations, and default economics into an independent project node with no runtime lock on the library catalog.
- **Fix**: **Existing projects stay completely unaffected.** Catalog upgrades, disabling, or uninstallation apply only to newly dropped nodes going forward—never to existing drafts, snapshots, or sealed evidence.

### Q14: Do unconnected device ports receive free energy or discard excess energy automatically?

- **Cause**: pIES enforces strict physical conservation: **all unconnected connectable ports default to zero-flow closed boundaries** with zero free external supply or unlimited sink.
- **Fix**: Wire explicit boundary devices (`grid_connection`, gas supply, or loads) to every port that purchases, exports, or consumes energy.

---

## 4. Data Management & Generator DAG

### Q15: Importing a legacy device package shows `unbound_notices`, or my imported dataset is missing in **Data**—why?

- **Cause**: Starting in `v2.0.0` (official device revision `r4`), `.device.zip` packages no longer ship embedded `data/*.csv` files. When importing legacy data or a `data_raw` CSV whose resolution (e.g., `15min`) differs from the project baseline (`1h`), pIES **never resamples silently**. It imports the CSV into **Data** at its original resolution, leaves the device slot unbound, and shows `unbound_notices`. Moreover, **Data** enables **Hide resolution-mismatched data** by default.
- **Fix**: Uncheck **Hide resolution-mismatched data** (or click **Show all datasets** if the list is empty) in **Data** to inspect the mismatched dataset. Use `ies.data_generator.resample@2.0.0` to resample it to the project resolution and output a `data_full` (`ies.device-data@1.0.0`) dataset—or upload/generate a matching dataset—and bind it under **Physical &amp; Data**.

### Q16: Why cannot I bind a `data_raw` dataset directly to a device port in **System Modeling**?

- **Cause**: `data_raw` is strictly an upstream staging mode for `data_generator` plugins and **cannot bind directly to device ports**, ensuring all solver inputs undergo step alignment and validation.
- **Fix**: In **Data**, click **Generate data series** (e.g., `resample@2.0.0`, `naive@2.0.0`, 12-month typical-day expander `monthly_tou@2.0.0`, or formula synthesizer `formula@1.0.0`), reference the `data_raw` dataset as upstream input, click **Regenerate All** to produce a `data_full` (`ies.device-data@1.0.0`) dataset (legacy `data_repeat` is retired in `v2.0.0`), and bind that output to the device port.

### Q17: Why does saving a generator recipe fail with `400 DATA-DAG-001`, or deleting an old dataset fail with `409 DATA-DAG-002`?

- **Cause**:
  - **`400 DATA-DAG-001`**: Cycle detection found a dependency cycle or self-loop among generator recipes.
  - **`409 DATA-DAG-002`**: Delete protection blocked removal because at least one downstream generator recipe (or a dynamic factor binding in **Calc Config**) still references that dataset.
- **Fix**: For `DATA-DAG-001`, break the circular reference so upstream-to-downstream data flow forms a strict DAG. For `DATA-DAG-002`, update or delete downstream generator recipes (or remove the reference in **Calc Config** as detailed in **Q20**) before deleting the upstream dataset.

### Q18: Why does task submission fail with `400 TASK-REQ-010` (generator dataset not generated or stale)?

- **Cause**: Saving a generator recipe only registers metadata without launching containers. Unexecuted (**Not generated**) or outdated (**Stale**) generator datasets are blocked at submission to ensure reproducibility.
- **Fix**: Open **Data**, click **Regenerate All**, and wait for every generator row to show **Up to date** before submitting the calculation task.

### Q19: Why are `data_repeat` and `monthly_daily` no longer supported in `v2.0.0`, and how do I handle typical-year data and leap year Feb 29?

- **Cause**: `v2.0.0` retired `data_repeat`, `ies.price-series`, and `monthly_daily` in favor of a single-track pipeline: upload raw tables as `data_raw` → expand via data generators → bind full-horizon `data_full` (`ies.device-data@1.0.0`). This eliminates step-alignment ambiguity between non-leap modulo cycles and Gregorian leap years (Feb 29, e.g., 366 days in `2028`).
- **Fix**: Upload typical-day, weekly, 365-day, or 12-month TOU tables as `data_raw` and expand them using official generators (`ies.data_generator.naive@2.0.0`, `ies.data_generator.monthly_tou@2.0.0`, `ies.data_generator.tou_tariff@3.0.0`, `ies.data_generator.seasonal_joint@2.0.0`, `ies.data_generator.resample@2.0.0`) to produce calendar-aligned **`data_full`** datasets covering the full horizon—or upload an exact full-horizon `data_full` CSV directly.

### Q20: Why does deleting a dataset fail with `409 DATA-DAG-002` saying it is referenced by Calc Config?

- **Cause**: When an evaluator or unified algorithm binds a dynamic dataset column in **Calc Config** (such as an hourly grid emission factor column), pIES protects that dataset from deletion (`409 DATA-DAG-002`) so reproducible evaluations cannot break silently.
- **Fix**:
  1. Open **Setup → Calc Config** and expand the evaluator or algorithm parameter row holding the reference;
  2. Switch **Factor source** back to **Constant**, pick another dataset column, or remove that binding row / evaluator;
  3. Click **Save calculation config** to commit a new revision, then return to **Data** and delete the dataset.

---

## 5. Finance, Planning & Solver Convergence

### Q21: Why does the 1-year starter package report negative NPV and `IRR = out_of_domain` vs. `no_solution`?

- **Cause**: Both are mathematically precise financial status tags—never solver bugs:
  - **`out_of_domain`**: Operating inflows are positive (`+116,760.00 CNY` in `campus-pv-gas.zip`), yet 1 year is too short to recover upfront CAPEX (`150,000.00 CNY`), leaving only a negative root (`-22.16%`). pIES restricts IRR searches to `≥ 0`.
  - **`no_solution`**: All net cash flows across the horizon are strictly negative (e.g., `campus-heat-pump.zip` or a grid-only baseline), so no sign change or mathematical IRR root exists.
- **Fix**: For realistic investment studies, set `operation_years` to **10–25 years** at project creation, or run **Difference (`difference`)** evaluation comparing your retrofit candidate against a frozen baseline (see [Build from Scratch](/en/getting-started/build-from-scratch) and [Two Starter Cases](/en/tutorials/basic-cases)).

### Q22: Why does solving become very slow after enabling `monthly_tiered` tariffs?

- **Cause**: Under `monthly_tiered` billing, **decreasing purchase tiers or increasing sale tiers** are **non-convex piecewise-linear** costs, requiring extra binary variables and weakening LP relaxations for generic MILP solvers.
- **Fix**: Prefer convex increasing purchase tiers or TOU (`time_series` bound to `data_full` unified `ies.device-data@1.0.0`; expand 12-month typical-day schedules via `monthly_tou@2.0.0`) tariffs for multi-decade planning. When non-convex tiers are truly required, shorten the horizon or raise `Time limit (s)` in **Calc Config**.

### Q23: Why do storage optimization runs iterate slowly or oscillate with simultaneous valley charging and export?

- **Cause**: Whenever `export_price >= valley_import_price`, LP relaxations can chase synthetic buy-low-sell-immediately arbitrage cycles across grid and storage nodes, inflating branch-and-bound exploration.
- **Fix**: In **System Modeling → Grid Connection → Economics**, keep the export tariff strictly below the lowest valley import tariff (e.g., `0.32 < 0.35 CNY/kWh` in [Build from Scratch](/en/getting-started/build-from-scratch)), or set max export power to `0` / disconnect `electricity_export` if grid feed-in is prohibited.

### Q24: Why does task submission fail with `400 TASK-REQ-015` (evaluation years or payment ratio mismatch)?

- **Cause**: `TASK-REQ-015` indicates an invalid **Evaluation confirmation** input (no silent fallbacks):
  1. `evaluation_years` must equal `construction_period + operation_years` (`E = K + N`);
  2. `operation_years` must match the locked **4-Field Project Baseline**;
  3. `discount_rate` must be a decimal in `[0, 1]` (enter `0.08` for `8%`, not `8`);
  4. `construction_payments` ratios across integer years `t ∈ [0, K]` must sum strictly to `1`;
  5. Under **Difference (`difference`)** comparison, the selected baseline task must be completed in the same currency with a valid financial evaluation.
- **Fix**: Verify each of the five items in the submission modal and resubmit.

### Q25: Why does **Validation** report that **Calc Config** is unsaved on a brand-new project?

- **Cause**: New projects deliberately start with a blank, unsaved **Calc Config** rather than silently guessing solver or precision settings.
- **Fix**: Open **Setup → Calc Config**, select `Mode` (e.g., `planning`), `Generator` (`ies.generator.highs_milp@1.4.1`), `Solver` (`ies.solver.highs@1.16.2`), `Evaluators` (`[ies.evaluator.finance@1.3.1]`), `Precision`, `Time limit (s)`, and `Outputs`, then click **Save calculation config** before running **Validation**.

### Q26: How do I handle timeouts, out-of-memory (OOM) failures, or single-evaluator errors? Can I retry just the evaluator?

- **Fix**: Follow the task diagnostic location:
  - **Timeout**: If a feasible incumbent was found before timeout, you can already review it in **Results** (though global optimality is unproven). Otherwise raise `Time limit (s)` in **Calc Config** (up to `pies.toml` `max_timeout_seconds = 172800`) or simplify horizon/non-convexities and submit a new run.
  - **OOM / `resource_exhausted`**: Check **Runtime resources** in task details, ask an admin to increase Docker host/container memory limits and `pies.toml` caps, then click **Retry task** (resumes committed stage checkpoints; mid-solve interruptions restart from the generated bundle).
  - **Single evaluator failure (`evaluator_retry`)**: Your sealed engineering solution remains intact! Open **Results**, click **Retry Evaluator** on the failed evaluator card, and pIES spawns an independent `evaluator_retry` sub-task reusing the sealed solution without re-running MILP.

### Q27: Why does the final operating year jump in net cash flow, and does salvage still apply when `income_tax.enabled = false`?

- **Cause**: When a capital tax category sets **`salvage_recovery = true`** and its depreciation life exceeds the project operating horizon (e.g., 10-year `equip_10y` straight-line depreciation on a 5-year project), undepreciated book value at horizon end is automatically credited under **Financials & Cash Flows → End-of-horizon salvage recoveries (`salvage_recoveries`)**.
- **Key rule**: **Book depreciation and terminal salvage recovery are strictly independent of `income_tax.enabled`**—disabling corporate income tax skips CIT tax shields and payments only, leaving book salvage recovery intact.

### Q28: How do I fix `VALID-CONFIG-002` (invalid or incompatible device, port, factor unit, or dataset column binding in Calc Config)?

- **Cause**: `VALID-CONFIG-002` reports that an entity, port, or factor binding stored in **Calc Config** is no longer valid or dimensionally compatible against the current project draft and datasets—typically due to one of four issues:
  1. **Deleted or renamed canvas device/port**: A previously bound device was deleted or rewired on the canvas (flagged as `(not in draft)` in the **Calc Config** dropdown);
  2. **Incompatible dimensional product**: The factor unit (or bound dataset column unit) multiplied by the port's aggregated physical quantity does not match the target output dimension (e.g., hourly electricity integration in `kW × h = kWh` requires a compatible factor such as `kgCO2/kWh` or `tCO2/MWh` to produce `kgCO2`);
  3. **Missing column or `data_raw` reference**: A referenced dynamic dataset column changed, or a raw `data_raw` dataset was referenced in YAML;
  4. **Duplicate target**: Two rows in a unique binding list reference the same device or port.
- **Fix**: Open **Setup → Calc Config**, follow the diagnostic's field path to re-select valid canvas devices/ports, choose a dimension-compatible Copy-on-Pick reference factor preset or unit, or select a valid `data_full` dataset column (unified `ies.device-data@1.0.0` carrying both profiles and time-varying prices), click **Save calculation config**, and re-run **Validation**.

### Q29: How do I configure dynamic hourly factors (such as time-varying grid emission factors) for evaluators, and why cannot `data_raw` datasets be selected directly?

- **Why `data_raw` is excluded**: Just like device ports in System Modeling (**Q16**), `data_raw` holds unaligned raw imports intended strictly as upstream staging inputs for Data Generators (`data_generator`). To keep every evaluation step synchronized with the project's calendar and leap-year axis, the **Dataset column** dropdown in **Calc Config** automatically hides `data_raw` and dimensionally incompatible columns, showing only validated `data_full` dataset columns (unified `ies.device-data@1.0.0`; legacy `data_repeat` and `ies.price-series` are retired).
- **Step-by-step setup**:
  1. In **Data**, prepare a `data_full` dataset containing your factor column with a compatible unit (e.g., `kgCO2/kWh` or `tCO2/MWh`); if starting from raw CSV data in `data_raw`, process it through `resample@2.0.0` or `naive@2.0.0` first until it reports **Up to date** and **Good quality**;
  2. Open **Setup → Calc Config**, add or expand a binding-enabled evaluator (such as `ies.evaluator.carbon_reliability@1.3.0`), and click **+ Add item** to select the target port (such as `grid.electricity_import`);
  3. Toggle **Factor source** from **Constant** to **Dataset column**, pick your dynamic factor column from the filtered dropdown, and click **Save calculation config** (see [Chapter 4: Calculation Configuration](/en/user-guide/calculation-configuration)).

---

## 6. Extensions, Custom Models & Plugins

### Q30: Uploading a device or plugin returns `409` conflict—how do I re-upload after a `build_failed` attempt?

- **Cause**: Under pIES's **single active version** rule, uploading the exact same `(kind, stable_id, version/revision)` over an existing `ready` artifact always returns `409` conflict. When a prior plugin submission ends in **`build_failed`**, **MCP `import_plugin_package`** permits same-version in-place replacement, whereas the Web UI upload endpoint still returns `409` on identical versions.
- **Fix**: If an active `ready` version exists, bump `version` or `revision`. If the prior plugin failed (`build_failed`), fix the packaging or dependency issue and either re-submit at the same version via **MCP `import_plugin_package`**, or bump `version` (e.g., `1.0.0 → 1.0.1`) when re-uploading in **Extensions → My Creations / Drafts**.

### Q31: Why does my non-admin upload stay stuck in `pending` without starting a container build?

- **Cause**: Your administrator has enabled `local_upload_requires_approval = true` (which applies uniformly in both `local` and `online` modes). Non-admin local uploads pass static validation and wait in the pending queue until reviewed.
- **Fix**: Ask an administrator to open **Extensions → Sources & Approval** and approve the submission. Only upon approval does the system build the container image and execute the `--network=none` self-test.

### Q32: How do `local` vs. `online` market modes work offline, and how do custom plugins install PyPI packages?

- **Cause**: Administrators configure the orthogonal `market_mode` (`local` vs. `online`) and `pip_index_url` settings in **Extensions → Sources & Approval**:
  - In `local` mode, pIES makes **zero outbound requests** to remote markets;
  - Plugins without `requirements.txt` build strictly with `--network=none` atop `pies-plugin-base` (`numpy`, `highspy==1.16.1`, `pyyaml`);
  - Plugins with `requirements.txt` install dependencies solely via `--index-url <pip_index_url>` when `pip_index_url` is set.
- **Fix**: Keep `market_mode = local` for air-gapped deployments; if plugins require extra Python dependencies, host an internal PyPI mirror and set its URL in **Sources & Approval → `pip_index_url`**.

### Q33: What file size and ZIP archive limits apply to device models and algorithm plugins?

- **Cause**: Both the Web UI and `/api/mcp` enforce identical package size and entry caps:

| Upload Format | Compressed / File Limit | Uncompressed Limit | Max Entries | Packaging Rule |
| :--- | ---: | ---: | ---: | :--- |
| Single `.device.yaml` | `2 MiB` | — | — | Strict YAML 1.2 safe subset |
| `.device.zip` package | `16 MiB` | `64 MiB` | `200` | Device YAML and optional `meta.yaml` (`data/*.csv` prohibited in `v2.0.0`) |
| `.algorithm.zip` package | `50 MiB` | `200 MiB` | `1,000` | **`plugin.yaml` must sit at ZIP root** |

- **Fix**: Avoid wrapping files inside an extra top-level folder when zipping, and strip `.git`, `__pycache__`, or large scratch artifacts before upload (see [Device Models & Plugins](/en/developer/models-and-plugins)).

---

## 7. AI Assistants & MCP Collaboration

### Q34: Why does `GET /api/mcp` return `405 Method Not Allowed` in a browser or `curl`?

- **Cause**: `/api/mcp` is a **stateless Streamable HTTP JSON-RPC 2.0** endpoint that accepts `POST` requests only (`Allow: POST`), returning `405` for `GET` and `DELETE`.
- **Fix**: Configure your Streamable HTTP MCP client with `POST http://<host>:<port>/api/mcp` and header `Authorization: Bearer pies_mcp_<your_token_here>`, or test with a `POST` JSON-RPC `initialize` payload (see [MCP Quick Start](/en/ai-mcp/mcp-quick-start)).

### Q35: Why does calling `/api/projects` with a `pies_mcp_...` token fail with `401` (`AUTH-SESS-001`)?

- **Cause**: pIES enforces strict **bidirectional credential isolation**: MCP tokens work **only** on `POST /api/mcp` and are rejected with `401 AUTH-SESS-001` on standard REST `/api/*` endpoints (conversely, browser session cookies are rejected on `/api/mcp`).
- **Fix**: Route AI operations through `/api/mcp`'s 59 annotated tools (such as `list_projects` and `get_project`) instead of raw REST routes.

### Q36: Why do `submit_task` or `cancel_task` calls over MCP fail with `PERM-DENIED-001`?

- **Cause**: Newly created MCP credentials default to **read & modeling only** (`allow_task_submission = false`), permitting project creation, pure-payload uploads, draft edits, validation, and reading sealed results while blocking compute execution and scheme adoption.
- **Fix**: Issue a new token in **Settings → MCP Credentials** with **Allow compute task submission & scheme selection** checked and update your AI client config. Note that project deletion, `/admin` governance/approvals, password changes, and token management are never exposed via MCP.

### Q37: Can my AI assistant pass a local workstation path (e.g., `C:\data\load.csv`) for the pIES server to read?

- **Cause**: Because pIES runs inside containers, MCP enforces **pure-payload transfer**—no MCP tool accepts server or host filesystem paths.
- **Fix**: Have your local AI client read the CSV, `.device.yaml`, or plugin source on your workstation and send its UTF-8 text, file map, or Base64 bytes inside the MCP tool payload.

### Q38: Why cannot an OAuth-only MCP client connect to `/api/mcp`, and does revoking a token kill running jobs?

- **Cause & Boundary**:
  1. **No dynamic OAuth handshake**: `/api/mcp` uses scoped static Bearer headers (`Authorization: Bearer <token>`) and does not run a dynamic OAuth authorization server. Connect with an MCP client supporting Streamable HTTP + custom `Authorization` headers.
  2. **Revocation vs. in-flight jobs**: Clicking **Revoke** immediately blocks subsequent `/api/mcp` calls with that token, while already-submitted tasks running on frozen snapshots continue to completion. To halt an active calculation, cancel it explicitly on **Tasks**.

---

## Related Reading

- Deploy pIES locally or on a team server: [**Installation & Deployment Guide**](/en/getting-started/installation)
- Complete a 5-minute starter calculation: [**Quick Start: Your First Calculation**](/en/getting-started/quick-start)
- Build a 5-year PV + battery case from scratch: [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
- Author custom devices and zero-SDK plugins: [**Device Models & Plugins**](/en/developer/models-and-plugins)
- Connect external AI assistants over `/api/mcp`: [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
- Review authoritative UI labels and concepts: [**Bilingual Glossary**](/en/reference/glossary)

