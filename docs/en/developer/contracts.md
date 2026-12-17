---
title: Public Contracts, File Formats & Versioning Policy (B10)
description: "Single-source public contract specification for pIES: semantic HTTP responses, 8-field error envelope, 400/422 & diagnostic taxonomy, numeric/time/unit/YAML rules, complete 14-file contracts/ inventory, size limits, 10 public file formats, and v2.0.0 versioning policy."
---

# Public Contracts, File Formats &amp; Versioning Policy

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Reference Scope &amp; Prerequisites
- **Single Source of Truth**: Every field name, limit, HTTP status rule, and grammar below is verified directly against `contracts/` (`schemas/`, `diagnostics/`, `public_format.py`) and `manual/developer-guide/zh-CN/` on **`pIES v1.11.0` (PR #156)**.
- **Architecture Context**: Read [**Developer Handbook &amp; System Architecture**](/en/developer/) ([ZH](/zh/developer/)) first if you have not yet reviewed the 4-layer platform isolation model and backend module boundaries.
:::

---

## 1. Single-Source Public Boundary (`contracts/`)

`contracts/` at the repository root is the sole authoritative public format boundary shared across **pIES Backend (`backend/iesplan`)**, the **Stateless Market Submission Gateway (`market_gateway/pies_market_gateway`)**, and **pIES-Market (`market/pies_market` and standalone `ThermalEng/pIES-Market` pinning `contracts.ref`)**. `contracts/public_format.py` uses **only the Python standard library and PyYAML**, with zero imports from `iesplan`.

### HTTP &amp; JSON Response Conventions

- **Encoding &amp; Naming**: UTF-8 `application/json`; all field names and enum values strictly use lowercase `snake_case` across backend and frontend with zero implicit camelCase conversion. External entity IDs are opaque strings (no arithmetic).
- **Semantic Top-Level Wrapper Keys**: Successful JSON responses use **domain-semantic top-level keys**—**generic `{data, meta}` wrappers and bare/wrapped response unions on the same endpoint are prohibited**:
  - Single resource / composite views: `{project, draft, versions, my_role}`, `{task, replayed, hint}`, `{result}`, `{report, stored}`;
  - Lists &amp; pagination: `{items, total}` or `{items, next_cursor}`;
  - Actions &amp; empty success: `{ok, ...}`, or HTTP `204 No Content`.

### 8-Field Standard Error Envelope

Every error response is produced exclusively via `error_envelope()` in `iesplan/core/errors.py` (never hand-assembled literals) and contains **exactly 8 fields**:

```json
{
  "error": {
    "code": "DATA-DAG-001",
    "message_key": "ies.diag.data.dag_cycle_detected",
    "severity": "blocking",
    "blocking": true,
    "params": { "cycle": ["ds_1", "ds_2", "ds_1"] },
    "location": { "object_type": "dataset", "object_id": "2", "field": "generator_recipe" },
    "fix_hint_key": "ies.fix.data.device_data_contract",
    "ref_ids": []
  }
}
```

| Field | Type | Contract Rule |
| :--- | :--- | :--- |
| `code` | `string` | Stable `<DOMAIN>-<CATEGORY>-<NNN>` diagnostic code (immutable once registered) |
| `message_key` | `string` | Key into `contracts/diagnostics/messages-1.0.0.json` (each `message_key` binds to a single `code`) |
| `severity` | `enum` | `blocking` / `error` / `warning` / `info` |
| `blocking` | `boolean` | Orthogonal blocking flag independent of `severity` |
| `params` | `object` | Serializable template interpolation parameters; never leaks stack traces, SQL, host paths, or secrets |
| `location` | `object \| null` | Optional structured locator (`{object_type, object_id, field, row}`) |
| `fix_hint_key` | `string` | Key under `fix_hints` in `messages-1.0.0.json`; fixed to `""` when no hint applies |
| `ref_ids` | `string[]` | Related trace identifiers (`[]` when empty) |

### HTTP Status Codes &amp; The `400` vs. `422` Boundary

| Status | Trigger Boundary | Typical Code Prefixes |
| :--- | :--- | :--- |
| `200` / `201` / `204` | Successful read/mutation, resource creation, or empty-body action | — |
| `202` | Asynchronous task queued (compute solve, full dataset DAG regeneration, or MCP notification) | — |
| **`400`** | **Structurally valid request violating domain/business rules** (insufficient CSV rows, out-of-order steps, generator DAG cycle `DATA-DAG-001`, baseline/horizon mismatch) | `*-VAL-*`, `DATA-*`, `PRICE-CSV-*`, `TASK-REQ-*`, `PROJ-*` |
| `401` | Unauthenticated, expired session, or isolated token misuse (e.g., MCP token hitting regular REST endpoints) | `AUTH-*` |
| `403` | Authenticated but unauthorized (e.g., default MCP credential attempting compute submission, or remote market call in `local` mode) | `PERM-DENIED-*`, `ECO-MARKET-LOCAL-MODE` |
| `404` | Missing route or resource | `RES-MISS-*`, `API-NF-*`, `ECO-MARKET-ARTIFACT-NOT-FOUND` |
| `409` | State conflict (duplicate name, re-submitting an existing ready `(stable_id, version)`, deleting a dataset referenced downstream) | `*-CONFLICT-*`, `SYS-STORE-004`, `DATA-DAG-002` |
| `413` | Uploaded file or payload exceeds allowed byte limit | `API-REQ-001` (`ies.error.file_too_large`), `PKG-SIZE-001` |
| **`422`** | **Malformed structure, type mismatch, or JSON Schema / Pydantic failure** (missing required key, unknown core property, out-of-enum value) | `API-REQ-001`, `CONFIG-VAL-001` |
| `500` | Unhandled internal error (request ID and traceback logged server-side only; sanitized envelope returned) | `API-500-001`, `SYS-CFG-001` |

### Diagnostic Code Taxonomy (`<DOMAIN>-<CATEGORY>-<NNN>`)

Core API and service domains span **`API`** (request/wrapper/schema validation), **`PROJ`** (project baseline, draft commands, finance/planning references), **`TASK`** (queueing, snapshot assembly, solve failure/infeasibility/timeout/OOM), **`DATA`** (device data CSVs, timelines, `DATA-DAG-001`/`002`, and paired `PRICE-CSV`), **`CONFIG`** (12-field calculation config validation), **`OBJ`** (blob storage `OBJ-WRITE-001`, `OBJ-CORRUPT-001`, `OBJ-REF-001`), **`PERM`** (RBAC &amp; MCP compute scope gates), **`AUTH`** (authentication &amp; session state), and **`ECO`** (extension catalog, SVG sanitization, SHA-256 &amp; market compatibility), complemented by **`ASM`**, **`MOD`**, **`EXPR`**, **`RES`**, **`SEC`**, and **`SYS`**.

### Numeric, Time, Pure Unit &amp; YAML 1.2 Grammars

1. **Numbers &amp; Currency**:
   - Exact monetary totals, rates, and `{value, unit}` fixed-point atoms require **decimal fixed-point strings** (forbidding `float`, `NaN`, `Infinity`, `null`, and surrounding whitespace);
   - Continuous physical quantities use **finite JSON numbers** (`check_finite_json` rejects `NaN`/`Inf`/`-Inf` recursively); ratios use normalized `0..1`; counts and years must be JSON integers (no booleans or implicit string-to-int coercion).
2. **Time &amp; Timezone-Free Step Sequences**:
   - HTTP metadata and audit timestamps use **ISO 8601 UTC strings ending in `Z`**;
   - Data CSVs and compute series use **timezone-free contiguous `step = 0, 1, 2, ...` sequences**. Total operating horizon steps are uniquely derived from the immutable 4-field `project_baseline` (`resolution`, `start_year`, `operation_years`, `scenario_mode`) using Gregorian calendar years (including Feb 29 leap days) with zero implicit resampling or interpolation.
3. **Pure Unit String Grammar (`contracts/public_format.py`)**:
   - Trimmed length **`1..64`** characters against `PUBLIC_UNIT_VOCABULARY`;
   - Supports multiplication (`·` or `*`), Chinese scale prefixes (`百`/`千`/`万`/`亿`), and chained division (`a/b/c` normalized to `a/(b·c)`); vocabulary order resolves collisions (`度` maps to energy `kWh` before angle `deg`, `m3` → `m³`, `m2` → `m²`, dimensionless `"1"` or `"-"`);
   - **Parentheses, empty segments, unknown tokens, and embedded numeric prefixes** (e.g., `25 °C` or `0.35元/kWh`) **are rejected**;
   - **Affine temperature rule**: `°C` / `℃` / `C` / `F` are permitted **standalone only**; temperature differences and compound units must use absolute **`K`** (`kW/K` is valid; `kW/°C`, `°C/h`, `kW/F` are rejected).
4. **YAML 1.2 Safe Subset &amp; Archive Safety**:
   - `load_safe_yaml` (`StrictYaml12SafeLoader`) requires UTF-8, LF line endings, 2-space indentation, and **forbids tabs, anchors `&`, aliases `*`, merge keys `<<`, duplicate keys, and multi-document streams**;
   - `validate_safe_svg` enforces UTF-8 XML `<svg>` and rejects `<!DOCTYPE`/`<!ENTITY`, `<script>`, `<foreignObject>`, `on*` event attributes, and `javascript:` / `data:text/html` URIs;
   - `check_archive_entry_name` and `check_relative_path` block absolute paths, backslashes, and `..` ZipSlip traversal.

---

## 2. Complete Inventory of `contracts/`

### 2.1 All 14 Files in `contracts/schemas/` (13 JSON Schemas + Platform Semantics)

| File (`contracts/schemas/`) | `$id` / `schema` Identifier | Contract Role &amp; Key Constraints | Primary Producers → Consumers |
| :--- | :--- | :--- | :--- |
| `device-model-1.0.0.schema.json` | `ies.device-model/1.0.0` | Closed schema (`additionalProperties: false`) for self-contained prototypes: 6 categories, `tier`/`tags`, `properties`, `interfaces`, `equations`, optional `asset_origin`/`predefined_interfaces`/`economics`; legacy `inputs` retired | Authors / Market / Canvas export → `devices` / Gateway / `pIES-Market` |
| `plugin-1.0.0.schema.json` | `ies.algorithm-plugin/1.0.0` | Unified `plugin.yaml` manifest for all 5 plugin kinds: `consumes`/`produces`, `output_contract`, `capabilities`, `runtime.entrypoint` argv array, `parameters_schema`, resources, `tests` | Plugin authors → `ecosystem` / `job_runner` / Gateway / `pIES-Market` |
| `calculation-config-1.0.0.schema.json` | `ies.calculation-config/1.0.0` | Exact 12-field calculation config: `generator + solver` XOR `algorithm`, parallel `evaluators[]`, slotted `options`, `precision`, `time_limit_seconds`, `seed` (no bool), `outputs` | Web / MCP / Project Pkg → `configuration` / `CalcSnapshot` |
| `data-generator-input-1.0.0.schema.json` | `ies.data-generator-input/1.0.0` | Read-only `/work/in/context.json` for `data_generator` runs: `target_dataset_id`, `output_csv_dataset_id`, `project_baseline`, `expected_output`, `resolved_references` (`persisted`/`current_batch`) | `backend` scheduler → `data_generator` container |
| `solver-bundle-1.0.0.schema.json` | `ies.solver-bundle/1.0.0` | Decoupled `bundle.yaml` manifest: `bundle{generator, contract}`, `inputs[]` (`input/` relative paths), `outputs[]` (`output/` relative paths, must include `output/primal_solution.json`) | `generator` container → `SolverRuntime` / `solver` container |
| `variable-map-header-1.0.0.schema.json` | `ies.variable-map/1.0.0` | `input/parameters.json` header paired with 0-based `input/parameters.jsonl` NDJSON stream: `objective_scale` (non-zero), `objective_offset`, `column_count`, precision | `generator` container → `backend` subprocess `ResultAdapter` |
| `primal-solution-1.0.0.schema.json` | `ies.primal-solution/1.0.0` | Solver-neutral primal values strictly in **0-based original input column order**, plus `math_status`, `termination_reason`, `best_bound`, `relative_gap`, and `receipt` | `solver` container → `backend` subprocess `ResultAdapter` |
| `engineering-solution-1.0.0.schema.json` | `ies.engineering-solution/1.0.0` | Canonical business-unit solution: `solver_summary` plus (when `has_feasible_solution == true`) required `construction_units`, `series`, `system_series`, optional `metrics` | `ResultAdapter` / `algorithm` → `evaluator` / `results` |
| `financial-evaluation-1.0.0.schema.json` | `ies.financial-evaluation/1.0.0` | Primary financial evaluation output (at most 1 per task): explicit `perspective`, frozen config echo, `cost_items`, `tax_cash`, `salvage_recoveries`, `annual_net_flows`, `evaluation` | Financial `evaluator` → `results` / UI / Excel export |
| `evaluation-report-1.0.0.schema.json` | `ies.evaluation-report/1.0.0` | Self-describing evaluator report block (unlimited per task): `title`, `evaluator`, `metrics[]`, `charts[]` (`line`/`bar`/`area`/`scatter`), `tables[]` | Custom `evaluator` → `results` / Generic UI renderer |
| `market-index-1.0.0.schema.json` | `ies.market-index/1.0.0` | Static `index.json` catalog (`oneOf` `device_model` with `revision` + extracted `device_summary`, vs. 5 plugin kinds with `version` + `consumes`/`produces`), `sha256`, `size_bytes` | `pIES-Market` build → Online pIES clients &amp; static catalog |
| `market-submission-1.0.0.schema.json` | `ies.market-submission/1.0.0` | Stateless gateway submission payload: `device_model` (`revision`) or plugin (`version`), binding `publisher`, `maintainer_email`, `package_filename`, `sha256` | Submission client / pIES → `market_gateway` |
| `publishers-1.0.0.schema.json` | `ies.publishers/1.0.0` | Publisher namespace registry (`publishers.yaml`) binding publisher prefixes to verified public maintainer emails and `status` (`active`/`suspended`) | `pIES-Market` repo → Gateway / `check_pr` |
| `platform-semantics-1.0.0.json` | `ies.platform-semantics` (`1.0.0`) | Bilingual engineering field-semantics dictionary spanning **5 domains** (`finance`, `planning`, `calculation_config`, `evaluation`, `modeling`), served via **`GET /api/deployment/semantics`** | `contracts/` → Web help popovers &amp; MCP `get_platform_semantics` |

### 2.2 Bilingual Diagnostic Catalog &amp; Payload / Archive Limits

- **Diagnostic Catalog (`contracts/diagnostics/messages-1.0.0.json`)**: `schema: ies.diagnostic-messages` (`schema_version: "1.0.0"`), shared by the frontend i18n layer and `/api/mcp` diagnostic renderer. Provides `messages` (`zh-CN` / `en-US`) and `fix_hints` (`zh-CN` / `en-US` plus optional `agent` guidance), interpolating `{identifier}` placeholders strictly and never returning raw unresolved placeholders.
- **Archive, Media, Tag &amp; Upload Limits** (canonical constants in `contracts/public_format.py`, paired with application-layer upload guards):

| Constant / Guard | Enforced Limit | Owner &amp; Scope |
| :--- | ---: | :--- |
| `MAX_DEVICE_YAML_BYTES` | `2 MiB` (`2,097,152 B`) | Single `.device.yaml` upload limit (`application/ecosystem/device_models.py`) |
| `MAX_DEVICE_ZIP_COMPRESSED_BYTES` | `16 MiB` (`16,777,216 B`) | Compressed `.device.zip` archive cap (`public_format.py`) |
| `MAX_DEVICE_ZIP_UNCOMPRESSED_BYTES` | `64 MiB` (`67,108,864 B`) | Uncompressed `.device.zip` Zip-bomb protection cap (`public_format.py`) |
| `MAX_DEVICE_ZIP_ENTRIES` | `200` entries | Maximum ZIP entries inside `.device.zip` (`public_format.py`) |
| `MAX_PLUGIN_ZIP_COMPRESSED_BYTES` | `50 MiB` (`52,428,800 B`) | Compressed `.algorithm.zip` archive cap (`public_format.py`) |
| `MAX_PLUGIN_ZIP_UNCOMPRESSED_BYTES` | `200 MiB` (`209,715,200 B`) | Uncompressed `.algorithm.zip` Zip-bomb protection cap (`public_format.py`) |
| `MAX_PLUGIN_ZIP_ENTRIES` | `1,000` entries | Maximum ZIP entries inside `.algorithm.zip` (`public_format.py`) |
| `MAX_ARTIFACT_DOC_BYTES` | `256 KiB` (`262,144 B`) | Per-file limit for `README*.md` / `CHANGELOG*.md` inside archives (`public_format.py`) |
| `MAX_ARTIFACT_MEDIA_FILES` / `FILE_BYTES` | `10` files / `1 MiB` each | Maximum media attachments and per-image size inside packages (`public_format.py`) |
| `device_tag_limits()` | `≤ 16` tags, `≤ 32` chars each | Derived directly from `device-model-1.0.0.schema.json` (`public_format.py`) |
| `PUBLIC_UNIT_MAX_LEN` | `64` chars | Trimmed pure unit string length limit (`public_format.py`) |
| `MAX_UPLOAD_BYTES` | `512 MiB` (`536,870,912 B`) | Maximum dataset CSV / MCP payload upload size (`api/datasets.py`) |

---

## 3. Public File Formats Quick Reference

| Format Family | Schema &amp; Version | Filename / Extension | Key Engineering Rules &amp; Highlights |
| :--- | :--- | :--- | :--- |
| **1. Device Prototype** | `ies.device-model@1.0.0` | `*.device.yaml` / `*.device.zip` | Pure declarative YAML (zero code); required `category` (6 classes) &amp; optional `tier` (`generic`/`specialized`); 5 port types (`in`/`out`/`bidirectional`/`predefined`/`blind`), 1st-order `[t]`/`[t-1]` equations, optional `asset_origin`/`economics`/seed CSVs; no regional tax rules or runtime paths; integer `revision` only (no per-device SemVer) |
| **2. Algorithm Plugin Package** | `ies.algorithm-plugin@1.0.0` | `plugin.yaml` + `*.algorithm.zip` | Root-level `plugin.yaml` (no nested root wrapper dir, no `Dockerfile`); declares 5 `kind` values, `consumes`/`produces`, `runtime.entrypoint` argv array, `parameters_schema`, and offline `tests/`; `data_generator` requires `output_contract` and `data_reference` |
| **3. Canonical Step CSVs** | `ies.device-data@1.0.0` / `ies.price-series@1.0.0` | `*.data.csv` / `*.price.csv` | Device-agnostic (no `# device_id`), no BOM, LF newlines, contiguous `step = 0, 1, ...`; `ies.device-data` declares `# dataset_id`, `# source_mode` (`data_repeat`/`data_full`/`data_raw`), `# resolution`, and per-column `# unit.<col>`; `ies.price-series` uses `# schema`/`# schema_version`/`# resolution`/`# unit` with `step,price` columns (negative prices allowed) |
| **4. Project Assembly &amp; Device-Bound Economics** | `ies.assembly@1.0.0` | `*.assembly.yaml` | 4-field immutable `project_baseline`; Copy-on-Drop inline `devices.<id>`; strict `asset_origin` dichotomy—**`existing`** (incl. virtual boundaries) permits only unidirectional non-negative `energy_tariffs` (`constant`/`time_series`/`monthly_daily`/`monthly_tiered`) + optional `max_capacity_charge`; **`new`** permits only `construction[]` + hybrid `maintenance[]` (`annual_constant` / `annual_series` / `interface_flow`); supports `connections` &amp; `system_equations` |
| **5. Finance Suite** | `ies.finance-profile@1.0.0` / `ies.finance-overrides@1.0.0` / `ies.effective-finance-config@1.0.0` | `finance_profile.yaml` / `finance_overrides.yaml` / `effective_finance.yaml` | `FinanceProfile` stays regionally generic (cannot reference project device IDs); `FinanceOverrides` applies sparse overrides; deterministically merged into immutable `EffectiveFinanceConfig` (never hand-authored); `tax_categories` split `operating` vs. `capital` (`credit_pool == null` iff `vat_rate == "0"`); optional `amounts`/`cash_movements`/`assets`/`net_cashflows` |
| **6. Calculation Config** | `ies.calculation-config@1.0.0` | `calculation_config.json` | Exact **12 required top-level fields** (`null` explicit where unused); `generator + solver` XOR `algorithm`; `0..N` parallel `evaluators[]`; slotted `options`, `precision`, `time_limit_seconds`, `seed` (no bool), `outputs`; legacy `predictions` removed |
| **7. Planning Config** | Headerless | `planning_config.yaml` (or project pkg) | **No `schema`/`schema_version` document header**; contains `objective` (`sense` + expression, `system.after_tax_npv` for lifecycle after-tax optimization), required `variables`, optional `constraints` (scalar, `step_relation`, `amount_relation`) and `construction_units` (`mandatory`/`optional`); supports `<instance_id>__construction` financial identifiers |
| **8. Solver Bundle &amp; Solutions** | `ies.solver-bundle@1.0.0` / `ies.variable-map@1.0.0` / `ies.primal-solution@1.0.0` / `ies.engineering-solution@1.0.0` | `bundle.yaml` + `input/` + `output/` | `bundle.yaml` declares safe `input/` &amp; `output/` relative paths; `parameters.json` + `parameters.jsonl` encode 0-based column positions &amp; linear scaling; `primal_solution.json` preserves **0-based original column order**; `ResultAdapter` (or `algorithm`) outputs isomorphic `ies.engineering-solution@1.0.0` |
| **9. Financial &amp; Generic Evaluation** | `ies.financial-evaluation@1.0.0` / `ies.evaluation-report@1.0.0` | `financial_evaluation.json` / `evaluation_report.json` | Max 1 primary financial evaluator per task with explicit `perspective`, `cost_items`, `tax_cash`, `salvage_recoveries`, `comparison`, and `evaluation`; unlimited parallel generic evaluators emitting self-describing `metrics`/`charts`/`tables` |
| **10. Offline Project Package** | `ies.project-package` (`format_version: "1.0.0"`) | `*.zip` (root `manifest.json`) | Bundles `project.json`, self-contained `draft.json`/`versions/`, `version_configs/`, `datasets/` (with transitive `generator_recipe.reference_paths` &amp; `provenance.generator_generation.upstream_versions` closure), and read-only `evidence/`; 2-stage proposal + atomic confirm import without requiring target instance device prototypes or `data_generator` plugins pre-installed |

::: tip Pre-Flight Validation Tooling
These exact contract validators power both the Web forms and `/api/mcp` gates. Before importing or submitting packages, validate offline with `validate_device_model`, `validate_plugin_package`, or `pies_market.check_pr`.
:::

---

## 4. Contract Evolution &amp; `v2.0.0` Compatibility / Migration Policy

### Current `1.x` Pre-Freeze Policy (Active Baseline)

Under Sections 2.2 and 7.8 of the Architecture Constitution, prior to the public **`v2.0.0`** release:

1. **All Proprietary Schemas Pinned to `"1.0.0"`**: All 13 JSON Schemas in `contracts/schemas/`, `platform-semantics-1.0.0.json`, `messages-1.0.0.json`, `ies.assembly`, `ies.device-data`, `ies.price-series`, `ies.finance-*`, and `ies.project-package` use `"1.0.0"` and represent a **single current contract**.
2. **No Multi-Version Compatibility Matrix or Legacy Aliases**: Development updates producers, consumers, official samples, and tests in lockstep. Incompatible drafts or malformed legacy inputs fail explicitly with actionable diagnostics—no runtime auto-downgrades or silent compatibility shims exist.
3. **Sealed Historical Evidence Stays Read-Only**: Frozen `CalcSnapshot` records and committed `Evidence` packages are preserved strictly read-only for traceability and are never rewritten or re-solved under newer schema revisions.
4. **Local Catalog Single Active Version (Plan B)**: Locally installed device prototypes and plugins keep 1 active version per `(kind, stable_id)`; existing projects stay insulated because device nodes deep-copy on canvas drop.

### Planned `v2.0.0` Public Release Policy Framework

Upon reaching the **`v2.0.0`** public release milestone, contract governance transitions to formal external stability guarantees:

- **Strict SemVer Evolution**:
  - **`MAJOR`**: Breaking structural, semantic, or validation-tightening changes—requires an approved Architecture Decision Record (ADR) prior to implementation;
  - **`MINOR`**: Backward-compatible optional field additions or additive enum capabilities;
  - **`PATCH`**: Clarifications, tighter regex documentation, or non-breaking bugfixes.
- **`v2.0.0` Freeze Criteria**: Freeze all public JSON Schemas, `/api/*` and `/api/mcp` external envelopes, `.device.zip` / `.algorithm.zip` packaging rules, and `.zip` project package transfer contracts alongside finalized cross-major compatibility and data migration tooling policies.

<!-- TODO(v2.0.0): V2-03 Finalize public contract boundary freeze and formal cross-version compatibility & data migration policy before v2.0.0 release -->

---

## 5. Next Steps

- Review the 4-layer platform boundaries, 14 backend modules, and Docker test workflows: [**Developer Handbook &amp; System Architecture**](/en/developer/) ([ZH](/zh/developer/))
- Author and self-test `.device.yaml` prototypes and `.algorithm.zip` plugins: [**Device Models &amp; Zero-SDK Plugins**](/en/developer/models-and-plugins)
- Connect external AI assistants and inspect progressive diagnostic channels: [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
- Check remaining pre-release items and terminology alignment: [**v2.0.0 Release Checklist**](/en/reference/v2-checklist) and [**Bilingual Glossary**](/en/reference/glossary)
