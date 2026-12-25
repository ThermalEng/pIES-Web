---
title: Extension Architecture & System Boundaries
description: "pIES ecosystem extension & architecture overview: core invariants, 4-layer platform boundaries, backend module orientation, contract-driven UI conventions, and extension validation."
---

# Extension Architecture &amp; System Boundaries

::: info Scope: Ecosystem Extensions vs. Core Source Contributions
- **This online Developer section is for ecosystem &amp; extension authors**: understand pIES execution isolation, public contracts, and system boundaries to build custom device prototypes (`.device.yaml`), zero-SDK algorithm plugins (`.algorithm.zip`), or external integrations and AI workflows (MCP).
- **Contributing to pIES core source code?** If you are working on pIES backend or frontend internals, refer to the developer documentation inside the [ThermalEng/pIES](https://github.com/ThermalEng/pIES) repository.
- **Companion References**: See [**Public Contracts &amp; File Formats**](/en/developer/contracts) ([ZH](/zh/developer/contracts)) for the 14 contract assets (13 JSON Schemas + 1 platform engineering semantics file) and file specs, [**Public Contract Compatibility &amp; Data Migration Policy**](/en/developer/compatibility-and-migration) for the `v2.0.0` freeze baseline and upgrade rules, or start building right away with [**Device Models &amp; Zero-SDK Plugins**](/en/developer/models-and-plugins).
:::

---

## 1. Core Architectural Principles &amp; System Invariants

pIES is designed around a strict separation of concerns: **backend services and declarative documents own business semantics exclusively, while compute engines and data formats communicate strictly across public boundaries**.

### Seven Non-Negotiable System Invariants

1. **Proportionate Defense for Engineering &amp; Scientific Software**:
   - pIES is designed for single-host, small-team, and trusted-organization low-frequency engineering workflows—not internet-scale high-frequency trading or distributed multi-region HA clusters.
   - State integrity applies to single-module business transactions; cross-resource database and filesystem actions never masquerade as distributed ACID transactions, and unsupported failure modes never fail silently—they fail loudly and let users retry cleanly.
2. **Strict Unidirectional Dependencies (Modeling vs. Evaluation Separation)**:
   - Backend dependency flow is strictly `api / worker → application → domain modules → core`; frontend flow is strictly `app / pages → features → shared`.
   - Modules never import underscore-prefixed private symbols, another module's `repository` / `persistence` / ORM models, or raw object-storage paths across boundaries, keeping public contracts decoupled from internal implementation.
   - **Pure Schema-Driven Rendering &amp; Unidirectional Dependency (`ADR-0022`)**: `ies.device-model` and `ies.assembly` stay strictly technical + financial without carrying downstream evaluator factors (copying only an optional `category` enum onto assembly device instances for in-project filtering). Carbon, reliability, and other evaluation parameters or factor bindings live exclusively in `CalculationConfig` (`evaluators[].parameters` and `options.algorithm`), where `parameters_schema` automatically drives canvas entity/port selectors and constant/dynamic-dataset-column controls with zero hardcoded plugin IDs or indicator IDs in the frontend.
3. **Boundary-Only Validation**:
   - Structural, type, unit-dimension, and domain validation happens exclusively at true external boundaries (HTTP/MCP inputs, CSV/YAML uploads, extension ingestion, assembly gate, and plugin `/work/out` outputs). Internal handoffs trust validated typed objects.
   - Cryptographic checksum verification (`sha256`) occurs **once** before ingesting artifacts downloaded from remote `pIES-Market` (`index.json`); once stored behind an opaque `ObjectId`, databases, snapshots, and runtime handoffs never store, recompute, or re-verify digests.
4. **Zero Private SDK &amp; Zero Control-Plane Hot-Reload**:
   - The web, API, and scheduler control plane never imports or hot-reloads user code. Both built-in stages and third-party plugins run via the same pure-process file contract (`/work/in → /work/out`), launched by `backend` through the `job_runner` proxy inside ephemeral **`--network=none`** containers with zero `iesplan` library code inside plugin images.
5. **Immutable Snapshots &amp; Sealed Evidence**:
   - Submitting a compute task freezes an immutable `CalcSnapshot@1.0.0` (canonical assembly, instance mathematical contributions, materialized datasets, effective finance snapshot, 12-field calculation config, and evaluation confirmation). Running tasks and retries read only the snapshot, insulated from ongoing draft edits.
   - Completed runs commit append-only **Sealed Evidence**, serving as the sole authoritative source for UI results, Excel exports, and AI reports. Historical evidence is never recomputed or rewritten against newer drafts.
6. **Single Active Version Policy, Copy-on-Drop &amp; Copy-on-Pick Isolation**:
   - The local catalog maintains exactly **1 active version** per `(kind, stable_id)`—no multi-version coexistence matrix or runtime migration dispatcher.
   - **Device prototypes** deep-copy into self-contained project nodes via **Copy-on-Drop**, ensuring catalog upgrades or uninstalls never lock or break existing projects. **Data generators** materialize immutable `DatasetVersion` CSVs, while **solver/evaluator plugins** are pinned by exact `<ID>@<version>` inside `CalculationConfig` and frozen into `CalcSnapshot`. Picking built-in plugin **`factor_presets` / `parameter_presets`** applies strict **Copy-on-Pick** value copying—writing concrete values and units directly into `CalculationConfig` with zero runtime preset back-references—so historical project reproducibility stays unaffected by plugin upgrades.
7. **Dual Authoritative Unit-Conversion Boundaries**:
   - **Forward conversion**: Platform input flattening and `GeneratorProvider` convert business units into internal SI / solver units; stage input staging also populates `/work/in/request.json` `unit_conversions` for parameter, dataset-column, schema-constraint, and `indicators[].unit` values, while save, precheck, and submission gates validate product-dimension compatibility.
   - **Reverse conversion**: The **`backend` bounded-subprocess `ResultAdapter`** (`spawn` streaming) is the **sole boundary** converting 0-based solver primal solutions back into business units (`ies.engineering-solution@1.0.0`). Implicit conversion inside equation parsers, `SolverRuntime`, or business services is strictly forbidden.

<figure class="pies-figure">
  <img src="/images/diagrams/b10-contracts-architecture-en.svg" alt="pIES 4-layer platform architecture and single-source contract boundaries: Entry Adapters (Web SPA REST and External AI MCP), Control Plane and Single-Source Contracts (backend/iesplan and contracts/), Container Execution Boundary (job_runner 7 fixed ops, ephemeral --network=none stage containers, and bounded ResultAdapter subprocess), and Immutable Persistence (PostgreSQL and Managed Object Store)" />
  <figcaption>Figure 1: pIES 4-layer platform architecture &amp; single-source contract boundaries across Entry Adapters, Control Plane, Ephemeral Containers, and Immutable Persistence.</figcaption>
</figure>

---

## 2. Backend Module Responsibility Map &amp; Three Core Chains

The backend (`backend/iesplan/`) is organized along stable domain and infrastructure boundaries. The table below summarizes the core backend modules alongside the immutable `results` domain:

### Core Backend Modules at a Glance

| Module | Code Boundary | Core Responsibility (Owns) | Strictly Out of Scope (Does Not Own) |
| :--- | :--- | :--- | :--- |
| **`bootstrap`** | `backend/iesplan/bootstrap/` | Parses and validates TOML deployment config (`pies.toml`), opens DB/Redis/storage pools, statically discovers &amp; cross-checks providers, aggregates `readyz` | Implementing domain rules, reading private module registries or merging a global singleton, mutating business data on startup |
| **`core`** | `backend/iesplan/core/` | Stateless shared language: `AppError`, stable `Diagnostic` codes &amp; `error_envelope()`, pure unit conversions, contiguous `step` timelines, safe YAML, crypto primitives | Importing any business module, reading env vars, touching DB or object storage, static device/solver registries |
| **`devices`** | `backend/iesplan/devices/` | 5-step validation of self-contained device prototypes (`.device.yaml` / `.device.zip`), 6 engineering categories &amp; `generic`/`specialized` tiers, `DeviceDescriptor` catalog | Project canvas coordinates or instance edits, bus wiring topology, regional tax rules, solver precision options |
| **`modeling`** | `backend/iesplan/modeling/` | Restricted declarative equation lexer/parser, canonical AST (`ies.equation.ast@1.0.0`), dimensional reduction, 1st-order `[t]`/`[t-1]` state checks, solver-agnostic contributions | Reading device catalog or price files, injecting price objectives, launching solvers, branching on device IDs |
| **`assembly`** | `backend/iesplan/assembly/` | 4-stage synchronous validation gate (structure → model/data → graph/system → `existing`/`new` economics &amp; planning), port transitive-closure bus partitioning, issues `ValidatedAssemblyArtifact` | Querying ORM or sessions, choosing `generator`/`solver`/precision, generating solver inputs or commands |
| **`generators`** | `backend/iesplan/computation/generators/` (&amp; `ies.generator.highs_milp`) | Consumes 6 frozen inputs, derives unified bounds, encodes discrete/piecewise tax &amp; tariff logic, converts to SI, deterministically emits `Solver Bundle` + `variable_map` | DB queries, object store I/O, network calls, spawning solver binaries inside `generate`, skipping capability checks |
| **`solver-runtime`** | `backend/iesplan/computation/runtime/` | Validates Bundle manifest &amp; relative paths, executes stage commands in `--network=none` containers via `job_runner`, tracks cancel/timeout/OOM, issues `ExecutionReceipt` | Interpreting assembly semantics, building models, converting units, shell string interpolation, implicit retries |
| **`engines` (`computation`)** | `backend/iesplan/computation/` | Orchestrates data-generator DAG stage inputs, full-horizon `MaterializedSet` &amp; parameter series (`/work/in/series/parameters/*.csv`), `time_axis`/`unit_conversions` injection, `ResultAdapter` bounded `spawn` restoration, and parallel `evaluators[]` execution | Reading HTTP sessions or live drafts, re-verifying unmodified or third-party solver models, failing core runs on evaluator errors |
| **`finance`** | `backend/iesplan/finance/` | Merges `FinanceProfile` + `FinanceOverrides` into immutable `EffectiveFinanceConfig`, lifecycle after-tax cashflows, `tax_categories`, straight-line &amp; schedule depreciation, NPV/IRR evaluation | Runtime lookups into global device library defaults, dynamic profile inheritance, guessing tax categories by device name |
| **`storage`** | `backend/iesplan/storage/` | Opaque `ObjectId`/`ObjectHandle`, chunked streaming I/O, reference manifests (`object_refs`, maintained via `attach`/`detach`), orphan preview &amp; direct cleanup | Understanding project version or dataset semantics, exposing physical filesystem paths to business layers or API |
| **`application`** | `backend/iesplan/application/` | Enforces `ActorContext` authorization &amp; DB `commit`/`rollback` transaction boundaries, orchestrates cross-module use cases (incl. `clone`, `datasets`, `packages`, `application.worker`) | Device equation or financial math, faking distributed cross-resource ACID across PostgreSQL and BlobStore |
| **`api`** | `backend/iesplan/api/` | Pure transport adapter: FastAPI REST routes &amp; in-process stateless Streamable HTTP MCP (`/api/mcp`), isolated auth dependencies, Pydantic DTO validation, semantic wrappers | Importing/querying ORM models, committing transactions in routes, in-process loopback HTTP calls, `{data, meta}` wrappers |
| **`worker`** | `backend/iesplan/worker/` | Single-process async scheduler inside `backend` control plane: claims queued tasks via unique `TaskAttempt`, dispatches 7 fixed `job_runner` ops, persists stage checkpoints | Mounting host Docker socket directly, hot-reloading or `import`ing user source code, bypassing `application.worker` |
| **`persistence`** | Domain `persistence.py`/`tables.py` &amp; `backend/iesplan/migrations/` | Domain-owned ORM schemas, FK/uniqueness constraints, append-only Repository interfaces, and versioned Alembic migrations | Returning lazy-loaded ORM graphs across modules, calling global `commit`/`rollback` inside repositories |

::: tip Immutable Results Module (`results`)
Alongside the modules listed above, `backend/iesplan/results/` owns immutable `EvidencePackage` persistence, rebuildable `evidence_projection` read indexes, single-solution selection markers, and read-only result projections plus localized Excel exports for financial and bilingual self-describing evaluation blocks (`ies.evaluation-report@1.0.0`).
:::

### Three End-to-End Business Chains

- **Editing Chain (Draft Evolution)**: `Web Form / Canvas or MCP Draft Command → Pure Mapper / DTO Validation → application Use Case → Domain Checks → New Draft revision` (single-owner last-write-wins without optimistic concurrency locks).
- **Compute Chain (Frozen Snapshot &amp; Unidirectional Pipeline)**: `Submit → 4-Stage Assembly Gate → Freeze CalcSnapshot@1.0.0 → Create Task / TaskAttempt → Materialize Series → (generator → solver → ResultAdapter Subprocess | algorithm) → [Parallel evaluators[]] → Commit Immutable Evidence`. Once submitted, execution reads only frozen snapshots and is isolated from subsequent draft edits.
- **Traceability Chain (Audit &amp; History)**: `Results View / Excel Export / AI Summary → Evidence → TaskAttempt → Task → CalcSnapshot → Project Version / DatasetVersion / Config Revisions / Plugin Versions &amp; ObjectRef`.

---

## 3. Frontend Architecture &amp; Cohesive Design System

The frontend (`frontend/`) is built with **Vite 5 + React 18 + TypeScript**, `@xyflow/react` for the multi-energy canvas, and `yaml` for safe YAML/JSON-paste editing—with **zero third-party charting libraries** (all engineering and financial charts render via native SVG).

### Directory Layering &amp; Boundary Rules

Frontend imports strictly follow `app / pages → features → shared`:

- **`app`**: Router assembly, global providers, idle-session renewal, and error boundaries (no feature form logic).
- **`pages`**: Route-level workflows composing multiple features (never builds raw backend DTOs or invokes low-level HTTP clients directly).
- **`features`**: Vertical domain slices isolating `ResponseContract`, `RequestContract`, `FrontendModel`, and `FormState`. Pure, unit-tested **`mappers`** handle display-only formatting (`8` ↔ `0.08` percentages and display units) while the backend remains authoritative. Features never import another feature's internal forms or caches.
- **`shared`**: Business-agnostic HTTP client, error-envelope parser, formatting, i18n, and core UI primitives.

### UI Conventions &amp; Contract-Driven Frontend

1. **Bilingual Self-Describing Reports &amp; Visual Conventions**:
   - The pIES workbench supports both light and dark themes; `ies.evaluation-report@1.0.0` supports both plain strings and bilingual `{"zh-CN", "en-US"}` localized objects (covering `title`, `summary`, `metrics[].label`, `charts[]`, and `tables[]` including text cells), so both frontend Results tabs and backend Excel exports render automatically in the active UI or export language (falling back when a locale is omitted) through the platform's native SVG and table components.
   - Energy carriers maintain consistent semantic colors (electricity `#165dcc`, heat `#d9481e`, cooling `#0891b2`, gas `#b4820b`), and financial/engineering table columns enforce `tabular-nums` right alignment so third-party evaluation reports match built-in result views.
2. **Pure Schema-Driven Config Rendering &amp; Single-Source Diagnostics**:
   - **Calc Config** renders pre-run read-only `indicators`, Copy-on-Pick `factor_presets` / `parameter_presets`, canvas `project_reference` (`device` / `device_interface`) selectors, and constant or dynamic-dataset-column `factor_reference` / `data_reference` controls directly from each evaluator or unified algorithm's `parameters_schema`—with **zero hardcoded plugin IDs or indicator IDs** in the frontend.
   - Field definition and engineering-impact popovers read directly from **`GET /api/deployment/semantics`** (backed by `contracts/schemas/platform-semantics-1.0.0.json`), while new-form defaults come from **`GET /api/deployment/defaults`**.
   - All diagnostic and error banners render from **`contracts/diagnostics/messages-1.0.0.json`** using server-provided `code`, `message_key`, `params`, and `fix_hint_key`—never masking failed requests as empty states.
   - Structured forms and full YAML editors (accepting pasted JSON) operate on the same backend documents without silently stripping valid fields.
3. **Static Build-Time Help Center**:
   - Built-in bilingual help content compiles at build time into a read-only static manifest rendered safely via React (no `dangerouslySetInnerHTML`), keeping documentation accessible even when backend services are offline.

---

## 4. Extension Validation &amp; Self-Testing Workflow

pIES validates third-party device prototypes and Zero-SDK plugins through a layered workflow—**local `tests/` fixtures, static preflight validation, and `--network=none` container self-tests**—so authors catch schema, unit, and runtime errors before submitting to `pIES-Market` or uploading to an instance:

| Validation Stage | Command / Entrypoint | What It Verifies |
| :--- | :--- | :--- |
| **Local Offline CLI Run** | `PIES_WORK_IN=tests/minimal/in PIES_WORK_OUT=/tmp/out <entrypoint>` | Runs your plugin CLI locally against bundled `tests/` fixtures and compares `/work/out` against `expected/` (no running pIES server or Docker needed) |
| **Workbench / MCP Preflight** | UI **Validate** button or MCP `validate_device_model` / `validate_plugin_package` | Side-effect-free validation of YAML 1.2 safety, closed JSON Schemas, unit grammar, equation dimensions, safe SVG, and ZIP archive paths |
| **Isolated Container &amp; Market Check** | `python -m pies_market.check_pr --market-root . --docker-selftest --json` | Verifies publisher namespace ownership, static device/plugin schemas, and executes bundled `tests/` inside `--network=none` containers |
| **Instance Build &amp; Offline Self-Test** | Web upload or MCP `import_plugin_package` | After optional admin approval, pIES builds the plugin atop `pies-plugin-base` and re-runs `tests/` inside a `--network=none` sandbox before marking it `ready` |

::: tip Best Practices for Bundled `tests/` Fixtures
Declare at least one deterministic `tests/` fixture (`in/` inputs and `expected/` outputs) inside `plugin.yaml`. Keeping fixtures compact while covering edge cases (such as zero values, defaults, or threshold crossings) makes local and container regression checks fast before packaging.
:::

---

## 5. Next Steps

- Inspect all 14 contract JSON files, HTTP envelopes, unit/time grammars, and file formats: [**Public Contracts &amp; File Formats**](/en/developer/contracts) ([ZH](/zh/developer/contracts))
- Review `v2.0.0` semantic versioning, `"1.0.0"` contract freeze boundaries, data migration, and plugin compatibility rules: [**Public Contract Compatibility &amp; Data Migration Policy**](/en/developer/compatibility-and-migration)
- Author, validate, and publish `.device.yaml` prototypes and `.algorithm.zip` Zero-SDK plugins: [**Device Models &amp; Zero-SDK Plugins**](/en/developer/models-and-plugins)
- Connect external AI assistants via `/api/mcp`: [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
- Review local Docker deployment &amp; backup workflows: [**Installation &amp; Deployment**](/en/getting-started/installation) and [**Bilingual Glossary**](/en/reference/glossary)
