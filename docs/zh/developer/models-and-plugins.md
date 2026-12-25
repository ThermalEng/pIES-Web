---
title: 设备模型与零 SDK 插件入门
description: 手把手掌握 pIES 两种扩展方式：声明式自包含设备原型（.device.yaml / .device.zip）与零 SDK 断网容器插件（.algorithm.zip），含完整 YAML/Python 样例、静态校验、MCP 导入与审批机制说明。
---

# 设备模型与零 SDK 插件入门

::: info 本篇定位与前置下载
- **适用对象**：需要新增自定义设备模板、自研数据合成器、求解器或后置评价指标的能源工程师与二次开发者。
- **直接下载可复现样例**：
  - 样例一（自包含设备原型）：[**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml)（电锅炉，含参数、端口、方程与默认经济参数）
  - 样例二（零 SDK 评价器插件）：[**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip)（峰值购电审计评价器，纯 Python 3.12 标准库实现）
:::

---

## 两种扩展机制总览

pIES 严格将<strong>「设备物理与默认经济数据声明」</strong>与<strong>「可执行计算逻辑」</strong>拆分为两条互不侵入的扩展轨道：

- **自包含设备原型（`.device.yaml` / `.device.zip`）**：在进入数学详情前先用一句话理解——它就是“带完整说明书与造价参考的设备积木”。您只需用 YAML 声明设备的物理属性、载能端口、受限代数方程和按地区分键的可选默认经济预设 `regional_economics`（`.device.zip` 还可打包双语说明和示意图；**设备原型与项目时序数据彻底解耦，禁止打包 `data/*.csv`**），**不含任何可执行代码**。拖入项目画布时触发 **Copy-on-Drop** 深拷贝为项目独立节点，升级或卸载设备库中的原型**不会锁定或破坏已有项目**。
- **零 SDK 算法插件（`.algorithm.zip`）**：面向需要编写自定义计算逻辑的场景，涵盖 **5 大插件家族**——`data_generator`（数据生成器，在「数据管理」DAG 中运行）、`generator`（求解包生成器）、`solver`（核心求解器）、`evaluator`（并联评价器，与财务评价相互故障隔离）和 `algorithm`（一体化算法）。插件无需引入任何 `iesplan` 私有开发库，只需做成一个普通命令行程序（CLI），从环境变量 `PIES_WORK_IN`（默认 `/work/in`）读取公开契约文件并把结果写入 `PIES_WORK_OUT`（默认 `/work/out`），由平台在断网临时容器（`--network=none`）内安全运行。

| 对比维度 | 自包含设备原型（`.device.yaml` / `.device.zip`） | 零 SDK 算法插件（`.algorithm.zip`） |
| :--- | :--- | :--- |
| **核心载体** | 纯声明式 YAML 数据（可选双语文档与配图，禁含 `data/*.csv`） | `plugin.yaml` 清单 + CLI 程序 + `tests/` 离线测试用例 |
| **是否允许代码执行** | **禁止**（零代码执行，仅做静态语法与量纲校验） | **允许**（在受控构建的 `--network=none` 临时容器中运行） |
| **私有 SDK 依赖** | 无 | **零私有 SDK**（仅按公开 JSON / CSV 文件契约读写） |
| **归档体积与条目上限** | 单 YAML `≤ 2 MiB`；`.device.zip` 压缩 `≤ 16 MiB` / 解压 `≤ 64 MiB` / `≤ 200` 个文件 | 压缩 `≤ 50 MiB` / 解压 `≤ 200 MiB` / `≤ 1,000` 个条目（禁含 `Dockerfile`） |
| **与 `pIES-Market` 对接** | 官方参考目录（共 16 个，统一升版至 `r4`，无内置示例 CSV）：如 `ies.device.solar_pv_sample@r4` | 官方参考插件（共 14 个）：`ies.data_generator.sample_load@2.0.0`、`ies.data_generator.tou_tariff@3.0.0`、`ies.data_generator.monthly_tou@2.0.0`、`ies.data_generator.naive@2.0.0`、`ies.data_generator.seasonal_joint@2.0.0`、`ies.data_generator.resample@2.0.0`、`ies.data_generator.formula@1.0.0`、`ies.generator.highs_milp@1.4.1`、`ies.solver.highs@1.16.2`、`ies.solver.highspy_ref@1.1.0`、`ies.algorithm.economic_dispatch@1.1.1`、`ies.evaluator.finance@1.3.1`、`ies.evaluator.sample_carbon@1.3.0`、`ies.evaluator.carbon_reliability@1.3.0` |

<figure class="pies-figure">
  <img src="/images/diagrams/b11-extension-pipeline-zh.svg" alt="pIES 双轨扩展流水线示意图：上方展示自包含设备原型的静态校验、入库审批与 Copy-on-Drop 零卸载锁；下方展示五大零 SDK 插件家族的受控构建、断网自检与临时沙箱执行流程" />
  <figcaption>图 1：pIES 双轨扩展流水线——自包含设备原型（Track A）与零 SDK 容器插件（Track B）。</figcaption>
</figure>

### 在「扩展中心」管理设备与插件目录

登录后点击顶部主导航 **「扩展中心」**，即可统一浏览、筛选、创作与管理本地及市场扩展：

1. **①** 顶栏分为 **「我的创作/草稿」** 与 **「市场与已安装」**（管理员账号还会看到 **「源与审批」**）；在「市场与已安装」下可切换 **「设备模型」** 与 **「算法插件」** 二级视图（下图截自早期 `r3` 快照，显示当时设备模型 11 与算法插件 8；当前官方目录已扩展至 16 个 `r4` 设备原型与 14 个官方插件）。
2. **②** 通过 **「分类」「分层」「能源介质」「预设经济参数」「安装状态」「示例数据」** 筛选栏，可迅速按载体与业务属性检索原型。
3. **③** 每张已安装卡片支持点击 **「置顶」**（`Pin`）或 **「常驻选框」** 控制画布左侧选框露出，点击 **「详情」** 可查看端口、技术参数、数学方程与构建状态。

<figure class="pies-figure">
  <img src="/images/zh/b11-01-extensions-market.png" alt="扩展中心市场与已安装页面：标注①顶栏与设备模型11/算法插件8二级视图、②多维筛选栏、③已安装官方原型卡片与置顶/常驻选框/详情操作" />
  <figcaption>图 2：「扩展中心 → 市场与已安装」（① 页签与二级视图，② 多维筛选栏，③ 原型卡片与偏好操作）。</figcaption>
</figure>

点击任意评价器插件卡片（如官方完整样例 `ies.evaluator.carbon_reliability@1.3.0` 或 `ies.evaluator.sample_carbon@1.3.0`）的 **「详情」**，切换至 **「技术规格与参数」** 页签，即可在运行前完整透明地审查其指标目录、预设与绑定契约：

1. **①** **「声明输出指标目录」** 卡片：预先列出该评价器声明的 `indicators[]`（指标 ID、中英文名称、正式单位与工程说明），无需先运行任务即可确认输出口径。
2. **②** **「内建参考因子预设」** 与 **「内建参数预设」** 卡片：展示插件随包分发的默认参考因子（`factor_presets[]`，含能源介质、数值、单位与依据说明）和可移植参数模板（`parameter_presets[]`），在「计算配置」页选用时执行 **Copy-on-Pick 值拷贝**。
3. **③** **「可配置参数 Schema」** 表格中新增的 **「绑定/单位约束」** 列：集中呈现每个参数声明的 `project_reference`（画布设备/端口筛选）、`factor_reference`（配对端口与乘积量纲约束）、`data_reference` 或标量 `unit`。

<figure class="pies-figure">
  <img src="/images/zh/b11-01b-artifact-detail-evaluator.png" alt="扩展中心评价器详情页技术规格展示" />
  <figcaption>图 3：评价器详情页「技术规格与参数」（① 声明输出指标目录卡片，② 内建参考因子预设与内建参数预设卡片，③ 可配置参数 Schema 表格新增的「绑定/单位约束」列）。</figcaption>
</figure>

---

## 实战一：从零编写并验证一个自包含设备原型（`.device.yaml`）

本实战以一台 `200 kW`、电热转换效率 `0.98` 的 **电锅炉（电热器）**（`acme.device.electric_heater`）为例，直接下载 [**`example-electric-heater.device.yaml`**](/downloads/example-electric-heater.device.yaml) 或复制下方完整示例 YAML：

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

### 核心字段速解

| 字段路径 | 本例取值与含义 | 契约硬约束 |
| :--- | :--- | :--- |
| `device.id` | `acme.device.electric_heater` | 全局唯一稳定 ID，点分段小写标识 |
| `category` / `tier` | `conversion`（能量转换）/ `generic`（通用基础） | `category` 为必填 6 选 1；`tier` 区分默认选框或专有库 |
| `asset_origin` | `new`（新增设备） | 决定默认经济口径：`new` 填建设与运维，`existing` 填购售价与需量 |
| `properties` | `rated_heat_kw = 200 kW`、`efficiency = 0.98` | 无量纲效率单位写 `'1'`；`valid_range` 校核物理合理区间（官方 `r4` 的 18 个 `role: sizing` 规模属性已统一设 `maximum: null` 不设人工上限） |
| `interfaces` | `electricity_in`（电输入）与 `heat_out`（热输出） | 支持 `property_ref` 动态绑定额定功率上界 |
| `equations` | `heat_out[t] = electricity_in[t] * efficiency` | 受限声明式表达式，运行阶段自动完成时间步展开与量纲校核 |
| `regional_economics` | `CN-Mainland`：建设 `420 CNY/kW`（`equip_10y`），运维 `10 CNY/kW/a`（`om_service`） | **按地区分键（必填 `price_basis`，旧单块 `economics` 已退役）；只放设备基准造价与税目 ID，严禁写死地区税率或折旧率** |

### 在浏览器工作台静态校验并入库

1. **①** 进入 **「扩展中心 → 我的创作/草稿」**，打开 **「设备包编辑器」**。您既可在表单模式中逐项填写属性、端口、方程与默认经济参数，也可点击右上角 **「切换 YAML 编辑」** 直接粘贴上述 `.device.yaml` 全文（或通过顶部「导入设备包」直接导入文件）。
2. **②** 先点击底部 **「静态校验」** 按钮：该检查零副作用（不写入数据库），确认顶部与状态徽章提示静态校验通过后，再点击 **「保存到设备库」** 提交入库，或点击 **「导出 ZIP」** 生成包含双语文档与配图（不含 `data/*.csv`）的 `.device.zip`。

<figure class="pies-figure">
  <img src="/images/zh/b11-02-extensions-create.png" alt="扩展中心我的创作草稿页面：标注①设备包编辑器与切换YAML编辑工作区、②底部静态校验按钮" />
  <figcaption>图 4：在「设备包编辑器」编辑并静态校验设备原型（① 表单/YAML 双模编辑器，② 先点击「静态校验」再保存）。</figcaption>
</figure>

### 等价 MCP 工具校验与导入

如果团队由 AI 助手辅助编写设备原型，也可通过 `/api/mcp` 依次调用 `validate_device_model`（纯静态零写库）和 `import_device_model`，示例返回如下：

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

随后调用 `import_device_model`（`source_origin: "local_upload"`），将返回新创建条目的 `id`、`ref = "acme.device.electric_heater@1"` 与 `kind = "device_model"`；在开启审批门禁的实例上返回 **`approval_status = "pending"`**、**`install_status = "pending"`**（详见下方 [审批开关、离线自检与单活动版本规则](#审批开关、离线自检与单活动版本规则)）。

---

## 实战二：从零编写并验证一个零 SDK 评价器插件（`.algorithm.zip`）

本实战以「峰值购电审计评价器」（`acme.evaluator.peak_grid_audit@1.0.0`）为例：在主求解器完成工程优化后，从 `/work/in/solution.json` 提取全系统电网购电功率序列 `grid_import_kw`，自动读取 `/work/in/request.json` 中的平台时间步长 `time_axis.step_hours` 与 `unit_conversions`（无需用户手工填写 `step_hours`），统计**峰值外购电功率（`kW`）**、**累计外购电量（`kWh`）**与**越限步数（`-`）**，并将双语 `{"zh-CN", "en-US"}` 自描述评价报告写入 `/work/out/evaluation_report.json`。

可点击下载完整示例归档包 [**`example-peak-audit.algorithm.zip`**](/downloads/example-peak-audit.algorithm.zip)（仅依赖 Python 3.12 标准库，零私有 `iesplan` 依赖）。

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

声明契约消费与产出版本、静态输出指标目录 `indicators`、带 `unit` 标注的参数 Schema、入口命令 `python3 evaluate.py`、容器配额与离线自检夹具路径：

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

### 3. 主程序 `evaluate.py`（纯 Python 3.12 标准库）

代码直接从 `/work/in/request.json` 读取 `time_axis.step_hours` 与 `unit_conversions`，并在 `ies.evaluation-report@1.0.0` 中输出中英文双语标签（前端结果页签与 Excel 导出均会自动按当前语言渲染）：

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

### 4. 本地离线 CLI 自检、静态校验与上传

在打包提交前，可在本地直接指定环境变量运行命令行自检（无需启动 Docker 或连接 pIES）：

```bash
PIES_WORK_IN=tests/minimal/in PIES_WORK_OUT=/tmp/peak_audit_out python3 evaluate.py
```

测试夹具 `tests/minimal/in/solution.json` 提供 `4` 步示例序列 `[250.0, 420.0, 600.0, 330.0]`（`request.json` 中 `time_axis.step_hours = 1.0` 并附带 `unit_conversions`，`peak_threshold_kw = 400.0`），运行后输出与 `tests/minimal/expected/evaluation_report.json` 逐字段精确一致：

| 审计指标 ID | 预期输出数值 | 单位 |
| :--- | ---: | :--- |
| `peak_grid_import_kw` | `600.0` | `kW` |
| `total_electricity_purchase_kwh` | `1,600.0` | `kWh` |
| `steps_above_threshold` | `2` | `-`（`> 400.0 kW`） |

打包为 `example-peak-audit.algorithm.zip` 后，可通过以下两种方式完成校验与上传：

- **Web 界面上传**：在 **「扩展中心 → 我的创作/草稿」** 向下滚动到 **「上传算法插件 .algorithm.zip」** 卡片，点击 **「选择 .algorithm.zip 包」**（可选填 64 位十六进制 SHA-256 校验值），再点击 **「上传插件包」**。
- **MCP 工具预校验与导入**：先调用零副作用工具 `validate_plugin_package`（校验通过返回 `valid: true`、`file_count: 8`、`test_count: 1`、`requirements_rel: null`、`entrypoint: ["python3", "evaluate.py"]`），确认无误后再调用 `import_plugin_package`。

### 5. 进阶：画布端口绑定、Copy-on-Pick 参考因子预设与动态参数序列

若您要开发面向任意项目拓扑的通用评价器（参考官方 `ies.evaluator.sample_carbon@1.3.0` 与 `ies.evaluator.carbon_reliability@1.3.0`），**不要在代码里写死端口变量名**，建议进一步启用 `v1.12.0` 的类型化绑定与预设机制：

1. **用 `project_reference` 绑定画布设备或端口**：在 `parameters_schema` 中为端口字段标注 `project_reference`（`kind: "device_interface"` 或 `"device"`，并配合 `allowed_categories`、`allowed_interface_types`、`allowed_carriers`、`unit_compatible_with` 与 `unique_targets`），计算配置页即会自动渲染画布实体/端口下拉框，并将选中的 `{"instance_id", "interface"}` 传入插件。
2. **用 `factor_reference` 与 `factor_presets` 实现常数/动态因子与 Copy-on-Pick**：在配对的因子字段标注 `factor_reference`（指定 `port_field`、`port_aggregation: "integrate_step" | "sum_step"`、`product_unit_compatible_with: "kgCO2"` 与 `allowed_modes: [data_full]`；`data_repeat` 已退役、`ies.price-series` 已合并入 `ies.device-data@1.0.0`，且严禁引用 `data_raw`），并在 `plugin.yaml` 顶层声明 `factor_presets`（如 `0.5703 kgCO2/kWh`、`2.162 kgCO2/m³`）。用户既可一键 Copy-on-Pick 写入常数因子，也可直接绑定项目「数据管理」中的逐时动态碳因子数据集列。
3. **统一消费 `time_axis.step_hours`、`unit_conversions` 与 `series_manifest.parameters`**：运行期直接从 `/work/in/request.json` 读取 `time_axis.step_hours`（或 `step_s`）与 `unit_conversions` 完成任意兼容物理单位（如 `kW`/`MW`、`kgCO2`/`tCO2`）的精准换算；若因子选用了动态数据集列，则按 `param_path`（如 `"emission_factor"` 或 `"emission_bindings.0.factor"`）从 `series_manifest.parameters` 定位平台已物化的只读 CSV `/work/in/series/parameters/<slot>.csv`（`step,value`）。完整跨字段绑定、预设与双语报告示例请参阅 [公共契约与文件格式](/zh/developer/contracts) 及官方源码 `ies.evaluator.carbon_reliability@1.3.0`。
4. **插件参数破坏性升级声明**：离线自检用例目录字段统一使用 `tests[].in`（已移除 `tests[].input` 与 `advanced`）；若后续版本对 `parameters_schema` 进行破坏性变更，可在 `plugin.yaml` 可选声明 `migration: {entrypoint, from_versions}`，由平台在插件隔离容器内以 JSON-in/JSON-out 迁移项目实例参数。

---

## 审批开关、离线自检与单活动版本规则

上传或导入本地制品后，平台会严格按照实例策略、受控构建与 **单活动版本策略** 执行治理闭环：

1. **审批门禁（`local_upload_requires_approval`）**：
   - 当实例开启 `local_upload_requires_approval = true` 时，普通成员提交的本地设备原型与插件（如 `acme.device.electric_heater@1` 与 `acme.evaluator.peak_grid_audit@1.0.0`）会进入 **`approval_status = "pending"`**、**`install_status = "pending"`** 的待审核队列（`installed = false`、`enabled = false`）。
   - **安全铁律**：在管理员进入 **「扩展中心 → 源与审批」** 点击 **「通过」** 之前，系统**不会触发任何容器构建**。
2. **受控构建与 `--network=none` 离线自检**：
   - 管理员审批通过后（或由管理员直接上传 / 实例关闭审批开关时），对于声明式设备原型直接进入 **`ready`** 状态；对于算法插件，平台基于 `pies-plugin-base` 执行受控构建（无依赖插件构建阶段亦全程 `--network=none`），随后在 **`--network=none`** 隔离容器中运行包内 `tests/` 测试用例。
   - 自检通过后状态转为 **`ready`**（例如内置 `ies.data_generator.naive@2.0.0` 可查询到 `diagnostics.selftest = "passed"` 及完整构建日志），此时团队成员即可在个人列表安装启用并调用。
3. **`build_failed` 重传与 `409` 同版本冲突保护**：
   - 若插件在构建或断网自检阶段报错（`install_status = "build_failed"`），请根据诊断详情修复压缩包后重新提交：通过 MCP `import_plugin_package` 可原地替换同版本的失败构建记录，或在 Web 上传时同步升级 `version`。
   - **一旦处于就绪等已生效状态，禁止静默覆盖**：重复提交完全相同的 `stable_id` 与精确 `version` / `revision`，后端一律返回 HTTP **`409` Conflict**，必须显式递增版本号。
4. **单活动版本策略**：
   - 本地目录针对同一 `(kind, stable_id)` 仅保留 **1 个当前生效版本**（不支持同 ID 多版本并存）；升级至更高版本/修订号时，将原子替换目录中的活动条目，但**不会影响**此前通过 Copy-on-Drop 拖入项目画布的设备节点，也**不会篡改**历史任务的只读**封存证据**。

---

## 下一步推荐

- 让 AI 助手直接协助编写、校验并导入设备模型与插件：前往 [**MCP 快速入门**](/zh/ai-mcp/mcp-quick-start)
- 核对自包含设备原型、零 SDK 插件与单活动版本策略的规范定义：查阅 [**中英文术语表**](/zh/reference/glossary)
- 了解平台整体扩展能力与契约边界：阅读 [**功能、场景与能力边界**](/zh/overview/capabilities-and-boundaries)




