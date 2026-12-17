---
title: Device Models & Zero-SDK Plugins Quick Start (B11)
description: End-to-end guide to pIES's two extension tracks—declarative Self-Contained Device Prototypes (.device.yaml / .device.zip) and Zero-SDK isolated container plugins (.algorithm.zip)—with verified examples, static validation, MCP imports, and approval governance.
---

# Device Models &amp; Zero-SDK Plugins Quick Start

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Guide Scope &amp; Direct Downloads
- **Audience**: Energy, HVAC, electrical, and software engineers adding custom device templates, synthetic data generators, solvers, or post-solve evaluators.
- **Versioning Note**: Written to the public **`v2.0.0`** documentation baseline while strictly verifying every schema check, MCP payload, and self-test output live on **`pIES v1.11.0` (PR #156)**.
- **Reproducible Starter Artifacts**:
  - Example 1 (Self-Contained Device Prototype): [**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml) (electric heater with properties, ports, equation, and default CAPEX/O&amp;M)
  - Example 2 (Zero-SDK Evaluator Plugin): [**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip) (peak grid import audit evaluator written in pure Python 3.12 stdlib)
:::

---

## Overview of the Two Extension Mechanisms

pIES strictly separates **declarative device physics &amp; default economics** from **executable computation logic**:

- **Self-Contained Device Prototype (`.device.yaml` / `.device.zip`)**: Think of a device prototype as a complete equipment spec sheet bundled as pure data—declaring physical parameters, energy carrier ports, restricted algebraic relations, and optional default economics (plus optional seed CSVs, bilingual docs, and diagrams inside `.device.zip`), with **zero executable code**. Dropping a prototype onto a project canvas performs a deep **Copy-on-Drop** clone into an independent project node, completely insulating existing projects when library templates are upgraded or uninstalled.
- **Zero-SDK Algorithm Plugin (`.algorithm.zip`)**: Covers **5 plugin families**—`data_generator` (runs in the **Data** DAG), `generator` (matrix bundle generator), `solver` (core MILP/LP solver), `evaluator` (parallel post-solve evaluators with fault isolation), and `algorithm` (end-to-end solver). Plugins require **zero `iesplan` SDK imports**: you write a standalone CLI process reading public contract files from `PIES_WORK_IN` (default `/work/in`) and writing outputs to `PIES_WORK_OUT` (default `/work/out`), executed inside ephemeral `--network=none` containers.

| Comparison Dimension | Self-Contained Device Prototype (`.device.yaml` / `.device.zip`) | Zero-SDK Algorithm Plugin (`.algorithm.zip`) |
| :--- | :--- | :--- |
| **Core Format** | Declarative YAML data (plus optional CSVs, docs, and diagrams) | `plugin.yaml` manifest + CLI entrypoint + offline `tests/` fixtures |
| **Code Execution** | **Prohibited** (static schema, AST, and unit validation only) | **Allowed** inside controlled builds &amp; `--network=none` sandboxes |
| **Private SDK Dependency** | None | **Zero private SDK** (public JSON / CSV file contracts only) |
| **Archive Limits** | Single YAML `≤ 2 MiB`; `.device.zip` `≤ 16 MiB` compressed / `≤ 64 MiB` uncompressed / `≤ 200` files | `≤ 50 MiB` compressed / `≤ 200 MiB` uncompressed / `≤ 1,000` entries (no `Dockerfile`) |
| **Official `pIES-Market` Refs** | Reference prototype: `ies.device.solar_pv_sample@r3` | Reference plugins: `ies.data_generator.sample_load@1.0.0`, `ies.solver.highspy_ref@1.1.0`, `ies.evaluator.sample_carbon@1.0.1` |

<figure class="pies-figure">
  <img src="/images/diagrams/b11-extension-pipeline-en.svg" alt="pIES dual-track extension pipeline diagram: Track A shows declarative device prototypes with static validation, approval, and Copy-on-Drop zero uninstall lock; Track B shows five Zero-SDK plugin families passing controlled build, offline self-test, and ephemeral sandbox execution" />
  <figcaption>Figure 1: pIES dual-track extension pipeline—Self-Contained Device Prototypes (Track A) vs. Zero-SDK Containerized Plugins (Track B).</figcaption>
</figure>

### Navigating Extensions &amp; Catalog Controls

Open **Extensions** in the top navigation bar to browse, filter, author, and manage extensions:

1. **①** The top tab bar separates **My Creations / Drafts** and **Market &amp; Installed** (administrators also see **Sources &amp; Approval**). Inside **Market &amp; Installed**, switch between **Device Models 11** and **Algorithm Plugins 8**.
2. **②** Filter the catalog instantly by **Category**, **Tier**, **Carrier**, **Preset economics**, **Install state**, and **Seed data**.
3. **③** Installed cards provide **Pin** and **Add to palette** (or **Remove from palette**) toggles to customize your modeling sidebar, plus **Details** for full port, equation, and build inspection.

<figure class="pies-figure">
  <img src="/images/en/b11-01-extensions-market.png" alt="Extensions Market and Installed view showing callout 1 on top tabs and Device Models 11 / Algorithm Plugins 8 sub-tabs, callout 2 on the multi-criteria filter bar, and callout 3 on an installed official device card with Pin, palette toggle, and Details link" />
  <figcaption>Figure 2: Extensions → Market &amp; Installed (① top &amp; sub-tabs, ② filter bar, ③ card controls &amp; Details entry).</figcaption>
</figure>

---

## Hands-On 1: Author &amp; Validate a Self-Contained Device Prototype (`.device.yaml`)

This walkthrough builds a `200 kW` **Electric Heater** (`acme.device.electric_heater`, electric-to-heat efficiency `0.98`). Download [**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml) or copy the verified YAML below:

```yaml
schema: ies.device-model
schema_version: "1.0.0"
device:
  id: acme.device.electric_heater
  names:
    zh-CN: 电锅炉（电热器）
    en-US: Electric Heater
  category: conversion
  tier: generic
  tags:
    - electric-heater
    - heating
    - electricity
    - conversion
asset_origin: new
properties:
  rated_heat_kw:
    value: 200
    unit: kW
    valid_range:
      minimum: 0
      maximum: 1000000
    engineering_semantics:
      label:
        zh-CN: 额定供热功率
        en-US: Rated heating power
      description:
        zh-CN: 电热器持续有效供热功率上界 Q_rated（单位：kW），约束 heat_out[t] ≤ Q_rated。
        en-US: Sustained useful heating output ceiling Q_rated (kW), bounding heat_out[t] ≤ Q_rated.
      impact:
        zh-CN: 决定设备最大供热出力及按装机功率计算的建设与运维成本基准。
        en-US: Determines maximum heat output and acts as the capacity basis for capital and O&M costs.
  efficiency:
    value: 0.98
    unit: '1'
    valid_range:
      minimum: 0.5
      maximum: 1
    engineering_semantics:
      label:
        zh-CN: 电热转换效率
        en-US: Electric-to-heat efficiency
      description:
        zh-CN: 有效供热功率与输入电功率之比 η（无量纲，区间 [0.5, 1]），满足 heat_out[t] = electricity_in[t]·η。
        en-US: "Ratio of useful heat output to electrical power input η (dimensionless, [0.5, 1]): heat_out[t] = electricity_in[t]·η."
      impact:
        zh-CN: 按小数填写（98% 填 0.98）；常规电阻式电锅炉取 0.95～0.99。
        en-US: Enter as a decimal (0.98 for 98%); resistance electric heaters typically range from 0.95 to 0.99.
interfaces:
  electricity_in:
    type: in
    carrier: electricity
    unit: kW
    valid_range:
      minimum: 0
      maximum: null
    engineering_semantics:
      label:
        zh-CN: 电力输入
        en-US: Electricity input
      description:
        zh-CN: 输入电热器的有功电功率（单位：kW），按步长积分即得耗电量（kWh）。
        en-US: Electrical power input to the heater (kW); integrated over step duration to yield electricity consumption (kWh).
      direction:
        zh-CN: 正值（+）表示电能流入电热器消耗。
        en-US: Positive (+) denotes electrical power entering the heater.
  heat_out:
    type: out
    carrier: heat
    unit: kW
    valid_range:
      minimum: 0
      maximum:
        property_ref: rated_heat_kw
    engineering_semantics:
      label:
        zh-CN: 供热输出
        en-US: Heat output
      description:
        zh-CN: 电热器向供热母线输出的有效热功率（单位：kW）。
        en-US: Useful heating power supplied to the heat bus (kW).
      direction:
        zh-CN: 正值（+）表示热功率由电热器向热母线供给。
        en-US: Positive (+) supplies thermal power to the heat bus.
equations:
  variables: {}
  relations:
    - id: heat_generation
      expression: "heat_out[t] = electricity_in[t] * efficiency"
economics:
  construction:
    - id: equipment
      tax_category: equip_10y
      linear:
        - property: rated_heat_kw
          unit_cost:
            value: "420"
            unit: CNY/kW
  maintenance:
    - id: routine_om
      kind: annual_constant
      tax_category: om_service
      property: rated_heat_kw
      unit_cost:
        value: "10"
        unit: CNY/kW/a
```

### Key Field Reference

| Field | Value in Example | Contract Rule |
| :--- | :--- | :--- |
| `device.id` | `acme.device.electric_heater` | Globally unique dot-delimited lowercase identifier |
| `category` / `tier` | `conversion` / `generic` | Required `category` (one of 6); `tier` (`generic` or `specialized`) |
| `asset_origin` | `new` | Enforces dichotomy: `new` holds CAPEX/O&amp;M; `existing` holds energy tariffs/demand |
| `properties` | `rated_heat_kw = 200 kW`, `efficiency = 0.98` | Dimensionless ratios use unit `'1'`; `valid_range` bounds values |
| `interfaces` | `electricity_in` (`electricity`) → `heat_out` (`heat`) | Supports `property_ref` dynamic upper bounds |
| `equations` | `heat_out[t] = electricity_in[t] * efficiency` | Restricted declarative AST checked for unit &amp; time-index validity |
| `economics` | CAPEX `420 CNY/kW` (`equip_10y`), O&amp;M `10 CNY/kW/a` (`om_service`) | **Never hardcode regional tax rates, depreciation rules, or executable paths** |

### Validate &amp; Save in the Web Workbench

1. **①** Open **Extensions → My Creations / Drafts** to launch **Device Package Editor**. Edit parameters, ports, equations, and default economics via the structured form, or click **Switch to YAML** to paste and refine raw `.device.yaml` (or use **Import Package**).
2. **②** Click **Validate** first—a side-effect-free check returning `valid: true` with zero database writes—then click **Save to Library** to submit it or **Export ZIP** to download a `.device.zip` bundle.

<figure class="pies-figure">
  <img src="/images/en/b11-02-extensions-create.png" alt="Extensions My Creations / Drafts view showing callout 1 on Device Package Editor with Switch to YAML toggle and callout 2 on the Validate button" />
  <figcaption>Figure 3: Author and statically validate a device prototype in Device Package Editor (① form/YAML workbench, ② Validate before saving).</figcaption>
</figure>

### Equivalent MCP Static Validation &amp; Local Import

AI workflows can validate and import the same prototype via `/api/mcp` using `validate_device_model` (zero side effects) followed by `import_device_model` (verified live on `pIES v1.11.0`):

```json
{
  "valid": true,
  "diagnostics": [],
  "summary": {
    "stable_id": "acme.device.electric_heater",
    "schema": "ies.device-model",
    "schema_version": "1.0.0",
    "category": "conversion",
    "tier": "generic",
    "asset_origin": "new",
    "has_economics": true
  },
  "receipt": {
    "canonicalizer": "ies.device-model.canonical@1.0.0",
    "property_count": 2,
    "interface_count": 2,
    "relation_count": 1
  }
}
```

Calling `import_device_model` (`source_origin: "local_upload"`) created entry `id = 20` (`ref = "acme.device.electric_heater@1"`, `kind = "device_model"`), entering **`approval_status = "pending"`** and **`install_status = "pending"`** because approval is enabled on the test host (see the governance section below).

---

## Hands-On 2: Author &amp; Validate a Zero-SDK Evaluator Plugin (`.algorithm.zip`)

This walkthrough builds **Peak Grid Import Audit Evaluator** (`acme.evaluator.peak_grid_audit@1.0.0`). After the primary solver finishes, the plugin reads `grid_import_kw` from `/work/in/solution.json` and writes peak import power (kW), cumulative electricity purchase (kWh), and threshold exceedance counts to `/work/out/evaluation_report.json`.

Download the complete verified package [**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip) (written in pure Python 3.12 stdlib with zero private `iesplan` SDK).

### 1. Required ZIP Package Tree

Place all files directly at the ZIP root (no extra enclosing folder, and no `Dockerfile` or `.dockerignore`):

```text
LICENSE
README.md
evaluate.py
plugin.yaml
tests/
  minimal/
    in/
      parameters.json
      request.json
      solution.json
    expected/
      evaluation_report.json
```

### 2. Manifest `plugin.yaml`

Declares contract inputs/outputs, CLI entrypoint `python3 evaluate.py`, container resource limits, and offline self-test fixtures:

```yaml
schema: ies.algorithm-plugin
schema_version: "1.0.0"
plugin_id: acme.evaluator.peak_grid_audit
version: 1.0.0
kind: evaluator
name:
  zh_cn: 峰值购电审计评价器
  en_us: Peak Grid Import Audit Evaluator
description: Zero-SDK evaluator reporting peak grid import power and annual electricity purchase.
license: MPL-2.0
compatibility:
  pies: ">=1.10.0,<2.0.0"
consumes:
  - ies.engineering-solution@1.0.0
produces:
  - ies.evaluation-report@1.0.0
outputs:
  - metrics
  - tables
runtime:
  entrypoint:
    - python3
    - evaluate.py
  language: python
  python: "3.12"
parameters_schema:
  type: object
  additionalProperties: false
  properties:
    step_hours:
      type: number
      exclusiveMinimum: 0
      default: 1.0
      engineering_semantics:
        label:
          zh-CN: 计算步长
          en-US: Step duration
        description:
          zh-CN: 工程解每步对应的小时数 Δt（单位：h），用于对购电功率积分求取外购电量。
          en-US: Hours Δt per step used to integrate grid import power into total electricity purchase.
        impact:
          zh-CN: 须与项目时间分辨率保持一致（1h 填 1.0、30min 填 0.5、15min 填 0.25）。
          en-US: Match project resolution (1.0 for 1h, 0.5 for 30min, 0.25 for 15min).
    peak_threshold_kw:
      type: number
      minimum: 0
      default: 400.0
      engineering_semantics:
        label:
          zh-CN: 尖峰告警阈值
          en-US: Peak alert threshold
        description:
          zh-CN: 判定外购电功率越限的功率阈值 P_limit（单位：kW），统计超过该阈值的步数。
          en-US: Power threshold P_limit (kW) used to count steps where grid import exceeds target demand.
        impact:
          zh-CN: 仅影响审计指标与明细表统计，不改变主求解优化结果。
          en-US: Affects audit metrics and summary table only; optimization results remain unchanged.
resources:
  default:
    cpu: 1
    memory_mb: 128
    timeout_seconds: 60
    process_limit: 8
  maximum:
    cpu: 2
    memory_mb: 512
    timeout_seconds: 120
    process_limit: 16
tests:
  - id: minimal
    in: tests/minimal/in
    expected: tests/minimal/expected
extensions: {}
```

### 3. CLI Entrypoint `evaluate.py` (Pure Python 3.12 Stdlib)

```python
"""Zero-SDK peak grid import audit evaluator (`acme.evaluator.peak_grid_audit@1.0.0`)."""

from __future__ import annotations

import json
import os
from collections.abc import Mapping
from pathlib import Path
from typing import Any

PLUGIN_REF = "acme.evaluator.peak_grid_audit@1.0.0"


def _read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _load_parameters(work_in: Path) -> dict[str, Any]:
    params: dict[str, Any] = {}
    req_path = work_in / "request.json"
    if req_path.is_file():
        req = _read_json(req_path)
        if isinstance(req, Mapping) and isinstance(req.get("parameters"), Mapping):
            params.update(req["parameters"])
    params_path = work_in / "parameters.json"
    if params_path.is_file():
        raw_params = _read_json(params_path)
        if isinstance(raw_params, Mapping):
            if set(raw_params.keys()) == {"parameters"} and isinstance(raw_params["parameters"], Mapping):
                params.update(raw_params["parameters"])
            else:
                params.update(raw_params)
    return params


def evaluate(work_in: Path, work_out: Path) -> None:
    """Compute peak grid import, total electricity purchase, and threshold exceedances."""
    solution = _read_json(work_in / "solution.json")
    if not isinstance(solution, Mapping):
        raise TypeError("evaluator /work/in/solution.json must be a JSON object")

    parameters = _load_parameters(work_in)
    step_hours = float(parameters.get("step_hours", 1.0))
    threshold_kw = float(parameters.get("peak_threshold_kw", 400.0))

    solver_summary = solution.get("solver_summary") or {}
    raw_series = solution.get("series") or {}

    combined_steps: list[float] = []
    rows: list[list[Any]] = []
    total_kwh = 0.0

    if bool(solver_summary.get("has_feasible_solution")) and isinstance(raw_series, Mapping):
        per_instance: dict[str, list[float]] = {}
        for entry in raw_series.values():
            if not isinstance(entry, Mapping):
                continue
            if entry.get("variable_id") == "grid_import_kw" and entry.get("unit") == "kW":
                instance_id = str(entry.get("instance_id") or "grid")
                vals = [float(v) for v in (entry.get("values") or ())]
                per_instance.setdefault(instance_id, [])
                if not per_instance[instance_id]:
                    per_instance[instance_id] = vals
                else:
                    per_instance[instance_id] = [
                        a + b for a, b in zip(per_instance[instance_id], vals)
                    ]

        for instance_id in sorted(per_instance):
            vals = per_instance[instance_id]
            inst_peak = max(vals) if vals else 0.0
            inst_kwh = sum(v * step_hours for v in vals)
            inst_exceed = sum(1 for v in vals if v > threshold_kw)
            total_kwh += inst_kwh
            rows.append([instance_id, round(inst_peak, 6), round(inst_kwh, 6), inst_exceed])
            if not combined_steps:
                combined_steps = list(vals)
            else:
                combined_steps = [a + b for a, b in zip(combined_steps, vals)]

    peak_kw = max(combined_steps) if combined_steps else 0.0
    exceed_count = sum(1 for v in combined_steps if v > threshold_kw)
    summary = (
        f"Peak grid import {round(peak_kw, 2):.2f} kW across {len(combined_steps)} steps; "
        f"electricity purchase {round(total_kwh, 2):.2f} kWh "
        f"({exceed_count} steps > {round(threshold_kw, 1):.1f} kW)."
    )

    report = {
        "schema": "ies.evaluation-report",
        "schema_version": "1.0.0",
        "title": "Peak Grid Import Audit Report",
        "evaluator": PLUGIN_REF,
        "summary": summary,
        "metrics": [
            {
                "id": "peak_grid_import_kw",
                "label": "Peak Grid Import Power",
                "value": round(peak_kw, 6),
                "unit": "kW",
            },
            {
                "id": "total_electricity_purchase_kwh",
                "label": "Annual Electricity Purchase",
                "value": round(total_kwh, 6),
                "unit": "kWh",
            },
            {
                "id": "steps_above_threshold",
                "label": "Steps Above Threshold",
                "value": exceed_count,
                "unit": "steps",
            },
        ],
        "charts": [],
        "tables": [
            {
                "id": "grid_import_summary",
                "title": "Grid Connection Import Summary",
                "columns": [
                    {"id": "instance_id", "label": "Grid Connection"},
                    {"id": "peak_kw", "label": "Peak Import", "unit": "kW"},
                    {"id": "purchase_kwh", "label": "Electricity Purchase", "unit": "kWh"},
                    {"id": "steps_above_threshold", "label": "Steps > Threshold", "unit": "steps"},
                ],
                "rows": rows,
            }
        ],
    }

    (work_out / "evaluation_report.json").write_text(
        json.dumps(report, ensure_ascii=False, sort_keys=True, allow_nan=False, indent=2) + "\n",
        encoding="utf-8",
    )


def main() -> None:
    work_in = Path(os.environ.get("PIES_WORK_IN", "/work/in"))
    work_out = Path(os.environ.get("PIES_WORK_OUT", "/work/out"))
    work_out.mkdir(parents=True, exist_ok=True)
    evaluate(work_in, work_out)


if __name__ == "__main__":
    main()
```

### 4. Local Offline CLI Self-Test, Static Validation &amp; Upload

Before zipping and uploading, run your fixtures locally without Docker or a live pIES server:

```bash
PIES_WORK_IN=tests/minimal/in PIES_WORK_OUT=/tmp/peak_audit_out python3 evaluate.py
```

Given the 4-step fixture `[250.0, 420.0, 600.0, 330.0]` (`step_hours = 1.0`, `peak_threshold_kw = 400.0`) in `tests/minimal/in/solution.json`, the output matches `tests/minimal/expected/evaluation_report.json` field-for-field:

| Metric ID | Verified Output | Unit |
| :--- | ---: | :--- |
| `peak_grid_import_kw` | `600.0` | `kW` |
| `total_electricity_purchase_kwh` | `1,600.0` | `kWh` |
| `steps_above_threshold` | `2` | `steps` (`> 400.0 kW`) |

Once zipped as `example-peak-audit.algorithm.zip`, validate and submit via either route:

- **Web UI upload**: Under **Extensions → My Creations / Drafts**, scroll down to the **Upload plugin .algorithm.zip** card, pick the archive via **Choose .algorithm.zip package** (optionally enter a 64-hex SHA-256), and click **Upload plugin**.
- **MCP validation &amp; import**: Call side-effect-free `validate_plugin_package` first (verified return: `valid: true`, `file_count: 8`, `test_count: 1`, `requirements_rel: null`, `entrypoint: ["python3", "evaluate.py"]`), then submit with `import_plugin_package`.

---

## Approval Gate, Offline Self-Test &amp; Single Active Version

Every submitted artifact flows through instance governance, isolated image building, and **Plan B Single Active Version** checks (verified live on `pIES v1.11.0 / PR #156`):

1. **Approval Gate (`local_upload_requires_approval`)**:
   - On instances configured with `local_upload_requires_approval = true`, member submissions such as `acme.device.electric_heater@1` (`id = 20`) and `acme.evaluator.peak_grid_audit@1.0.0` (`id = 21`) stop at **`approval_status = "pending"`** and **`install_status = "pending"`** (`installed = false`, `enabled = false`).
   - **Zero premature container builds**: No Docker image build is triggered until an administrator reviews the queue and clicks **Approve** under **Extensions → Sources &amp; Approval**.
2. **Controlled Build &amp; `--network=none` Offline Self-Test**:
   - Once approved (or when uploaded by an admin / with approval disabled), declarative device prototypes become **`ready`** immediately, while algorithm plugins undergo a controlled build atop `pies-plugin-base` (with `--network=none` when zero external dependencies exist) followed by executing bundled `tests/` inside a **`--network=none`** container.
   - Passing all fixtures moves the artifact to **`ready`** (verified on prebuilt `ies.data_generator.naive@1.0.0` with `diagnostics.selftest = "passed"` and build logs), making it installable by any team member via `install_local_artifact`.
3. **`build_failed` Fixes &amp; `409` Same-Version Conflict Protection**:
   - If build or offline self-testing fails (`install_status = "build_failed"`), inspect the sanitized diagnostics, fix the package, and re-submit—MCP `import_plugin_package` supports replacing a `build_failed` entry at the same version, or increment `version` when re-uploading in the Web UI.
   - **No silent overwrites**: Re-submitting the exact same `stable_id` and active `version` / `revision` returns HTTP **`409` Conflict**; upgrades must bump `version` / `revision`.
4. **Single Active Version Policy (Plan B)**:
   - The local catalog maintains strictly **one active version** per `(kind, stable_id)`. Upgrading replaces the catalog pointer atomically without disturbing existing Copy-on-Drop canvas nodes or previously sealed historical results.

<!-- TODO(v2.0.0): V2-03 Verify recommended compatibility.pies version constraint syntax after v2.0.0 public contract freeze -->

---

## Next Steps

- Connect an AI client to validate and import prototypes or plugins over `/api/mcp`: read [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
- Check authoritative definitions for Self-Contained Device Prototype, Zero-SDK Plugin, and Plan B: consult [**Bilingual Glossary**](/en/reference/glossary)
- Review platform extension boundaries and the `v2.0.0` contract roadmap: see [**Capabilities, Scenarios &amp; Boundaries**](/en/overview/capabilities-and-boundaries) and [**v2.0.0 Release Checklist**](/en/reference/v2-checklist)




