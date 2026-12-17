---
title: 设备模型与零 SDK 插件入门（B11）
description: 手把手掌握 pIES 两种扩展方式：声明式自包含设备原型（.device.yaml / .device.zip）与零 SDK 断网容器插件（.algorithm.zip），含实测 YAML/Python 样例、静态校验、MCP 导入与审批机制说明。
---

# 设备模型与零 SDK 插件入门

<span class="pies-badge">目标发布口径 v2.0.0</span> &nbsp; <span class="pies-badge">实测基线 pIES v1.11.0（PR #156）</span>

::: info 本篇定位与前置下载
- **适用对象**：需要新增自定义设备模板、自研数据合成器、求解器或后置评价指标的能源工程师与二次开发者。
- **版本说明**：本篇遵循 **`v2.0.0`** 对外文档口径；文中全部校验结果、接口响应与自检数值均已在 **`pIES v1.11.0`（PR #156）** 运行实例实测跑通。
- **直接下载可复现样例**：
  - 样例一（自包含设备原型）：[**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml)（电锅炉，含参数、端口、方程与默认经济参数）
  - 样例二（零 SDK 评价器插件）：[**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip)（峰值购电审计评价器，纯 Python 3.12 标准库实现）
:::

---

## 两种扩展机制总览

pIES 严格将**「设备物理与默认经济数据声明」**与**「可执行计算逻辑」**拆分为两条互不侵入的扩展轨道：

- **自包含设备原型（`.device.yaml` / `.device.zip`）**：在进入数学详情前先用一句话理解——它就是“带完整说明书与造价参考的设备积木”。您只需用 YAML 声明设备的物理属性、载能端口、受限代数方程和可选默认经济参数（`.device.zip` 还可打包示例 CSV、双语说明和示意图），**不含任何可执行代码**。拖入项目画布时触发 **Copy-on-Drop** 深拷贝为项目独立节点，升级或卸载设备库中的原型**不会锁定或破坏已有项目**。
- **零 SDK 算法插件（`.algorithm.zip`）**：面向需要编写自定义计算逻辑的场景，涵盖 **5 大插件家族**——`data_generator`（数据生成器，在「数据管理」DAG 中运行）、`generator`（求解包生成器）、`solver`（核心求解器）、`evaluator`（并联评价器，与财务评价相互故障隔离）和 `algorithm`（一体化算法）。插件无需引入任何 `iesplan` 私有开发库，只需做成一个普通命令行程序（CLI），从环境变量 `PIES_WORK_IN`（默认 `/work/in`）读取公开契约文件并把结果写入 `PIES_WORK_OUT`（默认 `/work/out`），由平台在断网临时容器（`--network=none`）内安全运行。

| 对比维度 | 自包含设备原型（`.device.yaml` / `.device.zip`） | 零 SDK 算法插件（`.algorithm.zip`） |
| :--- | :--- | :--- |
| **核心载体** | 纯声明式 YAML 数据（可选配套 CSV、文档与配图） | `plugin.yaml` 清单 + CLI 程序 + `tests/` 离线测试用例 |
| **是否允许代码执行** | **禁止**（零代码执行，仅做静态语法与量纲校验） | **允许**（在受控构建的 `--network=none` 临时容器中运行） |
| **私有 SDK 依赖** | 无 | **零私有 SDK**（仅按公开 JSON / CSV 文件契约读写） |
| **归档体积与条目上限** | 单 YAML `≤ 2 MiB`；`.device.zip` 压缩 `≤ 16 MiB` / 解压 `≤ 64 MiB` / `≤ 200` 个文件 | 压缩 `≤ 50 MiB` / 解压 `≤ 200 MiB` / `≤ 1,000` 个条目（禁含 `Dockerfile`） |
| **与 `pIES-Market` 对接** | 官方参考样例：`ies.device.solar_pv_sample@r3` | 官方参考样例：`ies.data_generator.sample_load@1.0.0`、`ies.solver.highspy_ref@1.1.0`、`ies.evaluator.sample_carbon@1.0.1` |

<figure class="pies-figure">
  <img src="/images/diagrams/b11-extension-pipeline-zh.svg" alt="pIES 双轨扩展流水线示意图：上方展示自包含设备原型的静态校验、入库审批与 Copy-on-Drop 零卸载锁；下方展示五大零 SDK 插件家族的受控构建、断网自检与临时沙箱执行流程" />
  <figcaption>图 1：pIES 双轨扩展流水线——自包含设备原型（Track A）与零 SDK 容器插件（Track B）。</figcaption>
</figure>

### 在「扩展中心」管理设备与插件目录

登录后点击顶部主导航 **「扩展中心」**，即可统一浏览、筛选、创作与管理本地及市场扩展：

1. **①** 顶栏分为 **「我的创作/草稿」** 与 **「市场与已安装」**（管理员账号还会看到 **「源与审批」**）；在「市场与已安装」下可切换 **「设备模型 11」** 与 **「算法插件 8」** 二级视图。
2. **②** 通过 **「分类」「分层」「能源介质」「预设经济参数」「安装状态」「示例数据」** 筛选栏，可迅速按载体与业务属性检索原型。
3. **③** 每张已安装卡片支持点击 **「置顶」**（`Pin`）或 **「常驻选框」** 控制画布左侧选框露出，点击 **「详情」** 可查看端口、技术参数、数学方程与构建状态。

<figure class="pies-figure">
  <img src="/images/zh/b11-01-extensions-market.png" alt="扩展中心市场与已安装页面：标注①顶栏与设备模型11/算法插件8二级视图、②多维筛选栏、③已安装官方原型卡片与置顶/常驻选框/详情操作" />
  <figcaption>图 2：「扩展中心 → 市场与已安装」（① 页签与二级视图，② 多维筛选栏，③ 原型卡片与偏好操作）。</figcaption>
</figure>

---

## 实战一：从零编写并验证一个自包含设备原型（`.device.yaml`）

本实战以一台 `200 kW`、电热转换效率 `0.98` 的 **电锅炉（电热器）**（`acme.device.electric_heater`）为例，直接下载 [**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml) 或复制下方经过实机零错误校验的完整 YAML：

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

### 核心字段速解

| 字段路径 | 本例取值与含义 | 契约硬约束 |
| :--- | :--- | :--- |
| `device.id` | `acme.device.electric_heater` | 全局唯一稳定 ID，点分段小写标识 |
| `category` / `tier` | `conversion`（能量转换）/ `generic`（通用基础） | `category` 为必填 6 选 1；`tier` 区分默认选框或专有库 |
| `asset_origin` | `new`（新增设备） | 决定默认经济口径：`new` 填建设与运维，`existing` 填购售价与需量 |
| `properties` | `rated_heat_kw = 200 kW`、`efficiency = 0.98` | 无量纲效率单位写 `'1'`；`valid_range` 校核物理合理区间 |
| `interfaces` | `electricity_in`（电输入）与 `heat_out`（热输出） | 支持 `property_ref` 动态绑定额定功率上界 |
| `equations` | `heat_out[t] = electricity_in[t] * efficiency` | 受限声明式表达式，运行阶段自动完成时间步展开与量纲校核 |
| `economics` | 建设 `420 CNY/kW`（`equip_10y`），运维 `10 CNY/kW/a`（`om_service`） | **只放设备基准造价与税目 ID，严禁写死地区税率或折旧率** |

### 在浏览器工作台静态校验并入库

1. **①** 进入 **「扩展中心 → 我的创作/草稿」**，打开 **「设备包编辑器」**。您既可在表单模式中逐项填写属性、端口、方程与默认经济参数，也可点击右上角 **「切换 YAML 编辑」** 直接粘贴上述 `.device.yaml` 全文（或通过顶部「导入设备包」直接导入文件）。
2. **②** 先点击底部 **「静态校验」** 按钮：该检查零副作用（不写入数据库），确认顶部与状态徽章提示静态校验通过后，再点击 **「保存到设备库」** 提交入库，或点击 **「导出 ZIP」** 生成包含文档、示例数据与配图的 `.device.zip`。

<figure class="pies-figure">
  <img src="/images/zh/b11-02-extensions-create.png" alt="扩展中心我的创作草稿页面：标注①设备包编辑器与切换YAML编辑工作区、②底部静态校验按钮" />
  <figcaption>图 3：在「设备包编辑器」编辑并静态校验设备原型（① 表单/YAML 双模编辑器，② 先点击「静态校验」再保存）。</figcaption>
</figure>

### 等价 MCP 工具校验与导入实测

如果团队由 AI 助手辅助编写设备原型，也可通过 `/api/mcp` 依次调用 `validate_device_model`（纯静态零写库）和 `import_device_model`（以下为 `pIES v1.11.0` 实测返回）：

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

随后调用 `import_device_model`（`source_origin: "local_upload"`），返回条目 `id = 20`、`ref = "acme.device.electric_heater@1"`、`kind = "device_model"`，且在开启审批门禁的实例上返回 **`approval_status = "pending"`**、**`install_status = "pending"`**（详见第 4 节）。

---

## 实战二：从零编写并验证一个零 SDK 评价器插件（`.algorithm.zip`）

本实战以「峰值购电审计评价器」（`acme.evaluator.peak_grid_audit@1.0.0`）为例：在主求解器完成工程优化后，从 `/work/in/solution.json` 提取全系统电网购电功率序列 `grid_import_kw`，统计**峰值购电功率（kW）**、**累计外购电量（kWh）**与**超过设定阈值的步数**，并将报告写入 `/work/out/evaluation_report.json`。

可点击下载完整实测归档包 [**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip)（仅依赖 Python 3.12 标准库，零私有 `iesplan` 依赖）。

### 1. 规范 ZIP 包目录结构

所有文件必须直接放在压缩包根目录（禁止多套一层外层文件夹，且禁止包含 `Dockerfile` 或 `.dockerignore`）：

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

### 2. 插件清单 `plugin.yaml`

声明契约消费与产出版本、入口命令 `python3 evaluate.py`、容器默认与上限配额以及离线自检夹具路径：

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

### 3. 主程序 `evaluate.py`（纯 Python 3.12 标准库）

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

### 4. 本地离线 CLI 自检、静态校验与上传

在打包提交前，可在本地直接指定环境变量运行命令行自检（无需启动 Docker 或连接 pIES）：

```bash
PIES_WORK_IN=tests/minimal/in PIES_WORK_OUT=/tmp/peak_audit_out python3 evaluate.py
```

测试夹具 `tests/minimal/in/solution.json` 提供 `4` 步示例序列 `[250.0, 420.0, 600.0, 330.0]`（`step_hours = 1.0`、`peak_threshold_kw = 400.0`），运行后输出与 `tests/minimal/expected/evaluation_report.json` 逐字段精确一致：

| 审计指标 ID | 实测输出数值 | 单位 |
| :--- | ---: | :--- |
| `peak_grid_import_kw` | `600.0` | `kW` |
| `total_electricity_purchase_kwh` | `1,600.0` | `kWh` |
| `steps_above_threshold` | `2` | `steps`（`> 400.0 kW`） |

打包为 `example-peak-audit.algorithm.zip` 后，可通过以下两种方式完成校验与上传：

- **Web 界面上传**：在 **「扩展中心 → 我的创作/草稿」** 向下滚动到 **「上传算法插件 .algorithm.zip」** 卡片，点击 **「选择 .algorithm.zip 包」**（可选填 64 位十六进制 SHA-256 校验值），再点击 **「上传插件包」**。
- **MCP 工具预校验与导入**：先调用零副作用工具 `validate_plugin_package`（实测通过返回 `valid: true`、`file_count: 8`、`test_count: 1`、`requirements_rel: null`、`entrypoint: ["python3", "evaluate.py"]`），确认无误后再调用 `import_plugin_package`。

---

## 审批开关、离线自检与单活动版本规则

上传或导入本地制品后，平台会严格按照实例策略、受控构建与 **Plan B 单活动版本策略** 执行治理闭环（以下状态流转均经 `pIES v1.11.0 / PR #156` 实机验证）：

1. **审批门禁（`local_upload_requires_approval`）**：
   - 在实测实例开启 `local_upload_requires_approval = true` 的情况下，普通成员提交的 `acme.device.electric_heater@1`（`id = 20`）与 `acme.evaluator.peak_grid_audit@1.0.0`（`id = 21`）会进入 **`approval_status = "pending"`**、**`install_status = "pending"`** 的待审核队列（`installed = false`、`enabled = false`）。
   - **安全铁律**：在管理员进入 **「扩展中心 → 源与审批」** 点击 **「通过」** 之前，系统**不会触发任何容器构建**。
2. **受控构建与 `--network=none` 离线自检**：
   - 管理员审批通过后（或由管理员直接上传 / 实例关闭审批开关时），对于声明式设备原型直接进入 **`ready`** 状态；对于算法插件，平台基于 `pies-plugin-base` 执行受控构建（无依赖插件构建阶段亦全程 `--network=none`），随后在 **`--network=none`** 隔离容器中运行包内 `tests/` 测试用例。
   - 自检通过后状态转为 **`ready`**（例如内置 `ies.data_generator.naive@1.0.0` 可查询到 `diagnostics.selftest = "passed"` 及完整构建日志），此时团队成员即可在个人列表安装启用并调用。
3. **`build_failed` 重传与 `409` 同版本冲突保护**：
   - 若插件在构建或断网自检阶段报错（`install_status = "build_failed"`），请根据诊断详情修复压缩包后重新提交：通过 MCP `import_plugin_package` 可原地替换同版本的失败构建记录，或在 Web 上传时同步升级 `version`。
   - **一旦处于就绪等已生效状态，禁止静默覆盖**：重复提交完全相同的 `stable_id` 与精确 `version` / `revision`，后端一律返回 HTTP **`409` Conflict**，必须显式递增版本号。
4. **单活动版本策略（Plan B）**：
   - 本地目录针对同一 `(kind, stable_id)` 仅保留 **1 个当前生效版本**（不支持同 ID 多版本并存）；升级至更高版本/修订号时，将原子替换目录中的活动条目，但**不会影响**此前通过 Copy-on-Drop 拖入项目画布的设备节点，也**不会篡改**历史任务的只读**封存证据**。

<!-- TODO(v2.0.0): V2-03 核对 compatibility.pies 约束在 v2.0.0 正式契约冻结后的推荐写法 -->

---

## 下一步推荐

- 让 AI 助手直接协助编写、校验并导入设备模型与插件：前往 [**MCP 快速入门**](/zh/ai-mcp/mcp-quick-start)
- 核对自包含设备原型、零 SDK 插件与 Plan B 的规范定义：查阅 [**中英文术语表**](/zh/reference/glossary)
- 了解平台整体扩展能力与版本契约演化路线：阅读 [**功能、场景与能力边界**](/zh/overview/capabilities-and-boundaries) 与 [**v2.0.0 发布收口清单**](/zh/reference/v2-checklist)




