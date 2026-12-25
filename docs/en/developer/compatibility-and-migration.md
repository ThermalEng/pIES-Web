---
title: Public Contract Compatibility & Data Migration Policy
description: Authoritative pIES v2.0.0 versioning and migration policy covering semantic versioning, the frozen 1.0.0 baseline for 14 contract assets, tiered data compatibility, pies-ops upgrade/rollback boundaries, and third-party artifact compatibility.
---

# Public Contract Compatibility & Data Migration Policy

::: info Scope &amp; Effective Baseline
This page is the **sole authoritative** specification governing product versioning, public contract freeze boundaries, data upgrade/migration guarantees, and third-party artifact compatibility starting with the **`v2.0.0`** general public release (spec version `1.0.0`). See also [**Extension Architecture &amp; Boundaries**](/en/developer/) and [**Public Contracts &amp; File Formats**](/en/developer/contracts).
:::

---

## 1. Product Semantic Versioning (`MAJOR.MINOR.PATCH`)

| Segment | Trigger | Compatibility Guarantee |
| :--- | :--- | :--- |
| `MAJOR` (e.g., `2.0.0 → 3.0.0`) | ADR-approved breaking public contract change, core architectural overhaul, or retirement of required migration prerequisites | Breaking changes allowed; MUST ship with an explicit upgrade window, retired baseline list, and migration guide |
| `MINOR` (e.g., `2.0.0 → 2.1.0`) | Backward-compatible features, optional fields, new public units, or new built-in device / plugin capabilities | Preserves compatibility for public files, HTTP APIs, editable drafts, frozen evidence, and third-party artifacts within the same major line |
| `PATCH` (e.g., `2.0.0 → 2.0.1`) | Bug fixes, performance improvements, copy corrections, and security hardening | Introduces no new required public fields or breaking behavior changes |

The product version is anchored to package metadata (`backend/pyproject.toml` as the primary product version source, kept synchronized across all workspace subpackages) and remains strictly distinct from file contract `schema_version`, third-party solver software versions (e.g., HiGHS `1.16.1`), and device prototype revisions (e.g., `r4`).

---

## 2. Frozen Public Contract Baseline (`"1.0.0"`)

`v2.0.0` formally freezes all **14 contract assets** under `contracts/schemas/` (**13 public JSON Schemas + 1 platform engineering semantics data file**) at the `schema_version: "1.0.0"` stable baseline:

- **13 Public JSON Schemas (`schema_version: "1.0.0"`)**:
  - **Devices &amp; Data Generation**: `ies.device-model`, `ies.data-generator-input`
  - **Computation &amp; Evaluation**: `ies.calculation-config`, `ies.solver-bundle`, `ies.variable-map` (`variable-map-header-1.0.0.schema.json`), `ies.primal-solution`, `ies.engineering-solution`, `ies.financial-evaluation`, `ies.evaluation-report`
  - **Ecosystem &amp; Market**: `ies.algorithm-plugin`, `ies.market-index`, `ies.market-submission`, `ies.publishers`
- **1 Platform Engineering Semantics Data File (`schema_version: "1.0.0"`)**: `ies.platform-semantics` (`platform-semantics-1.0.0.json`)

Outside `contracts/schemas/`, standalone public file and archive contracts are likewise frozen at the `"1.0.0"` baseline:

- **CSV Time-Series Headers (`# schema` / `# schema_version: 1.0.0`)**: `ies.device-data` (unified for both device time series and energy price columns)
- **Offline Project Package**: `ies.project-package` (manifest uses `format_version: "1.0.0"`)
- **Single-Node Ops Archive**: `ies.ops-backup` (manifest uses `schema_version: "1.0.0"`)

### Evolution Rules Within a Major Line (`2.x`)

- **Permitted**: Adding backward-compatible optional fields, carrying extensions under namespaced `extensions` keys, expanding the public unit vocabulary, or adding read-only response fields / new endpoints.
- **Prohibited**: Removing or renaming frozen required fields, tightening previously valid value domains, altering existing physical unit dimensions or financial bases, or masking invalid input via silent legacy aliases, response unions, or fallback parsing.
- **When `schema_version` Bumps**: Only an ADR-approved breaking contract overhaul bumps the affected `schema_version` to `"2.0.0"` alongside a product MAJOR release. Unknown or incompatible inputs always fail explicitly against the current schema and domain rules.

### Approved `2.x` In-Place Cleanup Exception (`ADR-0024`)

Following the `68e98d8a` precedent that retired `monthly_daily`, `ADR-0024` approves an early-`2.x` in-place cleanup across four legacy contract groups under the `"1.0.0"` baseline to eliminate long-lived dual-track shims:

1. **Deprecated fields in 4 frozen schemas**: remove `tax_cash.income[].tax` from `ies.financial-evaluation` (use `.assessed` only); unify the 5 legacy scalar constraint labels (`load_balance`, `capacity_limit`, `co2_limit`, `annual_purchase_cost_limit`, `ratio`) into `scalar_relation` alongside `step_relation` and `amount_relation`; remove `advanced` (`streaming_bundle`, `binary`) and `tests[].input` (use `tests[].in` only) from `ies.algorithm-plugin`; remove `compatibility.sdk` from `ies.market-index`.
2. **Retire `data_repeat` (B2)**: prohibit `data_repeat` across data generators, device models, CSV headers, and assembly contracts; release migrations append a `data_raw` version to legacy manually uploaded `data_repeat` datasets (keeping historical versions immutable) and auto-create/materialize `ies.data_generator.naive@2.0.0` (`data_full`) bindings for resolvable active draft bindings (including legacy short-cycle price series), falling back to unbinding only when the source cannot be resolved.
3. **Merge `ies.price-series` &amp; replace `pricing.ref` (B3)**: keep `constant` fixed prices and tiered tariffs intact; for `time_series` tariffs, merge `ies.price-series` into `ies.device-data`, replace `pricing.ref` with `pricing.dataset_version_id` (with optional `column`), and automatically migrate legacy `ies.price-series` datasets and in-DB active draft `price_object_id` references into project `ies.device-data` dataset versions.
4. **Remove legacy single-block `economics` and bundled seed CSVs from device prototypes (B9)**: require `regional_economics` and `constant`-only `predefined_interfaces` in device prototype schemas and parsers, prohibit `data/*.csv` in `.device.zip`, auto-wrap locally imported DB prototypes by region/currency in release migrations (without fabricating a region when neither region nor currency can be inferred), and upgrade all 16 official devices to `r4`.

**Unified Migration Boundary (Shared Across DB Upgrades &amp; Offline Project Packages)**: Public release-segment migrations (currently the rolling `next_release` bucket) serve both ① in-place PostgreSQL startup upgrades and ② offline `.pies.zip` project package imports whose `manifest.exporter_version` satisfies `MIN_UPGRADE_FROM <= exporter_version <= current`. Inside the single `confirm_import` database transaction, legacy package contents are restored first, migrated via the exact same release-segment chain, and strictly re-validated against the current contract (rolling back atomically on failure) without maintaining a second compatibility codepath; immutable historical snapshots, project versions, and evidence remain read-only. Packages older than `MIN_UPGRADE_FROM` or newer than the running platform are rejected explicitly at proposal time. Standalone external files (old local CSVs or `.device.yaml` files) remain outside runtime compatibility.

---

## 3. Data Compatibility Tiers & Lifecycle Boundaries

| Data Artifact | Public Release Upgrades (`2.0.0 → later public releases`) | Downgrade &amp; Traceability Semantics |
| :--- | :--- | :--- |
| **PostgreSQL Database Schema** | Forward-only idempotent migrations chained per public release segment (multi-hop upgrades run every intermediate release segment sequentially); fresh empty databases create current tables directly and stamp the active baseline watermark | **No automatic down-migrations**; older code against a newer DB is hard-blocked by `FutureMigrationError`; existing databases older than `MIN_UPGRADE_FROM` (currently `2.0.0`, with unpublished `1.x` scripts retired) fail fast with `UnsupportedUpgradePathError` |
| **Editable Project Drafts, Configs &amp; Datasets** | Remain loadable and editable across releases; when a public contract retires a feature, the release migration converts or flags affected drafts explicitly with a structured migration notice rather than keeping runtime compatibility shims | Snapshot via `pies-ops backup` before upgrades; roll back via `pies-ops rollback` (or `restore` paired with matched images) |
| **Offline Project Packages (`*.zip`)** | Packages whose `exporter_version` satisfies `MIN_UPGRADE_FROM <= exporter_version <= current` restore verbatim inside the single `confirm_import` transaction, automatically chain through the shared release-segment migrations, refresh effective finance snapshots, and re-validate strictly (rolling back on failure) before running plugin instance upgrades | Packages below `MIN_UPGRADE_FROM` or newer than current fail explicitly at proposal time; missing required fields or contract violations fail explicitly without silently dropping data |
| **Immutable Historical Snapshots &amp; Evidence (`CalcSnapshot` / `Evidence` / `ProjectVersion` / Exports)** | Retained read-only forever; migration scripts MUST NEVER mutate historical snapshots or evidence | **Never rewritten from current drafts**; re-solving with newer solvers or plugins is not promised to reproduce bit-identical floating-point values |

### Release-Segment Forward Migration Mechanism (Option A)

- **Public `2.0.0` baseline &amp; single-source prerequisite**: `2.0.0` is the first public baseline; unpublished `1.x` pilot migration scripts are retired (their IDs remain registered in `RETIRED_MIGRATION_VERSIONS`, and live `v2.0.0` databases satisfy the `2.0.0` prerequisite via their terminal sentinel row). `MIN_UPGRADE_FROM` and the ordered release chain live in one single source of truth under `iesplan.migrations`, driving Python guards and exposed via `python -m iesplan.migrations --print-min-upgrade-from` for build and upgrade workflows.
- **Rolling unreleased accumulation &amp; pre-release freeze**: During development, any PR changing database schema, constraints, or persisted JSON/YAML contracts appends an idempotent step to the version-agnostic rolling bucket (`next_release`) without coupling to an undecided next version number. Before tagging a public release, accumulated steps are reviewed, consolidated, frozen into an immutable release module, and the rolling bucket is reset empty (enforced by `python -m iesplan.migrations --verify-release-ready`).
- **Multi-hop safety &amp; preflight checks**: Release migration modules MUST use raw SQL and pure JSON manipulation—never importing evolving domain ORM models—so chaining multiple release segments stays deterministic. Operators and upgrade scripts can run `python -m iesplan.migrations --precheck` (read-only guard, in-flight task drain, and affected-draft notices) before mutating the database, and observe status read-only via the `migrations` block of `GET /api/admin/health`.

---

## 4. Upgrade & Rollback Operational Boundaries

Single-host Docker upgrades, backups, and rollbacks run uniformly through `scripts/pies-ops.sh` (Linux/macOS), `scripts/pies-ops.ps1` (Windows), or the in-app **Settings → System Version &amp; Updates** one-click upgrade entry in prebuilt image mode (see [**Installation &amp; Deployment Guide · Section 4**](/en/getting-started/installation#backup-restore-ops) for full CLI usage):

1. **Mandatory Pre-Upgrade Backup &amp; Pre-Pull Separation**: CLI `pies-ops upgrade` and browser one-click upgrades share the exact same contract—in image mode, target images are pre-pulled online and checked against `min-upgrade-from` before pausing writes, creating a consistent `ies.ops-backup@1.0.0` archive (covering PostgreSQL custom dump, `/data/objects`, `.env` / deploy config, and outer `.sha256`), and tagging rollback images for both application services and ready plugins; when the target image's `fun.maopao.pies.compose-schema` exceeds the local compose schema, browser auto-upgrade refuses to overwrite `docker-compose.yml` and defers to terminal instructions.
2. **Rollback vs. Standalone Restore Boundaries**: Operators MUST NOT roll back application code/images alone against an already migrated database; note also that recovery across database, object storage, and container images is not a single cross-subsystem ACID transaction:
   - **`pies-ops rollback`**: Designed to undo the most recent `pies-ops upgrade`—it restores the matched application and ready plugin images from the `pies-rollback-*` tags saved during upgrade, then runs a single-transaction database restore and replaces `/data/objects` (existing `.env` / deploy config is preserved by default);
   - **`pies-ops restore`**: Restores only the database (single transaction), `/data/objects`, and optional config (overwritten only when `--restore-env` / `-RestoreEnv` is passed) from a given archive and **does not switch application or plugin images** (missing plugin images emit warnings only). When running standalone `restore` across versions, operators MUST switch back to matching application and plugin images separately.
3. **Incremental Official Suite Convergence &amp; All-Project Official Instance Migration**: On startup after upgrade, built-in suite convergence first installs newly introduced official artifacts and upgrades changed active built-in artifacts based on declared `(version/revision, compatibility.pies)` metadata, then automatically upgrades affected official plugin instances across **all non-deleted projects (both `active` and `archived`)** (latest `CalculationConfig` and non-deprecated `datasets.generator_recipe`, never mutating immutable snapshots/evidence) while enforcing three invariants:
   - **Never resurrects** official artifacts explicitly disabled by an administrator;
   - **Never overwrites** non-built-in replacements installed via local upload or online market;
   - **Preserves per-user** device and plugin enablement preferences.

---

## 5. Third-Party Device Prototype & Algorithm Plugin Compatibility

Compatibility is strictly separated into **two decoupled layers**—**Platform ↔ Plugin (per-interface sub-contract handshake)** and **Plugin ↔ Project Instance (instance migration)**:

### 5.1 Platform ↔ Plugin (Independent Sub-Contract Versioning)

- **Three-part compatibility check**: An algorithm plugin is compatible with the running platform if and only if: (1) `compatibility.pies` (host container runtime range, recommended `>=2.0.0,<3.0.0`) matches the running platform version; (2) `plugin.yaml` `schema_version` is in the platform's supported manifest versions; and (3) every declared `consumes` / `produces` sub-contract version is in the platform's supported sub-contract table. Local-only `.device.zip` uploads MAY omit `meta.yaml` per [**Device Models &amp; Plugins**](/en/developer/models-and-plugins).
- **Per-interface evolution &amp; bounded thin wrappers**: Each plugin declares only the 1–2 sub-contracts it directly speaks (e.g., solvers only declare `ies.solver-bundle.mps` → `ies.primal-solution`; financial evaluators only declare `ies.engineering-solution` → `ies.financial-evaluation`). Breaking changes bump only the affected sub-contract's MAJOR version so unrelated plugins remain unaffected; during a transition window, the platform supports at most the current version plus one immediately preceding MAJOR version via a thin boundary wrapper (never multi-generation chained shims).
- **Boundary Rejection vs. Post-Upgrade Inventory Warnings**:
  - **Import / Install / Gate Rejection**: Local uploads (when carrying `meta.yaml` or plugin manifests), online market installs, and task-submission / data-generation gates enforce all three checks and fail immediately with `ECO-COMPAT-001` on mismatch; rejected uploads are never persisted and do not appear on the health page.
  - **Post-Upgrade Inventory Warnings**: `official_suite` on `GET /api/admin/health` returns `{in_sync, synced_pies_version, last_synced_at, disabled_official_ids, incompatible_artifacts}`, where `incompatible_artifacts[]` reports **already-installed artifacts in `ready` state** whose `compatibility.pies` or declared sub-contracts no longer match the running platform (`{id, kind, version, required_pies, actual_pies, reason?, unsupported_contracts?}`; OCI label `fun.maopao.pies.min-upgrade-from` exposes the image's `min_upgrade_from`).
  - **Market index compatibility key**: `meta.yaml` / `index.json` `compatibility` accepts only the required `pies` range (`additionalProperties: false`); sub-contract versions are declared under `plugin.yaml` `consumes` / `produces`.

### 5.2 Plugin ↔ Project Instance (Three-Entry Upgrade Lifecycle)

- **Schema auto-upgrade &amp; container-isolated migration scripts**: Plugin software versions (e.g., `ies.solver.highs@1.16.2`) and device prototype revisions (`r4`) evolve independently. When an instance pins an older version than the installed plugin, it is directly upgradeable if its existing parameters validate against the new plugin's `parameters_schema` and bindings. For breaking parameter changes, a plugin MAY declare an optional `migration: {entrypoint, from_versions}` in `plugin.yaml`, executed strictly inside the **plugin's own isolated Docker container** via `job_runner` using pure JSON-in/JSON-out (never hot-loaded into API/Worker host processes). Missing/non-matching migration scripts, script failures, or older installed plugin versions are reported as incompatible.
- **Three coordinated entry points**:
  1. **Official upgrade**: `bootstrap_official_suite` upgrades official plugins first, then automatically migrates affected official plugin instances across all non-deleted projects (`active` + `archived`).
  2. **Entering a project**: Opening a project calls `GET /api/projects/{id}/plugin-compatibility` to compare all editable instances—silent when compatible; prompts "incompatible, upgrade?" for upgradeable instances (`POST /api/projects/{id}/plugin-compatibility/upgrade`); displays an explicit incompatibility dialog when no applicable migration script or ready plugin exists.
  3. **Importing a project**: Confirming a project package import checks all instances—official plugin instances are upgraded automatically, while non-official instances prompt sequentially one dialog at a time following the project-entry rules.

---

## Related Reading

- [**Public Contracts &amp; File Formats**](/en/developer/contracts): All 14 contract assets, error envelopes, and pure unit grammars
- [**Device Models &amp; Zero-SDK Plugins**](/en/developer/models-and-plugins): Author and test `>=2.0.0,<3.0.0` prototypes and plugins
- [**Installation &amp; Deployment Guide**](/en/getting-started/installation#backup-restore-ops): Full `pies-ops` backup, verify, restore, upgrade, and rollback commands
- [**Chapter 7: Accounts, Administration &amp; Troubleshooting**](/en/user-guide/administration-and-troubleshooting): Read-only `/api/admin/health` observability and official suite convergence
