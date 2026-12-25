---
title: Device Models & Zero-SDK Plugins Quick Start
description: End-to-end guide to pIES's two extension tracks—declarative Self-Contained Device Prototypes (.device.yaml / .device.zip) and Zero-SDK isolated container plugins (.algorithm.zip)—with complete YAML/Python examples, static validation, MCP imports, and approval governance.
---

# Device Models &amp; Zero-SDK Plugins Quick Start

::: info Guide Scope &amp; Direct Downloads
- **Audience**: Energy, HVAC, electrical, and software engineers adding custom device templates, synthetic data generators, solvers, or post-solve evaluators.
- **Reproducible Starter Artifacts**:
  - Example 1 (Self-Contained Device Prototype): [**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml) (electric heater with properties, ports, equation, and default CAPEX/O&amp;M)
  - Example 2 (Zero-SDK Evaluator Plugin): [**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip) (peak grid import audit evaluator written in pure Python 3.12 stdlib)
:::

---

## Overview of the Two Extension Mechanisms

pIES strictly separates **declarative device physics &amp; default economics** from **executable computation logic**:

- **Self-Contained Device Prototype (`.device.yaml` / `.device.zip`)**: Think of a device prototype as a complete equipment spec sheet bundled as pure data—declaring physical parameters, energy carrier ports, restricted algebraic relations, and optional region-keyed economic presets `regional_economics` (plus optional bilingual docs and diagrams inside `.device.zip`; **prototypes are decoupled from project time-series data and MUST NOT bundle `data/*.csv`**), with **zero executable code**. Dropping a prototype onto a project canvas performs a deep **Copy-on-Drop** clone into an independent project node, completely insulating existing projects when library templates are upgraded or uninstalled.
- **Zero-SDK Algorithm Plugin (`.algorithm.zip`)**: Covers **5 plugin families**—`data_generator` (runs in the **Data** DAG), `generator` (matrix bundle generator), `solver` (core MILP/LP solver), `evaluator` (parallel post-solve evaluators with fault isolation), and `algorithm` (end-to-end solver). Plugins require **zero `iesplan` SDK imports**: you write a standalone CLI process reading public contract files from `PIES_WORK_IN` (default `/work/in`) and writing outputs to `PIES_WORK_OUT` (default `/work/out`), executed inside ephemeral `--network=none` containers.

| Comparison Dimension | Self-Contained Device Prototype (`.device.yaml` / `.device.zip`) | Zero-SDK Algorithm Plugin (`.algorithm.zip`) |
| :--- | :--- | :--- |
| **Core Format** | Declarative YAML data (plus optional docs and diagrams; no `data/*.csv`) | `plugin.yaml` manifest + CLI entrypoint + offline `tests/` fixtures |
| **Code Execution** | **Prohibited** (static schema, AST, and unit validation only) | **Allowed** inside controlled builds &amp; `--network=none` sandboxes |
| **Private SDK Dependency** | None | **Zero private SDK** (public JSON / CSV file contracts only) |
| **Archive Limits** | Single YAML `≤ 2 MiB`; `.device.zip` `≤ 16 MiB` compressed / `≤ 64 MiB` uncompressed / `≤ 200` files | `≤ 50 MiB` compressed / `≤ 200 MiB` uncompressed / `≤ 1,000` entries (no `Dockerfile`) |
| **Official `pIES-Market` Refs** | Official catalog (16 prototypes at `r4`, no embedded sample CSVs): e.g. `ies.device.solar_pv_sample@r4` | Official plugins (14): `ies.data_generator.sample_load@2.0.0`, `ies.data_generator.tou_tariff@3.0.0`, `ies.data_generator.monthly_tou@2.0.0`, `ies.data_generator.naive@2.0.0`, `ies.data_generator.seasonal_joint@2.0.0`, `ies.data_generator.resample@2.0.0`, `ies.data_generator.formula@1.0.0`, `ies.generator.highs_milp@1.4.1`, `ies.solver.highs@1.16.2`, `ies.solver.highspy_ref@1.1.0`, `ies.algorithm.economic_dispatch@1.1.1`, `ies.evaluator.finance@1.3.1`, `ies.evaluator.sample_carbon@1.3.0`, `ies.evaluator.carbon_reliability@1.3.0` |

<figure class="pies-figure">
  <img src="/images/diagrams/b11-extension-pipeline-en.svg" alt="pIES dual-track extension pipeline diagram: Track A shows declarative device prototypes with static validation, approval, and Copy-on-Drop zero uninstall lock; Track B shows five Zero-SDK plugin families passing controlled build, offline self-test, and ephemeral sandbox execution" />
  <figcaption>Figure 1: pIES dual-track extension pipeline—Self-Contained Device Prototypes (Track A) vs. Zero-SDK Containerized Plugins (Track B).</figcaption>
</figure>

### Navigating Extensions &amp; Catalog Controls

Open **Extensions** in the top navigation bar to browse, filter, author, and manage extensions:

1. **①** The top tab bar separates **My Creations / Drafts** and **Market &amp; Installed** (administrators also see **Sources &amp; Approval**). Inside **Market &amp; Installed**, switch between **Device Models** and **Algorithm Plugins** (the screenshot below reflects an earlier `r3` snapshot showing 11 device models and 8 plugins; the current official catalog contains 16 `r4` device prototypes and 14 official plugins).
2. **②** Filter the catalog instantly by **Category**, **Tier**, **Carrier**, **Preset economics**, **Install state**, and **Seed data**.
3. **③** Installed cards provide **Pin** and **Add to palette** (or **Remove from palette**) toggles to customize your modeling sidebar, plus **Details** for full port, equation, and build inspection.

<figure class="pies-figure">
  <img src="/images/en-v2/b11-01-extensions-market.png" alt="Extensions Market and Installed view showing callout 1 on top tabs and Device Models 11 / Algorithm Plugins 8 sub-tabs, callout 2 on the multi-criteria filter bar, and callout 3 on an installed official device card with Pin, palette toggle, and Details link" />
  <figcaption>Figure 2: Extensions → Market &amp; Installed (① top &amp; sub-tabs, ② filter bar, ③ card controls &amp; Details entry).</figcaption>
</figure>

Clicking **Details** on any evaluator plugin card (such as the full official reference `ies.evaluator.carbon_reliability@1.3.0` or `ies.evaluator.sample_carbon@1.3.0`) and switching to the **Specs &amp; Parameters** tab exposes its output KPIs, presets, and parameter bindings transparently before running a task:

1. **①** **Declared Output Indicators** card: previews `indicators[]` (ID, localized name, canonical unit, and description) so engineers know exactly what metrics the evaluator produces upfront.
2. **②** **Built-in Reference Factor Presets** and **Built-in Parameter Presets** cards: showcase bundled reference factors (`factor_presets[]` with carrier, value, unit, and basis) and portable parameter templates (`parameter_presets[]`), applied in **Calc Config** via **Copy-on-Pick**.
3. **③** **Binding / Unit** column in **Configurable Parameters Schema**: surfaces declared `project_reference` (canvas device/port filters), `factor_reference` (paired port &amp; product-dimension checks), `data_reference`, and scalar `unit` constraints per field.

<figure class="pies-figure">
  <img src="/images/en-v2/b11-01b-artifact-detail-evaluator.png" alt="Evaluator artifact detail page showing specs and parameter bindings" />
  <figcaption>Figure 3: Evaluator artifact Specs &amp; Parameters tab (① Declared Output Indicators, ② Built-in Reference Factor &amp; Parameter Presets, ③ Binding / Unit column in Configurable Parameters Schema).</figcaption>
</figure>

---

## Hands-On 1: Author &amp; Validate a Self-Contained Device Prototype (`.device.yaml`)

This walkthrough builds a `200 kW` **Electric Heater** (`acme.device.electric_heater`, electric-to-heat efficiency `0.98`). Download [**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml) or copy the complete example YAML below:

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
    role: sizing
    valid_range:
      minimum: 0
      maximum: null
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
regional_economics:
  CN-Mainland:
    price_basis: tax_inclusive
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
| `properties` | `rated_heat_kw = 200 kW`, `efficiency = 0.98` | Dimensionless ratios use unit `'1'`; `valid_range` bounds values (all 18 official `r4` `role: sizing` properties set `maximum: null` to avoid artificial caps) |
| `interfaces` | `electricity_in` (`electricity`) → `heat_out` (`heat`) | Supports `property_ref` dynamic upper bounds |
| `equations` | `heat_out[t] = electricity_in[t] * efficiency` | Restricted declarative AST checked for unit &amp; time-index validity |
| `regional_economics` | `CN-Mainland`: CAPEX `420 CNY/kW` (`equip_10y`), O&amp;M `10 CNY/kW/a` (`om_service`) | **Region-keyed (`price_basis` required; legacy single-block `economics` retired); never hardcode regional tax rates, depreciation rules, or executable paths** |

### Validate &amp; Save in the Web Workbench

1. **①** Open **Extensions → My Creations / Drafts** to launch **Device Package Editor**. Edit parameters, ports, equations, and default economics via the structured form, or click **Switch to YAML** to paste and refine raw `.device.yaml` (or use **Import Package**).
2. **②** Click **Validate** first—a side-effect-free check returning `valid: true` with zero database writes—then click **Save to Library** to submit it or **Export ZIP** to download a `.device.zip` bundle (with bilingual docs and diagrams, excluding `data/*.csv`).

<figure class="pies-figure">
  <img src="/images/en-v2/b11-02-extensions-create.png" alt="Extensions My Creations / Drafts view showing callout 1 on Device Package Editor with Switch to YAML toggle and callout 2 on the Validate button" />
  <figcaption>Figure 4: Author and statically validate a device prototype in Device Package Editor (① form/YAML workbench, ② Validate before saving).</figcaption>
</figure>

### Equivalent MCP Static Validation &amp; Local Import

AI workflows can validate and import the same prototype via `/api/mcp` using `validate_device_model` (zero side effects) followed by `import_device_model`. Example `validate_device_model` response:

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

Calling `import_device_model` (`source_origin: "local_upload"`) returns the created entry's `id`, `ref = "acme.device.electric_heater@1"`, and `kind = "device_model"`, entering **`approval_status = "pending"`** and **`install_status = "pending"`** when instance approval is enabled (see [Approval Gate, Offline Self-Test &amp; Single Active Version](#approval-gate-offline-self-test-amp-single-active-version) below).

---

## Hands-On 2: Author &amp; Validate a Zero-SDK Evaluator Plugin (`.algorithm.zip`)

This walkthrough builds **Peak Grid Import Audit Evaluator** (`acme.evaluator.peak_grid_audit@1.0.0`). After the primary solver finishes, the plugin reads `grid_import_kw` from `/work/in/solution.json`, reads platform-injected `time_axis.step_hours` and `unit_conversions` directly from `/work/in/request.json` (no manual `step_hours` parameter needed), and writes a bilingual `{"zh-CN", "en-US"}` `ies.evaluation-report@1.0.0` covering peak import power (`kW`), cumulative electricity purchase (`kWh`), and threshold exceedances (`-`) to `/work/out/evaluation_report.json`.

Download the complete example package [**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip) (written in pure Python 3.12 stdlib with zero private `iesplan` SDK).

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

Declares contract inputs/outputs, static `indicators`, `unit`-annotated `parameters_schema`, CLI entrypoint `python3 evaluate.py`, container resource limits, and offline self-test fixtures:

```yaml
schema: ies.algorithm-plugin
schema_version: "1.0.0"
plugin_id: acme.evaluator.peak_grid_audit
version: "1.0.0"
kind: evaluator
name:
  zh_cn: 峰值购电审计评价器
  en_us: Peak Grid Import Audit Evaluator
description: Zero-SDK evaluator reporting peak grid import power, annual electricity purchase, and threshold exceedances.
license: MPL-2.0
compatibility:
  pies: ">=2.0.0,<3.0.0"
consumes:
  - ies.engineering-solution@1.0.0
produces:
  - ies.evaluation-report@1.0.0
outputs:
  - metrics
  - tables
indicators:
  - id: peak_grid_import_kw
    label:
      zh-CN: 峰值外购电功率
      en-US: Peak Grid Import Power
    unit: kW
    description:
      zh-CN: 评价期内所有电网购电序列在单步上的最大购电功率。
      en-US: Maximum single-step grid import power across the evaluation horizon.
  - id: total_electricity_purchase_kwh
    label:
      zh-CN: 累计外购电量
      en-US: Total Electricity Purchase
    unit: kWh
    description:
      zh-CN: 按平台 time_axis.step_hours 积分得到的评价期累计外购电量。
      en-US: Cumulative grid electricity purchase integrated using platform time_axis.step_hours.
  - id: steps_above_threshold
    label:
      zh-CN: 越限步数
      en-US: Steps Above Threshold
    unit: "-"
    description:
      zh-CN: 购电功率严格大于 peak_threshold_kw 阈值的离散时间步数。
      en-US: Count of discrete steps where grid import power strictly exceeds peak_threshold_kw.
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
    peak_threshold_kw:
      type: number
      minimum: 0
      default: 400.0
      unit: kW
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

Reads `time_axis.step_hours` and `unit_conversions` from `/work/in/request.json` and emits bilingual `{"zh-CN", "en-US"}` strings in `ies.evaluation-report@1.0.0` (automatically localized by the frontend Results tabs and Excel export):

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


def _load_request_and_parameters(work_in: Path) -> tuple[dict[str, Any], dict[str, Any]]:
    req: dict[str, Any] = {}
    params: dict[str, Any] = {}
    req_path = work_in / "request.json"
    if req_path.is_file():
        raw_req = _read_json(req_path)
        if isinstance(raw_req, Mapping):
            req = dict(raw_req)
            if isinstance(raw_req.get("parameters"), Mapping):
                params.update(raw_req["parameters"])
    params_path = work_in / "parameters.json"
    if params_path.is_file():
        raw_params = _read_json(params_path)
        if isinstance(raw_params, Mapping):
            if set(raw_params.keys()) == {"parameters"} and isinstance(raw_params["parameters"], Mapping):
                params.update(raw_params["parameters"])
            else:
                params.update(raw_params)
    return req, params


def _unit_to_kw(unit: str, unit_conversions: Mapping[str, Any]) -> float:
    if unit == "kW":
        return 1.0
    spec = unit_conversions.get(unit)
    if not isinstance(spec, Mapping) or "to_si" not in spec:
        raise ValueError(f"Missing unit_conversions entry for {unit!r}")
    kw_spec = unit_conversions.get("kW")
    kw_to_si = float(kw_spec["to_si"]) if isinstance(kw_spec, Mapping) and "to_si" in kw_spec else 1000.0
    return float(spec["to_si"]) / kw_to_si


def evaluate(work_in: Path, work_out: Path) -> None:
    """Compute peak grid import, total electricity purchase, and threshold exceedances."""
    solution = _read_json(work_in / "solution.json")
    if not isinstance(solution, Mapping):
        raise TypeError("evaluator /work/in/solution.json must be a JSON object")

    request, parameters = _load_request_and_parameters(work_in)
    time_axis = request.get("time_axis") if isinstance(request.get("time_axis"), Mapping) else {}
    step_hours = float(time_axis.get("step_hours", 1.0))
    unit_conversions = (
        request.get("unit_conversions")
        if isinstance(request.get("unit_conversions"), Mapping)
        else {}
    )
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
            if entry.get("variable_id") == "grid_import_kw":
                unit = str(entry.get("unit") or "kW")
                scale_kw = _unit_to_kw(unit, unit_conversions)
                instance_id = str(entry.get("instance_id") or "grid")
                vals = [float(v) * scale_kw for v in (entry.get("values") or ())]
                if instance_id not in per_instance:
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

    report = {
        "schema": "ies.evaluation-report",
        "schema_version": "1.0.0",
        "title": {
            "zh-CN": "峰值购电审计评价报告",
            "en-US": "Peak Grid Import Audit Report",
        },
        "evaluator": PLUGIN_REF,
        "summary": {
            "zh-CN": (
                f"共 {len(combined_steps)} 步，峰值购电 {round(peak_kw, 2):.2f} kW；"
                f"累计外购电量 {round(total_kwh, 2):.2f} kWh"
                f"（{exceed_count} 步 > {round(threshold_kw, 1):.1f} kW）。"
            ),
            "en-US": (
                f"Peak grid import {round(peak_kw, 2):.2f} kW across {len(combined_steps)} steps; "
                f"electricity purchase {round(total_kwh, 2):.2f} kWh "
                f"({exceed_count} steps > {round(threshold_kw, 1):.1f} kW)."
            ),
        },
        "metrics": [
            {
                "id": "peak_grid_import_kw",
                "label": {
                    "zh-CN": "峰值外购电功率",
                    "en-US": "Peak Grid Import Power",
                },
                "value": round(peak_kw, 6),
                "unit": "kW",
            },
            {
                "id": "total_electricity_purchase_kwh",
                "label": {
                    "zh-CN": "累计外购电量",
                    "en-US": "Total Electricity Purchase",
                },
                "value": round(total_kwh, 6),
                "unit": "kWh",
            },
            {
                "id": "steps_above_threshold",
                "label": {
                    "zh-CN": "越限步数",
                    "en-US": "Steps Above Threshold",
                },
                "value": exceed_count,
                "unit": "-",
            },
        ],
        "charts": [],
        "tables": [
            {
                "id": "grid_import_summary",
                "title": {
                    "zh-CN": "电网连接购电汇总",
                    "en-US": "Grid Connection Import Summary",
                },
                "columns": [
                    {
                        "id": "instance_id",
                        "label": {"zh-CN": "并网节点", "en-US": "Grid Connection"},
                    },
                    {
                        "id": "peak_kw",
                        "label": {"zh-CN": "峰值购电", "en-US": "Peak Import"},
                        "unit": "kW",
                    },
                    {
                        "id": "purchase_kwh",
                        "label": {"zh-CN": "累计购电量", "en-US": "Electricity Purchase"},
                        "unit": "kWh",
                    },
                    {
                        "id": "steps_above_threshold",
                        "label": {"zh-CN": "越限步数", "en-US": "Steps > Threshold"},
                        "unit": "-",
                    },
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

Given the 4-step fixture `[250.0, 420.0, 600.0, 330.0]` (`request.json` provides `time_axis.step_hours = 1.0` and `unit_conversions`; `peak_threshold_kw = 400.0`) in `tests/minimal/in/`, the output matches `tests/minimal/expected/evaluation_report.json` field-for-field:

| Metric ID | Expected Output | Unit |
| :--- | ---: | :--- |
| `peak_grid_import_kw` | `600.0` | `kW` |
| `total_electricity_purchase_kwh` | `1,600.0` | `kWh` |
| `steps_above_threshold` | `2` | `-` (`> 400.0 kW`) |

Once zipped as `example-peak-audit.algorithm.zip`, validate and submit via either route:

- **Web UI upload**: Under **Extensions → My Creations / Drafts**, scroll down to the **Upload plugin .algorithm.zip** card, pick the archive via **Choose .algorithm.zip package** (optionally enter a 64-hex SHA-256), and click **Upload plugin**.
- **MCP validation &amp; import**: Call side-effect-free `validate_plugin_package` first (example passing return: `valid: true`, `file_count: 8`, `test_count: 1`, `requirements_rel: null`, `entrypoint: ["python3", "evaluate.py"]`), then submit with `import_plugin_package`.

### 5. Going Further: Canvas Port Bindings, Copy-on-Pick Presets &amp; Dynamic Series

When authoring reusable evaluators across arbitrary project topologies (see official references `ies.evaluator.sample_carbon@1.3.0` and `ies.evaluator.carbon_reliability@1.3.0`), **avoid hardcoding variable IDs** such as `grid_import_kw` and adopt the `v1.12.0` typed binding primitives:

1. **Bind canvas devices or ports with `project_reference`**: Annotate target fields in `parameters_schema` with `project_reference` (`kind: "device_interface"` or `"device"`, optionally scoped by `allowed_categories`, `allowed_interface_types`, `allowed_carriers`, `unit_compatible_with`, and `unique_targets`) so **Calc Config** renders project-filtered dropdowns and passes concrete `{"instance_id", "interface"}` selections at runtime.
2. **Pair factors with `factor_reference` &amp; `factor_presets`**: Annotate the paired factor field with `factor_reference` (`port_field`, `port_aggregation: "integrate_step" | "sum_step"`, `product_unit_compatible_with: "kgCO2"`, and `allowed_modes: [data_full]`—`data_repeat` is retired, `ies.price-series` is merged into `ies.device-data@1.0.0`, and `data_raw` is strictly forbidden) and publish `factor_presets` (e.g., `0.5703 kgCO2/kWh`, `2.162 kgCO2/m³`) in `plugin.yaml`. Engineers can either Copy-on-Pick a preset into `CalculationConfig` or bind a dynamic hourly factor column from **Data**.
3. **Consume `time_axis.step_hours`, `unit_conversions`, and `series_manifest.parameters`**: Read `time_axis.step_hours` (or `step_s`) and `unit_conversions` directly from `/work/in/request.json` for exact cross-unit scaling (`kW`/`MW`, `kgCO2`/`tCO2`), and look up dynamic dataset columns by `param_path` (e.g., `"emission_factor"` or `"emission_bindings.0.factor"`) in `series_manifest.parameters` to read `/work/in/series/parameters/<slot>.csv` (`step,value`). See [Public Contracts &amp; File Formats](/en/developer/contracts) and the official `ies.evaluator.carbon_reliability@1.3.0` source for a complete production template.
4. **Breaking parameter migrations**: Self-test fixture directories use `tests[].in` (`tests[].input` and `advanced` removed); if a future release changes `parameters_schema` incompatibly, declare optional `migration: {entrypoint, from_versions}` in `plugin.yaml` so the platform migrates project instance parameters JSON-in/JSON-out inside the plugin's isolated container.

---

## Approval Gate, Offline Self-Test &amp; Single Active Version

Every submitted artifact flows through instance governance, isolated image building, and **Single Active Version** checks:

1. **Approval Gate (`local_upload_requires_approval`)**:
   - On instances configured with `local_upload_requires_approval = true`, member submissions such as `acme.device.electric_heater@1` and `acme.evaluator.peak_grid_audit@1.0.0` stop at **`approval_status = "pending"`** and **`install_status = "pending"`** (`installed = false`, `enabled = false`).
   - **Zero premature container builds**: No Docker image build is triggered until an administrator reviews the queue and clicks **Approve** under **Extensions → Sources &amp; Approval**.
2. **Controlled Build &amp; `--network=none` Offline Self-Test**:
   - Once approved (or when uploaded by an admin / with approval disabled), declarative device prototypes become **`ready`** immediately, while algorithm plugins undergo a controlled build atop `pies-plugin-base` (with `--network=none` when zero external dependencies exist) followed by executing bundled `tests/` inside a **`--network=none`** container.
   - Passing all fixtures moves the artifact to **`ready`** (for example, built-in `ies.data_generator.naive@2.0.0` reports `diagnostics.selftest = "passed"` along with build logs), making it installable by any team member via `install_local_artifact`.
3. **`build_failed` Fixes &amp; `409` Same-Version Conflict Protection**:
   - If build or offline self-testing fails (`install_status = "build_failed"`), inspect the sanitized diagnostics, fix the package, and re-submit—MCP `import_plugin_package` supports replacing a `build_failed` entry at the same version, or increment `version` when re-uploading in the Web UI.
   - **No silent overwrites**: Re-submitting the exact same `stable_id` and active `version` / `revision` returns HTTP **`409` Conflict**; upgrades must bump `version` / `revision`.
4. **Single Active Version Policy**:
   - The local catalog maintains strictly **one active version** per `(kind, stable_id)`. Upgrading replaces the catalog pointer atomically without disturbing existing Copy-on-Drop canvas nodes or previously sealed historical results.

---

## Next Steps

- Connect an AI client to validate and import prototypes or plugins over `/api/mcp`: read [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start)
- Check authoritative definitions for Self-Contained Device Prototype, Zero-SDK Plugin, and Single Active Version Policy: consult [**Bilingual Glossary**](/en/reference/glossary)
- Review platform extension boundaries and contract architecture: see [**Capabilities, Scenarios &amp; Boundaries**](/en/overview/capabilities-and-boundaries)




