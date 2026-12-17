---
title: Extension Architecture & System Boundaries
description: "pIES ecosystem extension & architecture overview: core invariants, 4-layer platform boundaries, backend module orientation, frontend design system, and Docker-first verification."
---

# Extension Architecture &amp; System Boundaries

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Scope: Ecosystem Extensions vs. Core Source Contributions
- **This online Developer section is for ecosystem &amp; extension authors**: understand pIES execution isolation, public contracts, and system boundaries to build custom device prototypes (`.device.yaml`), zero-SDK algorithm plugins (`.algorithm.zip`), or external integrations and AI workflows (MCP).
- **Contributing to pIES core source code?** The full Architecture Constitution (`ARCHITECTURE_CONSTITUTION.md`), 14 detailed internal backend module specs (`modules/*.md`), and frontend internals are maintained directly alongside the source code in [ThermalEng/pIES `manual/developer-guide/`](https://github.com/ThermalEng/pIES/tree/master/manual/developer-guide).
- **Companion References**: See [**Public Contracts &amp; File Formats**](/en/developer/contracts) ([ZH](/zh/developer/contracts)) for the 14 JSON Schemas and file specs, or start building right away with [**Device Models &amp; Zero-SDK Plugins**](/en/developer/models-and-plugins).
:::

---

## 1. Architecture Constitution &amp; Core Invariants

All design, implementation, and code review in pIES is governed by **`manual/developer-guide/zh-CN/ARCHITECTURE_CONSTITUTION.md`** (active revision `1.28.1`). Its core premise is strict separation of concerns: **backend services and declarative documents own business semantics exclusively, while compute engines and data formats communicate strictly across public boundaries**.

### Seven Non-Negotiable System Invariants

1. **Proportionate Defense for Engineering &amp; Scientific Software**:
   - pIES is designed for single-host, small-team, and trusted-organization low-frequency engineering workflows—not internet-scale high-frequency trading or distributed multi-region HA clusters.
   - State integrity applies to single-module business transactions; cross-resource database + filesystem actions never masquerade as distributed ACID transactions, and reviewers/developers must not introduce speculative locks, redundant validation, or auto-recovery state machines for unsupported failure modes. Unsupported failures fail loudly and let users retry cleanly.
2. **Strict Unidirectional Dependencies &amp; Static AST Gates**:
   - Backend dependency flow is strictly `api / worker → application → domain modules → core`; frontend flow is strictly `app / pages → features → shared`.
   - Importing underscore-prefixed private symbols, another module's `repository` / `persistence` / ORM models, or building raw object-storage paths across boundaries is prohibited and enforced statically by the zero-dependency AST gate suite **`backend/tests/test_architecture_gates.py`**.
3. **Boundary-Only Validation**:
   - Structural, type, unit-dimension, and domain validation happens exclusively at true external boundaries (HTTP/MCP inputs, CSV/YAML uploads, extension ingestion, assembly gate, and plugin `/work/out` outputs). Internal handoffs trust validated typed objects.
   - Cryptographic checksum verification (`sha256`) occurs **once** before ingesting artifacts downloaded from remote `pIES-Market` (`index.json`); once stored behind an opaque `ObjectId`, databases, snapshots, and runtime handoffs never store, recompute, or re-verify digests.
4. **Zero Private SDK &amp; Zero Control-Plane Hot-Reload**:
   - The web, API, and scheduler control plane never imports or hot-reloads user code. Both built-in stages and third-party plugins run via the same pure-process file contract (`/work/in → /work/out`), launched by `backend` through the `job_runner` proxy inside ephemeral **`--network=none`** containers with zero `iesplan` library code inside plugin images.
5. **Immutable Snapshots &amp; Sealed Evidence**:
   - Submitting a compute task freezes an immutable `CalcSnapshot@1.0.0` (canonical assembly, instance mathematical contributions, materialized datasets, effective finance snapshot, 12-field calculation config, and evaluation confirmation). Running tasks and retries read only the snapshot, insulated from ongoing draft edits.
   - Completed runs commit append-only **Sealed Evidence**, serving as the sole authoritative source for UI results, Excel exports, and AI reports. Historical evidence is never recomputed or rewritten against newer drafts.
6. **Single Active Version Policy (Plan B) &amp; Copy-on-Drop Isolation**:
   - The local catalog maintains exactly **1 active version** per `(kind, stable_id)`—no multi-version coexistence matrix or runtime migration dispatcher.
   - **Device prototypes** deep-copy into self-contained project nodes via **Copy-on-Drop**, ensuring catalog upgrades or uninstalls never lock or break existing projects. **Data generators** materialize immutable `DatasetVersion` CSVs, while **solver/evaluator plugins** are pinned by exact `<ID>@<version>` inside `CalculationConfig` and frozen into `CalcSnapshot`.
7. **Dual Authoritative Unit-Conversion Boundaries**:
   - **Forward conversion**: Platform input flattening and `GeneratorProvider` convert business units into internal SI / solver units.
   - **Reverse conversion**: The **`backend` bounded-subprocess `ResultAdapter`** (`spawn` streaming) is the **sole boundary** converting 0-based solver primal solutions back into business units (`ies.engineering-solution@1.0.0`). Implicit conversion inside equation parsers, `SolverRuntime`, or business services is strictly forbidden.

<figure class="pies-figure">
  <img src="/images/diagrams/b10-contracts-architecture-en.svg" alt="pIES 4-layer platform architecture and single-source contract boundaries: Entry Adapters (Web SPA REST and External AI MCP), Control Plane and Single-Source Contracts (backend/iesplan and contracts/), Container Execution Boundary (job_runner 5 fixed ops, ephemeral --network=none stage containers, and bounded ResultAdapter subprocess), and Immutable Persistence (PostgreSQL and Managed Object Store)" />
  <figcaption>Figure 1: pIES 4-layer platform architecture &amp; single-source contract boundaries across Entry Adapters, Control Plane, Ephemeral Containers, and Immutable Persistence.</figcaption>
</figure>

---

## 2. Backend Module Responsibility Map &amp; Three Core Chains

The backend (`backend/iesplan/`) is organized along stable domain and infrastructure boundaries. Fourteen dedicated module handbooks live under `manual/developer-guide/zh-CN/modules/` (paired with `results` under `backend/iesplan/results/`, documented in `architecture.md` and `module-development.md`):

### 14 Backend Modules at a Glance

| Module (`modules/` Ref) | Code Boundary | Core Responsibility (Owns) | Strictly Out of Scope (Does Not Own) |
| :--- | :--- | :--- | :--- |
| **`bootstrap`** | `backend/iesplan/bootstrap/` | Parses and validates TOML deployment config (`pies.toml`), opens DB/Redis/storage pools, statically discovers &amp; cross-checks providers, aggregates `readyz` | Implementing domain rules, reading private module registries or merging a global singleton, mutating business data on startup |
| **`core`** | `backend/iesplan/core/` | Stateless shared language: `AppError`, stable `Diagnostic` codes &amp; `error_envelope()`, pure unit conversions, contiguous `step` timelines, safe YAML, crypto primitives | Importing any business module, reading env vars, touching DB or object storage, static device/solver registries |
| **`devices`** | `backend/iesplan/devices/` | 5-step validation of self-contained device prototypes (`.device.yaml` / `.device.zip`), 6 engineering categories &amp; `generic`/`specialized` tiers, `DeviceDescriptor` catalog | Project canvas coordinates or instance edits, bus wiring topology, regional tax rules, solver precision options |
| **`modeling`** | `backend/iesplan/modeling/` | Restricted declarative equation lexer/parser, canonical AST (`ies.equation.ast@1.0.0`), dimensional reduction, 1st-order `[t]`/`[t-1]` state checks, solver-agnostic contributions | Reading device catalog or price files, injecting price objectives, launching solvers, branching on device IDs |
| **`assembly`** | `backend/iesplan/assembly/` | 4-stage synchronous validation gate (structure → model/data → graph/system → `existing`/`new` economics &amp; planning), port transitive-closure bus partitioning, issues `ValidatedAssemblyArtifact` | Querying ORM or sessions, choosing `generator`/`solver`/precision, generating solver inputs or commands |
| **`generators`** | `backend/iesplan/computation/generators/` (&amp; `ies.generator.highs_milp`) | Consumes 6 frozen inputs, derives unified bounds, encodes discrete/piecewise tax &amp; tariff logic, converts to SI, deterministically emits `Solver Bundle` + `variable_map` | DB queries, object store I/O, network calls, spawning solver binaries inside `generate`, skipping capability checks |
| **`solver-runtime`** | `backend/iesplan/computation/runtime/` | Validates Bundle manifest &amp; relative paths, executes stage commands in `--network=none` containers via `job_runner`, tracks cancel/timeout/OOM, issues `ExecutionReceipt` | Interpreting assembly semantics, building models, converting units, shell string interpolation, implicit retries |
| **`engines` (`computation`)** | `backend/iesplan/computation/` | Orchestrates data-generator DAG stage inputs, full-horizon `MaterializedSet`, `ResultAdapter` bounded `spawn` restoration, and parallel `evaluators[]` execution | Reading HTTP sessions or live drafts, re-verifying unmodified or third-party solver models, failing core runs on evaluator errors |
| **`finance`** | `backend/iesplan/finance/` | Merges `FinanceProfile` + `FinanceOverrides` into immutable `EffectiveFinanceConfig`, lifecycle after-tax cashflows, `tax_categories`, straight-line depreciation, NPV/IRR evaluation | Runtime lookups into global device library defaults, dynamic profile inheritance, guessing tax categories by device name |
| **`storage`** | `backend/iesplan/storage/` | Opaque `ObjectId`/`ObjectHandle`, chunked streaming I/O, reference manifests (`object_refs`) &amp; `ObjectOwner` protection, orphan preview &amp; direct cleanup | Understanding project version or dataset semantics, exposing physical filesystem paths to business layers or API |
| **`application`** | `backend/iesplan/application/` | Enforces `ActorContext` authorization &amp; DB `commit`/`rollback` transaction boundaries, orchestrates cross-module use cases (incl. `clone`, `datasets`, `packages`, `application.worker`) | Device equation or financial math, faking distributed cross-resource ACID across PostgreSQL and BlobStore |
| **`api`** | `backend/iesplan/api/` | Pure transport adapter: FastAPI REST routes &amp; in-process stateless Streamable HTTP MCP (`/api/mcp`), isolated auth dependencies, Pydantic DTO validation, semantic wrappers | Importing/querying ORM models, committing transactions in routes, in-process loopback HTTP calls, `{data, meta}` wrappers |
| **`worker`** | `backend/iesplan/worker/` | Single-process async scheduler inside `backend` control plane: claims queued tasks via unique `TaskAttempt`, dispatches 5 fixed `job_runner` ops, persists stage checkpoints | Mounting host Docker socket directly, hot-reloading or `import`ing user source code, bypassing `application.worker` |
| **`persistence`** | Domain `persistence.py`/`tables.py` &amp; `backend/iesplan/migrations/` | Domain-owned ORM schemas, FK/uniqueness constraints, append-only Repository interfaces, and versioned Alembic migrations | Returning lazy-loaded ORM graphs across modules, calling global `commit`/`rollback` inside repositories |

::: tip Immutable Results Module (`results`)
Alongside the 14 handbooks under `modules/`, `backend/iesplan/results/` owns immutable `EvidencePackage` persistence, rebuildable `evidence_projection` read indexes, single-solution selection markers, and read-only result projections for financial and self-describing evaluation blocks.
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

### Single Visual Token Source &amp; Contract-Driven UI

1. **Unified Visual Tokens (`frontend/DESIGN.md` + `frontend/src/styles.css`)**:
   - Both the live application and this documentation site follow the **Blue Engineering Workbench** aesthetic, governed by `--ies-*` CSS custom properties in `frontend/src/styles.css`.
   - **Dual Themes**: Light mode uses a cool neutral canvas `#f5f7fa`, crisp `#ffffff` surfaces, and brand blue `#165dcc`; dark mode uses a 3-step low-blue charcoal ladder (`#0f141c` → `#161d27` → `#1e2734`) with calm brand blue `#1a66d1` primary buttons.
   - **Carrier &amp; Scientific Palettes**: Energy carriers (`#165dcc` electricity, `#d9481e` heat, `#0891b2` cooling, `#b4820b` gas) and equal-luminance chart tokens (`--ies-viz-*`) remain strictly decoupled from alert red/green. Financial and engineering tables enforce `font-variant-numeric: tabular-nums` right alignment, and every standalone page enforces a single `<h1>`.
2. **Contract-Driven Semantics &amp; Diagnostics**:
   - Field definition and engineering-impact popovers read directly from **`GET /api/deployment/semantics`** (backed by `contracts/schemas/platform-semantics-1.0.0.json`), while new-form defaults come from **`GET /api/deployment/defaults`** (sourced from `backend/deploy/pies.toml`).
   - All diagnostic and error banners render from **`contracts/diagnostics/messages-1.0.0.json`** using server-provided `code`, `message_key`, `params`, and `fix_hint_key`—never masking failed requests as empty states.
   - Structured forms and full YAML editors (accepting pasted JSON) operate on the same backend documents without silently stripping valid fields.
3. **Static Build-Time Help Center**:
   - `frontend/scripts/generate-help.mjs` compiles `manual/SUMMARY.md`, `manual/SUMMARY.<locale>.md`, and `manual/{user-guide,developer-guide,changelog}/` into a read-only `manifest.json` rendered safely via React (no `dangerouslySetInnerHTML`), keeping documentation accessible even when backend services are offline.

---

## 4. Docker-First Development &amp; Verification Workflow

Per Article 14 of the Architecture Constitution, **all compilation, linting, unit tests, PostgreSQL migration checks, and Playwright browser tests run inside Docker containers**—never installing project runtime dependencies directly onto the host.

### Why Docker-First Isolation Matters

- **Zero Host Drift**: Solvers (`HiGHS`), `PostgreSQL 16`, `Node`, and Playwright Chromium run inside pinned container images.
- **Zero Test/Dev Contamination**: Every test wrapper generates an isolated Compose project name (`pies-test-*`), temporary data directory, and ephemeral PostgreSQL instance (per-test schema isolation), never touching your local dev stack.
- **Local–CI Parity**: Local runs and GitHub Actions invoke the exact same `.github/ci/` entrypoints (use `bash .github/ci/plan.sh` to preview affected test shards from your working diff).

### Verification Tiers &amp; Runnable Entrypoints (Repo Root)

| Verification Tier | Docker-Isolated Command (Repo Root) | Scope Verified |
| :--- | :--- | :--- |
| **Architecture &amp; Protocol Gates** | `bash .github/ci/test-backend.sh tests/test_architecture_gates.py tests/test_protocol_baseline.py` | Static AST cross-module dependency gates, 8-field error envelope, response wrapper baseline |
| **Backend Unit, Contract &amp; PG** | `bash .github/ci/test-backend.sh tests/test_calculation_config_schema.py tests/test_tasks_api.py tests/test_task_retry_pg.py` | Schema round-trips, auth/status semantics, isolated PostgreSQL transactions &amp; checkpoint retry |
| **Frontend Logic &amp; Mappers** | `bash .github/ci/test-frontend-logic.sh` | Pure frontend mappers (units/percentages), form serialization, and state helpers |
| **`job_runner` Container Isolation** | `bash .github/ci/test-job-runner.sh` | 5 fixed container proxy ops, `--network=none` execution, cancel/timeout, `cleanup_stage` |
| **Official Plugin Suite &amp; Ruff** | `bash .github/ci/test-plugins.sh tests/official_suite` | `ruff check` plus end-to-end official prototype, generator, HiGHS, and financial reconciliation chains |
| **Full-Stack Cold Start &amp; E2E** | `bash .github/ci/test-stack.sh` or targeted `bash .github/ci/test-stack.sh offline-demo-closure.spec.ts` | Clean-DB bootstrap, `readyz`, and real Chromium Playwright E2E (drag-drop, wiring, solve, Excel export) |
| **Extension &amp; Market PR Gate** | `python -m pies_market.check_pr --market-root . --docker-selftest --json` | Publisher ownership, device/plugin static schemas, and `--network=none` container `tests/` execution |

::: warning Mandatory Browser Verification for GUI Changes
Any change touching canvas drag-and-drop, port wiring, property/economics editing, data binding, or exports **must** pass Docker-hosted Playwright E2E verification from real UI entrypoints using accessible locators (never bypassing tested flows via state injection). HTTP contract tests alone do not substitute for browser E2E.
:::

---

## 5. Next Steps

- Inspect all 14 contract JSON files, HTTP envelopes, unit/time grammars, and file formats: [**Public Contracts &amp; File Formats**](/en/developer/contracts) ([ZH](/zh/developer/contracts))
- Author, validate, and publish `.device.yaml` prototypes and `.algorithm.zip` Zero-SDK plugins: [**Device Models &amp; Zero-SDK Plugins**](/en/developer/models-and-plugins)
- Connect external AI assistants via `/api/mcp`: [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
- Review local Docker deployment &amp; backup workflows: [**Installation &amp; Deployment**](/en/getting-started/installation) and [**Bilingual Glossary**](/en/reference/glossary)
