---
title: "AI Agent Energy System Optimization: pIES MCP Integration Guide"
description: Connect external AI clients to pIES's stateless Streamable HTTP MCP server (/api/mcp) in 5 minutes—scoped Bearer credentials, optional workflow Skill, security boundary checks, and progressive-disclosure engineering workflows.
---

# MCP Quick Start

::: info Guide Scope, Verified Baseline &amp; Official Skill Download
- **Audience**: Energy and consulting engineers using **direct AI connections** with Claude Desktop, Cursor, or Antigravity to normalize spreadsheets, assemble drafts, resolve diagnostics, and summarize **Sealed Evidence**.
- **Verified Baseline (`pIES v2.0.0`)**: Tool inventory, progressive-disclosure flow, and evaluator binding examples are verified against **`pIES v2.0.0`**. Both starter packages ship canonical `category` metadata for out-of-the-box `ies.evaluator.carbon_reliability@1.3.0` binding (baseline measurements — `campus-pv-gas.zip`: `Gap = 0.0%`, `-41,888.89 CNY`, `21.11 tCO2` / `100.0%` renewable share; `campus-heat-pump.zip`: `Gap = 0.0%`, `501,160.69 CNY`, `292.61 tCO2` / `100.0%` supply reliability).
- **Official Workflow Skill (Optional)**: [**`pies-mcp-workflow.zip`**](/downloads/pies-mcp-workflow.zip) (contains workflow checklists and Excel cleanup guidelines only—authoritative schemas always load live from `/api/mcp`).
:::

---

## Positioning &amp; Security Model Overview

pIES exposes **MCP Credentials** so external Streamable HTTP AI clients can collaborate over a stateless JSON-RPC 2.0 endpoint (**`POST /api/mcp`**) under four strict guardrails:

- **In-Process Stateless Gateway**: `/api/mcp` executes directly through the Backend Application layer shared with the Web UI (zero internal HTTP loopback calls). Only `POST` is accepted (`200 OK` for requests, `202` for notifications); `GET` and `DELETE` return `405 Method Not Allowed`.
- **Two-Layer Permission Intersection (`P_MCP = P_user ∩ P_token`)**: Effective MCP permissions never exceed either the issuing user's role/project ACL or the token's declared scope.
- **Pure Payload Exchange**: CSVs, `.device.yaml`, and `.algorithm.zip` packages travel strictly as UTF-8 text, relative file maps, or Base64 payloads—MCP **never** reads or accepts host or server filesystem paths.
- **Zero Embedded LLM &amp; Zero OAuth Server**: Authenticates via scoped Bearer tokens persisted exclusively as one-way SHA-256 hashes, leaving you free to choose any MCP-compatible AI client.

<figure class="pies-figure">
  <img src="/images/diagrams/b12-mcp-security-flow-en.svg" alt="pIES Streamable HTTP MCP flow and two-layer permission intersection diagram showing external AI clients connecting via stateless POST /api/mcp, bidirectional token isolation, P_MCP = P_user ∩ P_token gate, and the three-tier permission matrix" />
  <figcaption>Figure 1: pIES Streamable HTTP MCP architecture, pure-payload boundary, and three-tier permission matrix.</figcaption>
</figure>

---

## Step 1: Issue a Scoped MCP Credential &amp; Download the Official Skill

Sign in to pIES, open **Settings** in the top navigation bar, and scroll to the **MCP Credentials** card:

1. **①** Enter a recognizable **Credential name \*** (e.g., `Cursor / Claude Desktop`) and pick an **Expiration** window (**`30 days`**, **`90 days (default)`**, or **`Never expires`**).
2. **②** Leave **Allow compute task submission &amp; scheme selection** **unchecked** at first (recommended so new tokens stay read/draft-only until you explicitly opt in for compute runs), then click **Create MCP credential**.
3. **③** Click **Download Official Skill (.zip)** in the card header—or download directly from this site: [**`pies-mcp-workflow.zip`**](/downloads/pies-mcp-workflow.zip).

<figure class="pies-figure">
  <img src="/images/en-v2/b12-01-mcp-credentials.png" alt="Settings MCP Credentials card showing callout 1 on Credential name and Expiration fields, callout 2 on Allow compute task submission and scheme selection checkbox, and callout 3 on Download Official Skill (.zip) button" />
  <figcaption>Figure 2: Issue a scoped Bearer token in Settings → MCP Credentials (① name &amp; expiry, ② compute toggle, ③ Skill download).</figcaption>
</figure>

::: warning Token Lifecycle &amp; Instant Revocation Rules
1. **One-Time Plaintext Display**: The raw `pies_mcp_...` token appears **once** immediately after creation—copy and store it securely before closing or refreshing the page.
2. **Instant Revocation Without Killing Queued Tasks**: Clicking **Revoke** blocks new `/api/mcp` calls immediately while letting already queued compute tasks finish normally. Changing your account password or disabling the user account also invalidates issued MCP tokens automatically.
:::

---

## Step 2: Connect Your AI Client (Local Auto-Connect / Public Manual Setup)

After copying your one-time token, choose the connection method matching your deployment:

### Option A: Local Deployment (Fastest — Let Your AI Assistant Connect Automatically)

If pIES runs locally on your machine (`http://localhost:8080/api/mcp`), simply **share the token and local URL directly with your MCP-compatible AI assistant** (such as Claude Desktop, Cursor, or Antigravity) and let it configure the connection for you—for example:

> *"Connect to my local pIES MCP server using Streamable HTTP URL `http://localhost:8080/api/mcp` and Bearer token `pies_mcp_<your_token_here>`."*

### Option B: Public or Remote Server Deployment (Manual Configuration Recommended)

If pIES is hosted on a public or shared team server, **do not paste live production tokens into cloud chat prompts**—configure the Streamable HTTP endpoint and Bearer header **manually** in your AI client's MCP configuration file (pIES also generates a copy-ready snippet on the token issuance card):

```json
{
  "mcpServers": {
    "pies": {
      "type": "http",
      "url": "https://<your-pies-domain>/api/mcp",
      "headers": {
        "Authorization": "Bearer pies_mcp_<your_token_here>"
      }
    }
  }
}
```

*(For manual local setup, replace `url` with `http://localhost:8080/api/mcp`.)*

### Loading the Optional `pies-mcp-workflow` Skill

- **Clients supporting Agent Skills** (Claude, Cursor, or Antigravity): Unzip [**`pies-mcp-workflow.zip`**](/downloads/pies-mcp-workflow.zip) into your client's Skills directory to provide modeling order checklists, non-standard Excel cleanup guidelines, and Zero-SDK plugin steps.
- **Clients without Skill support work out of the box too**: `/api/mcp` embeds credential scope, entrypoints, and core rules directly inside `initialize.instructions`, alongside **5 read-only guide resources** (`pies://guide/*`) and **8 built-in prompts** (`prompts/list`)—all backed by live schema and contract queries.

---

## Step 3: Verify Security Boundaries

Run these `curl` checks against your endpoint to verify transport constraints, argument validation, and credential scoping:

```bash
# 1) Verify POST-only transport (GET must return HTTP 405 Method Not Allowed + Allow: POST)
curl -i -H "Authorization: Bearer pies_mcp_<your_token_here>" \
  http://localhost:8080/api/mcp

# 2) Verify bidirectional token isolation (MCP tokens rejected on Web REST routes with HTTP 401)
curl -i -H "Authorization: Bearer pies_mcp_<your_token_here>" \
  http://localhost:8080/api/projects

# 3) Verify default read/draft token (allow_task_submission = false) blocks task actions
curl -s -X POST http://localhost:8080/api/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer pies_mcp_<readonly_token_here>" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"cancel_task","arguments":{"project_id":999999,"task_id":999999}}}'
```

| Security Check | Request Summary | Expected Behavior |
| :--- | :--- | :--- |
| **POST-Only Transport** | `GET /api/mcp` | HTTP **`405 Method Not Allowed`** with `Allow: POST` (strictly stateless request-response) |
| **Bidirectional Token Isolation** | `GET /api/projects` with MCP token | HTTP **`401 Unauthorized`**, code **`AUTH-SESS-001`** (`ies.diag.auth.session_invalid`); likewise, browser session cookies are rejected on `/api/mcp` |
| **Protocol Schema Guard** | `get_project(project_id=1, detail="invalid")` | JSON-RPC **`-32602`** with `error.data.errors[]` pinpointing `detail: 'invalid' is not one of ['summary', 'full']` |
| **Default Token Compute Gate** | `initialize` &amp; `cancel_task` / `submit_task` with default token | `initialize.instructions` declares `Credential compute scope: DISABLED`; compute tools return `result.isError: true` with **`PERM-DENIED-001`** (`ies.diag.perm.mcp_task_submission_required`) |
| **Permanently Blocked Actions** | Project delete, `/admin` approvals, password change, MCP token CRUD | **Never exposed via `/api/mcp`**—blocked even for tokens issued by an administrator |

---

## Step 4: End-to-End Progressive-Disclosure Workflow

pIES MCP uses **summary-first, expand-on-demand** reads so AI assistants stay fast and within tight token budgets:

1. **Handshake &amp; Scope Check (`initialize`)**: Negotiates `protocolVersion: "2025-03-26"` and returns `instructions` stating whether `Credential compute scope` is `ENABLED` or `DISABLED`.
2. **Read Orientation Guide (`resources/read`)**: Read `pies://guide/start` for intent routing and single-source rules.
3. **Inspect Summary State (`list_projects` → `get_project` / `list_available_plugins`)**: Default `detail="summary"` returns the immutable 4-field baseline, `devices_summary[].ref`, `configs_status`, and `versions_summary`; `list_available_plugins` and `get_local_artifact` already include declared `indicators`, `factor_presets`, and `parameter_presets` in summary mode, while `detail="full"` or `plugin_ref` (on `list_available_plugins`) expands the full `parameters_schema` with `unit` / `project_reference` / `factor_reference` / `data_reference` annotations without pulling bloated JSON upfront.
4. **Zero-Guess Draft Edits &amp; Typed Evaluator Bindings (`get_draft_command_schema` → `update_project_draft` / `save_project_calculation_config`)**: Fetch exact parameter schemas and field sources (e.g., `model.clone_prototype`) before writing any draft command; when configuring evaluators, inspect `indicators` / `factor_presets` / `parameter_presets` and `parameters_schema` first, then build `evaluators[].parameters` with typed entity/port bindings and Copy-on-Pick constant or dynamic dataset-column factors.
5. **Preflight Validation &amp; Authorized Submit (`validate_project` → `submit_task`)**: Fix diagnostics until `blocks_submit == false` (`status: "ok"`), confirm evaluation assumptions (`construction_period`, `discount_rate`, `construction_payments`, etc.) with the engineer, and submit.
6. **Read Compact Sealed Evidence (`get_task_result` → `get_task_result_series`)**: `get_task_result` returns sealed **`planning_objective`** (e.g., `maximize system.after_tax_npv`), compact **`financial_summary`** (`npv`, `irr`, `dynamic_payback`, etc.), `planning_solution`, `hourly_refs_summary` (row and series counts), and **`available_financial_sections`** (`15` on-demand financial sections), with paginated hourly slices via `get_task_result_series`.

### MCP Capabilities Matrix

#### 1. `59` Tools Across `11` Domains (`59/59` with `annotations`; `14` Core Tools with `outputSchema`)

| Domain | Count | Representative Tools |
| :--- | ---: | :--- |
| **Discover** | `6` | `get_platform_semantics`, `list_public_contracts`, `get_public_contract`, `list_help_docs`, `get_help_doc`, `get_draft_command_schema` |
| **Catalog** | `4` | `list_enabled_devices`, `list_available_plugins`, `list_finance_profiles`, `get_finance_profile` |
| **Project** | `6` | `list_projects`, `get_project`, `create_project`, `clone_project`, `archive_project`, `unarchive_project` |
| **Dataset** | `8` | `list_project_datasets`, `get_dataset_profile`, `create_dataset`, `upload_dataset_version`, `regenerate_project_datasets` |
| **Modeling** | `4` | `update_project_draft`, `save_device_to_library`, `create_project_version`, `restore_project_version` |
| **Finance** | `7` | `get_project_finance_profile`, `get_project_effective_finance`, `set_project_finance_profile`, `save_project_finance_overrides` |
| **Planning &amp; Calc Config** | `4` | `get_project_planning_config`, `save_project_planning_config`, `get_project_calculation_config`, `save_project_calculation_config` |
| **Validation** | `1` | `validate_project` |
| **Computation** | `5` | `submit_task`, `cancel_task`, `retry_task`, `retry_task_evaluator`, `select_task_result` |
| **Results** | `6` | `list_project_tasks`, `get_task_detail`, `get_task_inputs`, `get_task_result`, `get_task_result_series`, `apply_task_result` |
| **Extensions** | `8` | `validate_device_model`, `validate_plugin_package`, `import_device_model`, `import_plugin_package`, `install_local_artifact` |

#### 2. `8` Built-In Prompts, Guide Resources &amp; 3-Channel Self-Correction

- **8 Built-In Prompts**: `inspect_project`, `model_energy_project` (guides checking evaluator `indicators` / `factor_presets` / `parameter_presets` and `parameters_schema` before populating typed `evaluators[].parameters` bindings), `clean_excel_to_dataset`, `configure_planning`, `review_before_submission`, `analyze_task_results`, `author_device_model`, and `author_algorithm_plugin` (branched by `plugin_kind`: `evaluator` covers static `indicators` and bilingual `ies.evaluation-report@1.0.0`, while `algorithm` covers `factor_presets` / `parameter_presets`, entity/factor bindings, and reading `time_axis.step_hours`, `unit_conversions`, and `series_manifest.parameters`).
- **5 Guide Resources &amp; Manual Template**: `pies://guide/{start,concepts,modeling,results,extensions}` (`pies://guide/modeling` and `pies://guide/extensions` both reflect evaluator discovery, Copy-on-Pick presets, and typed bindings), `pies://semantics/platform`, `14` public schemas (`pies://contracts/*.json`), plus the resource template **`pies://manual/{locale}/{doc_id}`**.
- **Summary-First Plugin Discovery (`list_available_plugins` / `get_local_artifact`)**: Default summary responses include `indicators`, `factor_presets`, and `parameter_presets` when declared; passing `detail="full"` (or `plugin_ref` to `list_available_plugins`) expands full `parameters_schema` with `unit`, `project_reference`, `factor_reference`, and `data_reference` annotations.
- **3-Channel Diagnostic Self-Correction**:
  1. **Protocol/Schema (`-32602`)**: inspect `error.data.errors[].path` and `message` to fix invalid arguments;
  2. **Business Tool Error (`isError: true`)**: inspect `error.code`, `error.location.field`, and `error.fix_hint` to fix draft, config, or scope issues;
  3. **Project Validation (`validate_project`, `isError: false`)**: resolve every `report.diagnostics[]` item until `blocks_submit == false`.

### Practical Prompt Examples for Your AI Assistant

> **Example 1 (Spreadsheet Cleanup &amp; Binding)**:
> "Follow `clean_excel_to_dataset` to convert my local `campus_2025_hourly_load.xlsx` spreadsheet into a `step = 0` canonical `ies.device-data` CSV, upload it with an explicit `conversion_note`, verify annual kWh and peak demand via `get_dataset_profile`, and bind it to the electric load node."

> **Example 2 (Sensitivity Sweep &amp; Evidence-Backed Summary)**:
> "Without altering my frozen baseline project, prepare candidate variants for PV upper bounds of `400 kWp`, `600 kWp`, and `800 kWp`, ask for my confirmation before calling `submit_task`, and compare after-tax incremental NPV, IRR, and payback via `get_task_result` to draft an executive summary strictly from sealed evidence."

> **Example 3 (Carbon Evaluator Port Binding &amp; Copy-on-Pick Preset)**:
> "Call `list_available_plugins(kind='evaluator')` to inspect `ies.evaluator.carbon_reliability@1.3.0` (or `ies.evaluator.sample_carbon@1.3.0`), check its declared `indicators` and `factor_presets`, and expand `parameters_schema` via `plugin_ref`. Then inspect the project's grid import ports, renewable generators, and electric loads via `get_project`, Copy-on-Pick the `0.5703 kgCO2/kWh` grid factor preset into `evaluators[].parameters`, save the calculation config, and run `validate_project`. Wait for my go-ahead before submitting, then summarize the bilingual carbon and reliability report via `get_task_result`."

---

## Next Steps

- Author, validate, and import custom devices and plugins via MCP: read [**Device Models &amp; Zero-SDK Plugins Quick Start**](/en/developer/models-and-plugins)
- Review the 5-year PV + battery benchmark modeled from scratch: follow [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
- Cross-check verbatim UI controls and domain boundaries: consult [**Bilingual Glossary**](/en/reference/glossary) and [**Capabilities, Scenarios &amp; Boundaries**](/en/overview/capabilities-and-boundaries)


