---
title: Public Contracts, File Formats & Versioning Policy
description: "Single-source public contract specification for pIES: semantic HTTP responses, 8-field error envelope, 400/422 & diagnostic taxonomy, numeric/time/unit/YAML rules, complete 14-file contracts/ inventory, size limits, 10 public file formats, and contract evolution policy."
---

# Public Contracts, File Formats &amp; Versioning Policy

::: info Reference Scope &amp; Prerequisites
- **Single Source of Truth**: Every field name, limit, HTTP status rule, and grammar below aligns directly with the public schemas, diagnostic catalogs, and format helpers in `contracts/` (`schemas/`, `diagnostics/`, `public_format.py`).
- **Architecture Context**: Read [**Developer Handbook &amp; System Architecture**](/en/developer/) ([ZH](/zh/developer/)) first if you have not yet reviewed the 4-layer platform isolation model and backend module boundaries.
:::

---

## 1. Single-Source Public Boundary (`contracts/`)

`contracts/` at the repository root is the sole authoritative public format boundary shared across the **pIES Backend**, the **Market Submission Gateway**, and **`pIES-Market`**. `contracts/public_format.py` uses **only the Python standard library and PyYAML**, with zero imports from internal `iesplan` modules.

### HTTP &amp; JSON Response Conventions

- **Encoding &amp; Naming**: UTF-8 `application/json`; all field names and enum values strictly use lowercase `snake_case` across backend and frontend with zero implicit camelCase conversion. External entity IDs are opaque strings (no arithmetic).
- **Semantic Top-Level Wrapper Keys**: Successful JSON responses use **domain-semantic top-level keys**—**generic `{data, meta}` wrappers and bare/wrapped response unions on the same endpoint are prohibited**:
  - Single resource / composite views: `{project, draft, versions}`, `{task, replayed, hint}`, `{result}`, `{report, stored}`;
  - Lists &amp; pagination: `{items, total}` or `{items, next_cursor}`;
  - Actions &amp; empty success: `{ok, ...}`, or HTTP `204 No Content`.

### 8-Field Standard Error Envelope

Every error response conforms strictly to a **fixed 8-field standard error envelope**:

```json
{
  "error": {
    "code": "DATA-DAG-001",
    "message_key": "ies.diag.data.dag_cycle",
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
| **`400`** | **Structurally valid request violating domain/business rules** (insufficient CSV rows, out-of-order steps, generator DAG cycle `DATA-DAG-001`, baseline/horizon mismatch, `CalculationConfig` entity/factor/dataset binding or capability error `TASK-REQ-007`, bound series resolution/point-count mismatch `TASK-REQ-017`) | `*-VAL-*`, `DATA-*`, `TASK-REQ-*`, `PROJ-*` |
| `401` | Unauthenticated, expired session, or isolated token misuse (e.g., MCP token hitting regular REST endpoints) | `AUTH-*` |
| `403` | Authenticated but unauthorized (e.g., default MCP credential attempting compute submission, or remote market call in `local` mode) | `PERM-DENIED-*`, `ECO-MARKET-LOCAL-MODE` |
| `404` | Missing route or resource | `RES-MISS-*`, `API-NF-*`, `ECO-MARKET-ARTIFACT-NOT-FOUND` |
| `409` | State conflict (duplicate name, re-submitting an existing ready `(stable_id, version)`, deleting a dataset referenced by downstream generators or the latest `CalculationConfig`) | `*-CONFLICT-*`, `SYS-STORE-004`, `DATA-DAG-002` |
| `413` | Uploaded file or payload exceeds allowed byte limit | `API-REQ-001` (`ies.error.file_too_large`), `PKG-SIZE-001` |
| **`422`** | **Malformed structure, type mismatch, or JSON Schema / Pydantic failure** (missing required key, unknown core property, out-of-enum value) | `API-REQ-001`, `CONFIG-VAL-001` |
| `500` | Unhandled internal error (request ID and traceback logged server-side only; sanitized envelope returned) | `API-500-001`, `SYS-CFG-001` |

### Diagnostic Code Taxonomy (`<DOMAIN>-<CATEGORY>-<NNN>`)

Core API and service domains span **`API`** (request/wrapper/schema validation), **`PROJ`** (project baseline, draft commands, finance/planning references), **`TASK`** (queueing, snapshot assembly, submission binding &amp; series checks `TASK-REQ-007` / `TASK-REQ-017`, solve failure/infeasibility/timeout/OOM), **`DATA`** (unified device &amp; price data CSVs, timelines, and `DATA-DAG-001` / `002`), **`CONFIG`** (12-field calculation config validation), **`VALID`** (project precheck diagnostics, e.g. `VALID-CONFIG-002` for invalid or dimensionally incompatible calculation bindings), **`OBJ`** (blob storage `OBJ-WRITE-001`, `OBJ-CORRUPT-001`, `OBJ-REF-001`), **`PERM`** (RBAC &amp; MCP compute scope gates), **`AUTH`** (authentication &amp; session state), and **`ECO`** (extension catalog, SVG sanitization, SHA-256 &amp; market compatibility), complemented by **`ASM`**, **`MOD`**, **`EXPR`**, **`RES`**, **`SEC`**, and **`SYS`**.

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
   - **Carbon &amp; dimensionless additions (`v1.12.0`)**: adds **`kgCO2`** (`mass` category, `to_si = 1.0`, aliases `kgco2`, `千克二氧化碳`, `kgCO₂`, `kgCO2e`) for native compound units such as `kgCO2/kWh`, `kgCO2/m³`, `tCO2/MWh`, and `tCO2/GJ`; dimensionless **`%`** (`to_si = 0.01`) and **`1` / `-`** (`to_si = 1.0`) share empty dimensions (`dims == {}`) and satisfy dimensional compatibility checks;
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
| `device-model-1.0.0.schema.json` | `ies.device-model/1.0.0` | Closed schema (`additionalProperties: false`) for self-contained prototypes: 6 categories, `tier`/`tags`, `properties`, `interfaces`, `equations`, optional `asset_origin`/`predefined_interfaces` (`constant` only)/`regional_economics`; legacy `inputs`, single-block `economics`, and bundled `data/*.csv` retired | Authors / Market / Canvas export → `devices` / Gateway / `pIES-Market` |
| `plugin-1.0.0.schema.json` | `ies.algorithm-plugin/1.0.0` | Unified `plugin.yaml` manifest for all 5 plugin kinds: `consumes`/`produces`, `output_contract`, `capabilities`, optional `indicators[]`/`factor_presets[]`/`parameter_presets[]`/`migration`, `runtime.entrypoint`, `parameters_schema` (recursive `unit`/`project_reference`/`factor_reference`/`data_reference`), resources, `tests[].in` (`advanced` and `tests[].input` removed) | Plugin authors → `ecosystem` / `job_runner` / Gateway / `pIES-Market` |
| `calculation-config-1.0.0.schema.json` | `ies.calculation-config/1.0.0` | Exact 12-field calculation config: `generator + solver` XOR `algorithm`, parallel `evaluators[]`, slotted `options`, `precision`, `time_limit_seconds`, `seed` (no bool), `outputs` | Web / MCP / Project Pkg → `configuration` / `CalcSnapshot` |
| `data-generator-input-1.0.0.schema.json` | `ies.data-generator-input/1.0.0` | Read-only `/work/in/context.json` for `data_generator` runs: `target_dataset_id`, `output_csv_dataset_id`, `project_baseline`, `expected_output`, `resolved_references` (`persisted`/`current_batch`) | `backend` scheduler → `data_generator` container |
| `solver-bundle-1.0.0.schema.json` | `ies.solver-bundle/1.0.0` | Decoupled `bundle.yaml` manifest: `bundle{generator, contract}`, `inputs[]` (`input/` relative paths), `outputs[]` (`output/` relative paths, must include `output/primal_solution.json`) | `generator` container → `SolverRuntime` / `solver` container |
| `variable-map-header-1.0.0.schema.json` | `ies.variable-map/1.0.0` | `input/parameters.json` header paired with 0-based `input/parameters.jsonl` NDJSON stream: `objective_scale` (non-zero), `objective_offset`, `column_count`, precision | `generator` container → `backend` subprocess `ResultAdapter` |
| `primal-solution-1.0.0.schema.json` | `ies.primal-solution/1.0.0` | Solver-neutral primal values strictly in **0-based original input column order**, plus `math_status`, `termination_reason`, `best_bound`, `relative_gap`, and `receipt` | `solver` container → `backend` subprocess `ResultAdapter` |
| `engineering-solution-1.0.0.schema.json` | `ies.engineering-solution/1.0.0` | Canonical business-unit solution: `solver_summary` plus (when `has_feasible_solution == true`) required `construction_units`, `series`, `system_series`, optional `metrics` | `ResultAdapter` / `algorithm` → `evaluator` / `results` |
| `financial-evaluation-1.0.0.schema.json` | `ies.financial-evaluation/1.0.0` | Primary financial evaluation output (at most 1 per task): explicit `perspective`, frozen config echo, `cost_items`, `tax_cash` (`income[].assessed`; `.tax` removed), `salvage_recoveries`, `annual_net_flows`, `evaluation` | Financial `evaluator` → `results` / UI / Excel export |
| `evaluation-report-1.0.0.schema.json` | `ies.evaluation-report/1.0.0` | Self-describing evaluator report block (unlimited per task): `title`, `evaluator`, `summary`, `metrics[]`, `charts[]` (`line`/`bar`/`area`/`scatter`), `tables[]`; all display strings accept plain text or `$defs.localized_text` (`{"zh-CN", "en-US"}`) | Custom `evaluator` → `results` / Generic UI renderer / Excel export |
| `market-index-1.0.0.schema.json` | `ies.market-index/1.0.0` | Static `index.json` catalog (`oneOf` `device_model` with `revision` + `device_summary` incl. `supported_regions` / `regional_economics_summary`, vs. 5 plugin kinds with `version` + `consumes`/`produces`, plus optional `indicators` summary on `evaluator`; `compatibility.sdk` removed), `sha256`, `size_bytes` | `pIES-Market` build → Online pIES clients &amp; static catalog |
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

### 2.3 `v1.12.0` Evaluator &amp; Algorithm Binding Extensions and Runtime Materialization

1. **`plugin-1.0.0.schema.json` Top-Level Fields &amp; Recursive Parameter Annotations**:
   - **Optional top-level fields**:
     - `indicators[]` (`kind: "evaluator"` only): static output KPI catalog `{id, label, unit, description?}` (`label` and `description` use `localized_text` `{"zh-CN"?, "en-US"?}`, `unit` must be a pure public unit string; read-only pre-run transparency with no enable toggles or threshold inputs).
     - `factor_presets[]` (`evaluator` / `algorithm` only): built-in reference factor presets `{id, label, carrier?, value, unit, basis?}`, applied via **Copy-on-Pick** value copy.
     - `parameter_presets[]` (`evaluator` / `algorithm` only): built-in parameter presets `{id, label, description?, values}` (`values` MUST validate independently against `parameters_schema` without project-specific entity or dataset IDs; applied via **Copy-on-Pick**).
   - **Recursive `parameters_schema` semantic annotations** (supported across nested `properties`, `items`, `oneOf`/`anyOf`/`allOf`, `$defs`/`definitions`):
     - `unit`: formal pure public unit string on scalar numeric fields (e.g., `kgCO2/kWh`, `kW`).
     - `project_reference` (`evaluator` / `algorithm` only): references an entity in the project assembly—`kind: "device"` (`{"instance_id"}`) or `kind: "device_interface"` (`{"instance_id", "interface"}`)—with optional `allowed_categories` (6 categories), `allowed_asset_origins` (`existing` / `new`), `allowed_interface_types` (5 port types), `allowed_carriers`, `unit_compatible_with`, and `unique_targets`.
     - `factor_reference` (`evaluator` / `algorithm` only): pairs with a sibling `device_interface` property (`port_field`) and accepts a tagged union of constant `{"kind": "constant", "value", "unit"}` or dynamic dataset column `{"kind": "dataset_column", "dataset_id", "column"}`; declares `port_aggregation: "integrate_step" | "sum_step"` (default `"integrate_step"`), `product_unit_compatible_with` (enforcing aggregated-port × factor dimensional parity), and `allowed_modes` (restricted to `data_full` via `$defs.computation_series_mode`—**`data_repeat` and `price_series` retired, `data_raw` forbidden**).
     - `data_reference`: `{"kind": "dataset_column", "unit_compatible_with"?, "allowed_modes"?}`; for any plugin kind other than `data_generator` (which allows `data_raw` / `data_full`), `$defs.no_data_raw_semantics` **strictly forbids `data_raw`** (allowing `data_full` only).
2. **`evaluation-report-1.0.0.schema.json` Bilingual Support &amp; Companion Schema Extensions**:
   - **Localized evaluation reports**: defines `$defs.localized_text` (`{"zh-CN"?: string, "en-US"?: string}`, `minProperties: 1`, `additionalProperties: false`) and `$defs.display_text` (`string | localized_text`) across `title`, `summary`, `metrics[].label`, `charts[].{title, x_label, y_label}`, `charts[].series[].label`, `tables[].title`, `tables[].columns[].label`, and `tables[].rows[][]` text cells, resolved automatically by the frontend Results view and backend Excel export.
   - **Assembly &amp; Market index updates**: The assembly schema at `backend/iesplan/assembly/schema/assembly-1.0.0.schema.json` (`ies.assembly@1.0.0`) adds optional `category` (6-value closed enum: `boundary` / `generation` / `conversion` / `storage` / `load` / `network`) on device instances, copied once during Copy-on-Drop so downstream `project_reference.allowed_categories` checks read project-local data without querying the global library; `contracts/schemas/market-index-1.0.0.schema.json` adds optional `indicators` summaries (`{id, label: {zh_cn?, en_us?}, unit}`) on `evaluator` entries.
3. **Runtime `/work/in/request.json` Injection &amp; Parameter-Series Materialization**:
   - **Automatic `unit_conversions` &amp; `time_axis.step_hours`**: When staging `/work/in/request.json`, the backend automatically injects linear conversion entries into `unit_conversions` covering `parameters`, bound dataset columns, schema `unit`/`unit_compatible_with`/`product_unit_compatible_with`, and `indicators[].unit`, alongside `time_axis.step_hours` (`step_s`, `point_count`, `operation_years`), removing any need for users to type `step_hours` manually.
   - **Materialized parameter series &amp; `param_path` escaping**: Dynamic dataset columns referenced in `evaluators[].parameters` or `options.algorithm` materialize as full-horizon read-only **`/work/in/series/parameters/<slot>.csv`** (`step,value`), indexed in `request.json` under **`series_manifest.parameters[]`** (`slot`, `param_path`, `dataset_id`, `column`, `unit`, `resolution`, `source_mode`, `point_count`, `path`). Here `param_path` joins key segments and 0-based array indices with `.` (e.g., `emission_bindings.0.factor`), escaping literal `.` and `\` inside key names as `\.` and `\\` so a top-level `"peak.rate"` key encodes as `peak\.rate` distinct from nested `peak.rate`.

---

## 3. Public File Formats Quick Reference

| Format Family | Schema &amp; Version | Filename / Extension | Key Engineering Rules &amp; Highlights |
| :--- | :--- | :--- | :--- |
| **1. Device Prototype** | `ies.device-model@1.0.0` | `*.device.yaml` / `*.device.zip` | Pure declarative YAML (zero code); required `category` (6 classes) &amp; optional `tier` (`generic`/`specialized`); 5 port types (`in`/`out`/`bidirectional`/`predefined`/`blind`), optional `properties.<pid>.role` (`sizing`/`technical`/`constant`; all 18 official `r4` `sizing` properties set `valid_range.maximum: null`), 1st-order `[t]`/`[t-1]` equations, optional `asset_origin`/`regional_economics` (legacy single-block `economics` retired), and `constant` or 12-month `monthly` `predefined_interfaces`; bundling `data/*.csv` in `.device.zip` is prohibited; no regional tax rules or runtime paths; integer `revision` only (all 16 official devices at `r4`) |
| **2. Algorithm Plugin Package** | `ies.algorithm-plugin@1.0.0` | `plugin.yaml` + `*.algorithm.zip` | Root-level `plugin.yaml` (no nested root wrapper dir, no `Dockerfile`); declares 5 `kind` values, `consumes`/`produces`, `runtime.entrypoint` argv array, `parameters_schema`, optional `migration`, and offline `tests[].in` (`advanced` and `tests[].input` removed); `data_generator` requires `output_contract` (`source_mode` accepts constant/`{from_param}`/`{from_references}`, and `fixed_columns` accepts `{from_param}` for both column name &amp; unit) and `data_reference` |
| **3. Canonical Step CSVs** | `ies.device-data@1.0.0` | `*.data.csv` | Unified for physical series and energy price columns (retired `ies.price-series` merged here); device-agnostic (no `# device_id`), no BOM, LF newlines, contiguous `step = 0, 1, ...`; declares `# dataset_id`, `# source_mode` (`data_full` / `data_raw`; `data_repeat` retired), `# resolution`, and per-column `# unit.<col>` (currency/rate units such as `CNY/kWh` or `USD/MWh` for prices; negative prices allowed); downloadable per version via `GET /api/projects/{project_id}/datasets/{dataset_id}/versions/{version_no}/download` |
| **4. Project Assembly &amp; Device-Bound Economics** | `ies.assembly@1.0.0` | `*.assembly.yaml` | 4-field immutable `project_baseline`; Copy-on-Drop inline `devices.<id>` (with optional 6-class `category` enum for in-project filtering); predefined bindings permit `constant` / `monthly` (12 calendar-month values, expanded with leap-day alignment) / `data_full` (`data_repeat` retired); strict `asset_origin` dichotomy—**`existing`** (incl. virtual boundaries) permits only unidirectional non-negative `energy_tariffs` (3 pricing kinds: `constant` / `time_series` via `pricing.dataset_version_id` replacing `pricing.ref`, with optional `column`, or `path` in packages / `monthly_tiered`; `monthly_daily` retired, replaced by `ies.data_generator.monthly_tou` → `time_series`) + optional `max_capacity_charge`; **`new`** permits only `construction[]` + hybrid `maintenance[]` (`annual_constant` / `annual_series` / `interface_flow`); supports `connections` &amp; `system_equations` |
| **5. Finance Suite** | `ies.finance-profile@1.0.0` / `ies.finance-overrides@1.0.0` / `ies.effective-finance-config@1.0.0` | `finance_profile.yaml` / `finance_overrides.yaml` / `effective_finance.yaml` | `FinanceProfile` stays regionally generic (cannot reference project device IDs); `FinanceOverrides` applies sparse overrides; deterministically merged into immutable `EffectiveFinanceConfig` (never hand-authored); `tax_categories` split `operating` vs. `capital` (`credit_pool == null` iff `vat_rate == "0"`); optional `amounts`/`cash_movements`/`assets`/`net_cashflows` |
| **6. Calculation Config** | `ies.calculation-config@1.0.0` | `calculation_config.json` | Exact **12 required top-level fields** (`null` explicit where unused); `generator + solver` XOR `algorithm`; `0..N` parallel `evaluators[]`; slotted `options`, `precision`, `time_limit_seconds`, `seed` (no bool), `outputs`; legacy `predictions` removed |
| **7. Planning Config** | Headerless | `planning_config.yaml` (or project pkg) | **No `schema`/`schema_version` document header**; contains `objective` (`sense` + expression, `system.after_tax_npv` for lifecycle after-tax optimization), required `variables`, optional `constraints` (unified into `scalar_relation`, `step_relation`, `amount_relation`; 5 legacy scalar constraint labels retired) and `construction_units` (`mandatory`/`optional`); supports `<instance_id>__construction` financial identifiers |
| **8. Solver Bundle &amp; Solutions** | `ies.solver-bundle@1.0.0` / `ies.variable-map@1.0.0` / `ies.primal-solution@1.0.0` / `ies.engineering-solution@1.0.0` | `bundle.yaml` + `input/` + `output/` | `bundle.yaml` declares safe `input/` &amp; `output/` relative paths; `parameters.json` + `parameters.jsonl` encode 0-based column positions &amp; linear scaling; `primal_solution.json` preserves **0-based original column order**; `ResultAdapter` (or `algorithm`) outputs isomorphic `ies.engineering-solution@1.0.0` |
| **9. Financial &amp; Generic Evaluation** | `ies.financial-evaluation@1.0.0` / `ies.evaluation-report@1.0.0` | `financial_evaluation.json` / `evaluation_report.json` | Max 1 primary financial evaluator per task with explicit `perspective`, `cost_items`, `tax_cash` (`income[].assessed`; `.tax` removed), `salvage_recoveries`, `comparison`, and `evaluation`; unlimited parallel generic evaluators emitting self-describing `metrics`/`charts`/`tables` |
| **10. Offline Project Package** | `ies.project-package` (`format_version: "1.0.0"`) | `*.zip` (root `manifest.json`) | Bundles `project.json`, self-contained `draft.json`/`versions/`, `version_configs/`, `datasets/` (with transitive `generator_recipe.reference_paths` &amp; `provenance.generator_generation.upstream_versions` closure), and read-only `evidence/`; 2-stage proposal + atomic confirm import without requiring target instance device prototypes or `data_generator` plugins pre-installed |

::: tip Pre-Flight Validation Tooling
These exact contract validators power both the Web forms and `/api/mcp` gates. Before importing or submitting packages, validate offline with `validate_device_model`, `validate_plugin_package`, or `pies_market.check_pr`.
:::

---

## 4. Contract Versioning &amp; Evolution Policy

### Current Public Contract Stability Guarantees

1. **Unified `"1.0.0"` Contract Baseline**: All **14 contract assets** in `contracts/schemas/` (**13 JSON Schemas + `platform-semantics-1.0.0.json`**), `messages-1.0.0.json`, `ies.assembly`, `ies.device-data` (retired `ies.price-series` merged here), `ies.finance-*`, `ies.project-package`, and the single-node ops archive `ies.ops-backup` are formally frozen at a single `"1.0.0"` specification with no silent legacy aliases or implicit runtime downgrades (approved early-`2.x` `ADR-0024` cleanup exceptions are documented in the compatibility policy). Incompatible inputs fail explicitly with actionable diagnostic codes and fix hints. See [**Public Contract Compatibility &amp; Data Migration Policy**](/en/developer/compatibility-and-migration) for the full lifecycle and migration rules.
2. **Immutable Historical Sealed Evidence**: Frozen `CalcSnapshot` records and committed `Evidence` packages remain strictly read-only for traceability and are never rewritten or re-solved across upgrades.
3. **Single Active Version Policy &amp; Project Isolation**: Locally installed device prototypes and plugins maintain 1 active version per `(kind, stable_id)`. Existing projects stay insulated because dropped device nodes deep-copy via **Copy-on-Drop**, data generators materialize immutable `DatasetVersion` CSVs, and solver/evaluator plugins pin explicit `<ID>@<version>` identifiers inside frozen snapshots.

### Semantic Versioning (SemVer) Evolution Rules

Public JSON Schemas, external API/MCP envelopes, and archive formats follow strict Semantic Versioning:

- **`MAJOR`**: Breaking structural, semantic, or validation-tightening changes—accompanied by explicit version increments and clear migration guidance;
- **`MINOR`**: Backward-compatible optional field additions or additive enum capabilities;
- **`PATCH`**: Clarifications, tighter regex specifications, or non-breaking bugfixes.

---

## 5. Next Steps

- Review the 4-layer platform boundaries, backend modules, and extension validation workflows: [**Developer Handbook &amp; System Architecture**](/en/developer/) ([ZH](/zh/developer/))
- Review the `v2.0.0` contract freeze, data migration, rollback, and third-party plugin compatibility rules: [**Public Contract Compatibility &amp; Data Migration Policy**](/en/developer/compatibility-and-migration)
- Author and self-test `.device.yaml` prototypes and `.algorithm.zip` plugins: [**Device Models &amp; Zero-SDK Plugins**](/en/developer/models-and-plugins)
- Connect external AI assistants and inspect progressive diagnostic channels: [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
- Check authoritative engineering terms and verbatim UI labels: [**Bilingual Glossary**](/en/reference/glossary)
