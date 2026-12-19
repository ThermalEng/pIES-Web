---
title: "Chapter 7: Accounts, Administration, and Troubleshooting"
description: Manage personal settings, scoped MCP credentials, administrator accounts, Extensions Sources & Approval, read-only Audit Log, offline official plugin upgrades, build_failed re-upload parity, and common troubleshooting.
---

# Chapter 7: Accounts, Administration, and Troubleshooting

::: info Audience & Scope
- **All engineers**: Configure UI locale, theme mode, sign-in password, and personal **MCP Credentials**, and diagnose validation, job execution, or plugin build errors.
- **Administrators**: Manage team accounts, govern **Extensions → Sources & Approval**, inspect the read-only **Audit Log**, and execute server upgrades including offline official plugin updates.
:::

---

## 1. Personal Settings & MCP Credentials

Click **Settings** in the global top navigation to change UI language (`简体中文` / `English`), toggle light/dark appearance, change your password, manage **MCP Credentials**, and view the **About pIES** card at the bottom of the page (displaying the official logo, current version, official website, GitHub source, copyright notice, MPL-2.0 license, and [Trademark & Brand Policy](/en/reference/trademarks)). Changing a password requires your current password plus confirming the new password twice, and requires signing in again.

*(Note: Self-service password reset is not available in the GUI; contact an administrator to reset forgotten passwords.)*

### 1.1 Issuing Scoped MCP Credentials

External Streamable HTTP MCP clients (such as Claude Desktop or Cursor) connect via `/api/mcp`. Under **Settings**, scroll down to the **MCP Credentials** card:

1. **①** Enter a descriptive **Credential name \*** and select an **Expiration** (`30 days`, `90 days`, or `Never expires`).
2. **②** Leave **Allow compute task submission & scheme selection** unchecked initially (recommended for safe read/modeling trials) or check it when explicit compute authorization is needed, then click **Create MCP credential**.
3. **③** Click **Download Official Skill (.zip)** in the card header—or download [**`pies-mcp-workflow.zip`**](/downloads/pies-mcp-workflow.zip) directly here—to give compatible AI clients concise modeling order, Excel cleaning checklists, and plugin authoring guidance (clients without Skill support can still complete every step using `/api/mcp` tools, Prompts, and Resources).

<figure class="pies-figure">
  <img src="/images/en-v2/b12-01-mcp-credentials.png" alt="Settings MCP Credentials card showing callout 1 on credential name and expiration inputs, callout 2 on Allow compute task submission and scheme selection checkbox, and callout 3 on Download Official Skill (.zip) button" />
  <figcaption>Figure 1: Issue a scoped MCP credential under Settings (① name and expiration, ② compute permission toggle, ③ Download Official Skill).</figcaption>
</figure>

### 1.2 One-Time Token Handling, Isolation & Permission Scope

- **One-time plaintext display**: Immediately upon creation, pIES displays the `pies_mcp_` token and a ready-to-copy Streamable HTTP JSON snippet pointing to `/api/mcp`; closing or reloading the page hides the plaintext permanently.
- **Instant revocation & cascade invalidation**: Click **Revoke** on any entry to block subsequent `/api/mcp` calls immediately without killing other valid tokens or already-submitted in-flight tasks; password changes, password resets, or account deactivation invalidate all MCP credentials for that user.
- **Bidirectional isolation & 3-tier scope** (verified live in [MCP Quick Start](/en/ai-mcp/mcp-quick-start)):
  - MCP tokens are accepted **only** on `POST /api/mcp` (rejected with `401` on standard Web REST `/api/*` endpoints), and browser cookies are rejected on `/api/mcp`.
  - **Default credentials**: Allow engineering discovery, project create/clone/archive, dataset creation and pure-payload `step` CSV upload (with `conversion_note` provenance), draft (including device-bound economics), finance/planning/calc config and version authoring, full validation, sealed result inspection, deriving versions via `apply-result`, and static validation plus local-catalog import and diagnostic inspection for device models and algorithm plugins (inheriting `local_upload_requires_approval`, controlled builds, and `--network=none` self-tests).
  - **Compute-authorized credentials**: Additionally allow formal `calc`/`optimization` submission (enforcing mandatory `evaluation` confirmation inputs and recording MCP provenance in snapshots/audit), cancelling/retrying tasks, retrying individual evaluators, and recording `adopt`/`reference` selections.
  - **Never exposed via MCP**: Project deletion, system administration/approvals, password changes, and MCP credential management.

---

## 2. Administrator Operations

Administrator accounts retain full engineer project-ownership capabilities (signing in opens the admin's own **Projects** list to create, import, clone, edit, and run projects; on projects owned by others, admins retain read-only inspection and archive/delete lifecycle control without modifying other users' drafts). Single-account local deployments therefore only need the administrator account and **one** MCP credential while keeping all governance Web-only.

- **Accounts** (**Accounts** in top navigation): View all users and deactivate, reactivate, reset passwords (generating a one-time temporary password and revoking all sessions and MCP tokens), or delete non-built-in accounts (irreversibly deleting owned projects after previewing the affected list—export backups beforehand).
- **Settings** (**Settings** in top navigation): Toggle login-page self-registration, inspect object storage space and object count, and inspect service component health and current product version.
- **Read-Only Admin Health Observability (`GET /api/admin/health`)**: Beyond `liveness`, `readiness`, and object storage capacity, `v2.0.0` exposes two structured diagnostic blocks for upgrades and routine inspection:
  - **`migrations`**: Read-only schema migration status reporting `latest_version`, `applied_count` / `applied_versions`, `pending_versions`, and `unknown_versions` (future migrations unknown to the running binary, aiding downgrade detection);
  - **`official_suite`**: Read-only built-in suite convergence and compatibility status reporting `in_sync`, `synced_pies_version` (e.g., `"2.0.0"`), `last_synced_at`, `disabled_official_ids` (official IDs explicitly disabled by an admin—never resurrected on startup), and `incompatible_artifacts` (already-installed `ready` artifacts no longer compatible with the running platform version).
- **Sources & Approval** (**Extensions → Sources & Approval**, admin-only):
  - Configure extension market mode and upload approval policy: `market_mode` (`local` offline vs. `online` public market) and `local_upload_requires_approval` (controls uniformly across both modes whether non-admin `.device.yaml` / `.device.zip` / `.algorithm.zip` uploads require administrator approval);
  - Configure single-source URLs: `pip_index_url` (used exclusively for plugin builds when set), `market_index_url` (defaults to `https://market.pies.maopao.fun/index.json`), and optional `submission_gateway_url` (defaults to `https://api.pies.maopao.fun`; zero outbound traffic in `local` mode);
  - Process the pending approval queue (approve to trigger controlled build and offline self-test, or reject with reason), disable/uninstall local artifacts, and run best-effort image cleanup (historical snapshots and sealed evidence remain untouched).
- **Audit Log** (**Settings → Audit Log**, admin-only): Read-only inspection of key system change events filtered by action or entity type/ID (inaccessible to standard engineers).
  *(Note: Backup/restore and storage reconciliation run server-side rather than via GUI buttons; see [Installation & Deployment Guide](/en/getting-started/installation).)*

---

## 3. Extensions, Version Upgrades & Ecosystem Troubleshooting

Open **Extensions → My Creations / Drafts** to author device prototypes or upload custom and offline official plugins:

1. **①** Author or edit declarative device YAML (`properties`, `interfaces`, `equations`, default `economics`) in the **Device Package Editor**.
2. **②** Click **Validate** for side-effect-free structural checks, or scroll slightly down to **Upload plugin `.algorithm.zip`** to import custom evaluator/generator/solver packages or upgrade official plugins on offline instances.

<figure class="pies-figure">
  <img src="/images/en-v2/b11-02-extensions-create.png" alt="Extensions My Creations / Drafts tab showing callout 1 on the device package editor and callout 2 on the Validate button above the plugin ZIP upload section" />
  <figcaption>Figure 2: Extensions → My Creations / Drafts workspace (① device package editor, ② Validate button; scroll down to upload <code>.algorithm.zip</code> plugins).</figcaption>
</figure>

### 3.1 `build_failed` Re-Upload Parity & `409` Conflict Rules

::: warning Web UI vs. MCP Re-Upload Parity After `build_failed`
1. **Active `ready` versions never overwrite silently**: Under the **Single Active Version** policy, re-uploading an identical `(kind, stable_id, version/revision)` over an existing `ready` artifact always returns HTTP **`409` Conflict** across both Web UI and MCP.
2. **Re-uploading after `build_failed` differs by channel**: When a plugin stops in **`build_failed`** during container build or offline self-testing and you fix the archive:
   - **MCP `import_plugin_package`** supports **in-place replacement at the exact same `version`**;
   - **Web UI upload** (`Extensions → My Creations / Drafts`) **requires bumping `version`** (e.g., `1.0.0 → 1.0.1`); submitting the same `version` in the Web UI still returns `409` Conflict.
:::

### 3.2 Version Upgrades, `v2.0.0` Incremental Suite Convergence & Offline Fallback

- **Before upgrading containers**: Drain all `queued` / `running` / `cancelling` tasks before running `pies-ops upgrade` or database migrations. Sealed historical evidence stays strictly read-only and is never rewritten. Use `scripts/pies-ops.sh` / `scripts/pies-ops.ps1` for paused backups, rollback image tagging, and `/api/readyz` verification (see [Installation & Deployment Guide · Section 7.2](/en/getting-started/installation#backup-restore-ops)).
- **`v2.0.0` startup incremental official suite convergence**: When starting an upgraded image, pIES inspects `(version/revision, compatibility.pies)` metadata in `/app/official-suite/manifest.json` to install newly added official artifacts and refresh changed active built-in artifacts while enforcing three invariants: **① never resurrects** official artifacts explicitly disabled by an admin (`official_suite.disabled_official_ids`); **② never overwrites** non-built-in local/market replacements; and **③ preserves per-user** enablement preferences. After startup, verify `official_suite.synced_pies_version` and `incompatible_artifacts` on `GET /api/admin/health`.

| Deployment Environment | Official Plugin Upgrade Procedure |
| :--- | :--- |
| **Fresh deploy / `v2.0.0` standard upgrade** | Startup performs automatic official suite bootstrap or incremental convergence (verify `official_suite.in_sync = true` on `/api/admin/health`) |
| **Online existing instance (manual switch)** | Upgrade directly to the target version (e.g., `1.3.1`) inside **Extensions → Market & Installed** |
| **Offline manual upload fallback** | Extract via `docker compose cp backend:/app/official-suite/ies.generator.highs_milp-1.3.1.algorithm.zip ./`, upload under **My Creations / Drafts** (approve under **Sources & Approval** if enabled), wait for `ready`, then re-select the target version in each project's **Calc Config** and save |

- **Build failures & remote market errors**: Inspect build/self-test diagnostics in `/custom`, or ask an admin to check `pip_index_url` and container logs (see [Device Models & Plugins](/en/developer/models-and-plugins) and [Installation & Deployment Guide](/en/getting-started/installation)). Under `online` mode, unreachable `market_index_url` endpoints display explicit errors with **Retry** while keeping locally installed artifacts usable.

---

## 4. Common Runtime Troubleshooting

### Page Fails to Load or Reports Network Errors

Verify network connectivity and click **Retry**. If sign-in or saving hits a network drop, keep the page open, restore connectivity, resubmit, and verify autosave status and canvas state afterward.

### Validation Fails or Task Submission Is Blocked

Check these four areas in order:
1. **System Modeling**: Port wiring closure, predefined data bindings, and `economics` (`asset_origin` and referenced `tax_category` IDs);
2. **Data**: Dataset upload status and whether all Data Generator DAGs are **Up to date** (preventing `TASK-REQ-010`);
3. **Setup**: Explicit saves across **Finance**, **Planning config**, and **Calc Config**;
4. **Validation & Modal**: Resolve all blocking diagnostics on **Validation** and verify construction period, decimal discount rate, and payment ratios summing strictly to `1` (preventing `TASK-REQ-015`).

### Task Stays Queued Long or Shows Running After Host Restart

Refresh task details and ask an administrator to inspect **Service health** in **Settings**—never submit duplicate jobs. Brief network drops resume under the existing attempt once connectivity returns; after a full host or control-plane restart, the server automatically sweeps leftover ephemeral containers and marks interrupted attempts failed so you can click **Retry task** (resuming committed stage checkpoints; mid-solve interruptions restart from the generated bundle) or submit a new run.

### Task Failed, Timed Out, or Exhausted Resources

Follow the diagnostic location in task details:
- **Input or model error**: Fix the reported field in modeling, datasets, or config and submit a new task;
- **Timed out**: Simplify horizon/non-convexities or increase `Time limit (s)` in **Calc Config**, then submit a new task;
- **Resource exhausted (OOM)**: Inspect **Runtime resources (latest stage observation)**, have an admin raise container memory limits, and click **Retry task**;
- **Single evaluator failure**: Your sealed engineering solution is safe—open **Results → Overview** and click **Retry Evaluator**.

### Results Fail to Load or Show Unexpected Empty States

Refresh and verify the selected task and filters first. If expected data still fails to load, send these 4 items to your administrator (**never attach passwords, MCP tokens, or sensitive unredacted data**):

1. Product version and current page name;
2. Project ID and task ID;
3. Exact diagnostic code (e.g., `TASK-REQ-015`), error message, and request trace ID;
4. Reliable reproduction steps.

---

## Next Steps

- One-command deployment, data backup/restore, and service health checks: see [**Installation & Deployment Guide**](/en/getting-started/installation)
- Quick answers across setup, modeling, DAGs, finance, solvers, plugins, and MCP: browse [**Installation & Usage FAQ**](/en/faq/)
- Review platform-wide version terms, units, and explicit hard limits: continue to [**Chapter 8: Concepts, Units, and Current Limits**](/en/user-guide/concepts-and-limits)
