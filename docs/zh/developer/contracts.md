---
title: 公共契约、文件格式与演进策略
description: pIES 单一权威公共契约参考：HTTP/JSON 响应与 8 字段错误信封、400/422 规则与诊断码分类、数值/时间/纯单位语法、contracts/ 全量 14 份契约文件清单与体积限额、十大公开文件格式速查及契约版本演进策略。
---

# 公共契约、文件格式与演进策略

::: info 本篇定位与阅读前提
- **单一事实源**：本页汇集 `contracts/`（`schemas/`、`diagnostics/`、`public_format.py`）中全部公开契约字段、限额、状态码与语法规则。
- **架构上下文**：若尚未了解四层平台隔离边界与后端模块职责，请先阅读 [**开发者手册与系统架构**](/zh/developer/)（[EN](/en/developer/)）。
:::

---

## 1. 单一权威公共边界（`contracts/`）

仓库根目录的 `contracts/` 是 **pIES 后端**、**无状态投稿网关** 与 **公共制品市场（`pIES-Market`）** 共用的唯一公共契约事实源。**`contracts/public_format.py` 仅依赖 Python 标准库与 PyYAML，不依赖任何 `iesplan` 内部业务代码**。

### HTTP 与 JSON 响应约定

- **编码与命名**：全程使用 UTF-8、`application/json`；所有字段名与枚举值统一小写 `snake_case`，前后端契约保持同名，不做隐式 camelCase 转换；对外实体 ID 使用不透明字符串（禁止算术运算）。
- **语义化顶层键包装**：成功 JSON 响应顶层以**一级语义键**直接表达资源含义，**禁止使用 `{data, meta}` 等通用包装**，亦不得在同一端点混用裸对象与包装对象：
  - 单资源 / 复合视图：`{project, draft, versions}`、`{task, replayed, hint}`、`{result}`、`{report, stored}`；
  - 列表与分页：`{items, total}` 或 `{items, next_cursor}`；
  - 动作与无正文响应：`{ok, ...}`，或无正文操作返回 `204 No Content`。

### 8 字段标准错误信封

所有错误响应均采用结构严格固定的 **8 字段标准错误信封**：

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

| 字段 | 类型 | 语义约束 |
| :--- | :--- | :--- |
| `code` | `string` | `<DOMAIN>-<CATEGORY>-<NNN>` 稳定诊断码（一经登记永久稳定） |
| `message_key` | `string` | 唯一绑定至 `contracts/diagnostics/messages-1.0.0.json` 的文案键（同 `code` 可对应多键，但每键只绑唯一 `code`） |
| `severity` | `enum` | `blocking` / `error` / `warning` / `info` |
| `blocking` | `boolean` | 与 `severity` 正交的独立布尔阻断标志 |
| `params` | `object` | 仅含可序列化插值参数；禁止输出堆栈、SQL、宿主机绝对路径或明文密钥 |
| `location` | `object \| null` | 可选定位对象（如 `{object_type, object_id, field, row}`） |
| `fix_hint_key` | `string` | 指向 `messages-1.0.0.json` `fix_hints` 的建议键；无对应建议时固定为空字符串 `""` |
| `ref_ids` | `string[]` | 关联追踪标识列表（无关联时为 `[]`） |

### HTTP 状态码与 `400` vs `422` 分工规则

| 状态码 | 触发边界与裁决规则 | 典型错误码前缀 |
| :--- | :--- | :--- |
| `200` / `201` / `204` | 同步读取/修改成功、资源创建成功、无正文动作成功 | — |
| `202` | 异步长任务已受理入队（如计算求解、数据集 DAG 整体重生成与 MCP Notification） | — |
| **`400`** | **请求结构与数据类型合法，但业务内容违反领域规则**（如 CSV 行数不足、时间戳乱序、生成器依赖环路 `DATA-DAG-001`、项目基线或评价期与基线不匹配、计算配置实体/因子/数据集绑定或能力校验失败 `TASK-REQ-007`、引用序列分辨率或点数不匹配 `TASK-REQ-017`） | `*-VAL-*`、`DATA-*`、`TASK-REQ-*`、`PROJ-*` |
| `401` | 未认证、会话过期或凭证混用（如持 MCP Token 访问常规 REST 端点） | `AUTH-*` |
| `403` | 已认证但角色/令牌权限不足（如默认只读 MCP 凭证尝试提交任务，或 `local` 模式访问远端市场） | `PERM-DENIED-*`、`ECO-MARKET-LOCAL-MODE` |
| `404` | 路由或目标业务资源不存在 | `RES-MISS-*`、`API-NF-*`、`ECO-MARKET-ARTIFACT-NOT-FOUND` |
| `409` | 业务状态冲突（重名、同 `(stable_id, version)` 已就绪重复提交、删除被下游生成器或最新 `CalculationConfig` 引用的数据集） | `*-CONFLICT-*`、`SYS-STORE-004`、`DATA-DAG-002` |
| `413` | 上传文件或载荷体积超过上限 | `API-REQ-001`（`ies.error.file_too_large`）、`PKG-SIZE-001` |
| **`422`** | **请求体结构、类型或 Schema 校验失败**（FastAPI/Pydantic 解析失败、必填字段缺失、未知核心字段、类型错误或枚举越界） | `API-REQ-001`、`CONFIG-VAL-001` |
| `500` | 未捕获内部异常（仅记录服务端 request ID 与堆栈，客户端返回脱敏标准错误信封） | `API-500-001`、`SYS-CFG-001` |

### 诊断码域分类（`<DOMAIN>-<CATEGORY>-<NNN>`）

核心传输与业务域覆盖 **`API`**（请求/包装/响应校验）、**`PROJ`**（项目基线、草稿命令、财务与规划配置引用）、**`TASK`**（任务队列、快照、提交绑定与分辨率/点数校验 `TASK-REQ-007` / `TASK-REQ-017`、求解失败/无可行解/超时/资源耗尽）、**`DATA`**（统一设备与价格数据 CSV、时轴及 `DATA-DAG-001` / `002`）、**`CONFIG`**（12 字段计算配置校验）、**`VALID`**（项目预检诊断，如 `VALID-CONFIG-002` 提示计算配置绑定失效或量纲不兼容）、**`OBJ`**（对象存储读写 `OBJ-WRITE-001`、损坏 `OBJ-CORRUPT-001`、引用 `OBJ-REF-001`）、**`PERM`**（权限门禁与 MCP 计算授权）、**`AUTH`**（认证、会话与账号状态）及 **`ECO`**（扩展生态、SVG 安全、SHA-256 与 Market 兼容检查）；建模与装配细节进一步细分为 **`ASM`**、**`MOD`**、**`EXPR`**、**`RES`**、**`SEC`** 与 **`SYS`**。

### 精确数值、时间轴、纯单位与 YAML 1.2 规则

1. **数值与金额**：
   - 精确金额、费率与比例原子 `{value, unit}` 中的 `value` 必须使用**十进制定点字符串**（禁止 `float`、`NaN`、`Infinity`、`null` 与前后空白）；
   - 物理连续量使用**有限 JSON number**（`check_finite_json` 递归拒绝 `NaN`/`Inf`/`-Inf`）；比例在 API 规范口径统一为 `0..1`；整数计数与年份必须为 JSON integer（拒绝布尔值与隐式字符串转数字）。
2. **时间与无时区步长轴**：
   - HTTP 元数据与审计时间戳统一使用带 `Z` 的 **ISO 8601 UTC 字符串**；
   - 计算与数据 CSV 序列统一采用**无时区、从 `step = 0` 连续以 `+1` 递增**的离散步轴，由不可变四字段 `project_baseline`（`resolution`、`start_year`、`operation_years`、`scenario_mode`）按公历逐年推导（含闰年 2 月 29 日）唯一确定全运营期总步数，预处理绝不隐式重采样或插值补点。
3. **纯单位字符串语法（`contracts/public_format.py`）**：
   - 去首尾空白后长度 **`1..64`** 字符，严格来自 `PUBLIC_UNIT_VOCABULARY`；
   - 支持乘号 `·` 或 `*`、中文乘数前缀（`百`/`千`/`万`/`亿`）及连续除法（`a/b/c` 自动归一为 `a/(b·c)`）；词表顺序优先（如 `度` 优先归一为能量 `kWh` 而非角度 `deg`，`m3` → `m³`，`m2` → `m²`，无量纲写 `"1"` 或 `"-"`）；
   - **碳排放与无量纲扩展（`v1.12.0`）**：质量词表新增 **`kgCO2`**（`mass` 类、`to_si = 1.0`，别名 `kgco2` / `千克二氧化碳` / `kgCO₂` / `kgCO2e`），原生支持 `kgCO2/kWh`、`kgCO2/m³`、`tCO2/MWh`、`tCO2/GJ` 等复合单位；无量纲 **`%`**（`to_si = 0.01`）与 **`1` / `-`**（`to_si = 1.0`）具有相同空量纲（`dims == {}`），可在量纲兼容性检查中互通；
   - **禁止括号、空段、未注册符号或数值前缀**（如 `25 °C`、`0.35元/kWh` 一律拒绝）；
   - **仿射温标约束**：`°C` / `℃` / `C` / `F` 仅允许独立出现，温差或复合单位必须使用绝对温标 **`K`**（`kW/K` 合法，`kW/°C`、`°C/h`、`kW/F` 均拒绝）。
4. **YAML 1.2 安全子集与容器归档校验**：
   - 由 `load_safe_yaml`（`StrictYaml12SafeLoader`）强制：UTF-8、LF 换行、两空格缩进，**禁止 Tab、YAML 锚点 `&`、别名 `*`、合并键 `<<`、重复键与多文档流**；
   - `validate_safe_svg` 强制检查 UTF-8 合法 XML `<svg>`，禁止 `<!DOCTYPE`/`<!ENTITY`、`<script>`、`<foreignObject>`、`on*` 事件属性与 `javascript:` / `data:text/html` URI；
   - `check_archive_entry_name` 与 `check_relative_path` 强制拦截绝对路径、反斜杠与 `..` ZipSlip 路径逃逸。

---

## 2. `contracts/` 全量契约与限额清单

### 2.1 `contracts/schemas/` 全量 14 份契约文件（13 份 Schema + 1 份语义字典）

| 文件名（`contracts/schemas/`） | `$id` / `schema` 标识 | 契约定位与核心约束摘要 | 主要生产者 → 消费者 |
| :--- | :--- | :--- | :--- |
| `device-model-1.0.0.schema.json` | `ies.device-model/1.0.0` | 闭合 Schema（`additionalProperties: false`）：声明式自包含设备原型（`device` 含 6 分类/`tier`/`tags`、`properties`、`interfaces`、`equations`、可选 `asset_origin`/`predefined_interfaces`（仅 `constant`）/`regional_economics`）；已退役 `inputs`、旧单块 `economics` 与包内 `data/*.csv` | 作者 / Market / 画布另存 → `devices` / 网关 / `pIES-Market` |
| `plugin-1.0.0.schema.json` | `ies.algorithm-plugin/1.0.0` | 统一计算插件清单（`plugin.yaml`）：覆盖 5 类 `kind`、`consumes`/`produces`、`output_contract`、`capabilities`、可选 `indicators[]`/`factor_presets[]`/`parameter_presets[]`/`migration`、`runtime.entrypoint`、`parameters_schema`（含递归 `unit`/`project_reference`/`factor_reference`/`data_reference`）、资源与 `tests[].in`（已移除 `advanced` 与 `tests[].input`） | 插件作者 → `ecosystem` / `job_runner` / 网关 / `pIES-Market` |
| `calculation-config-1.0.0.schema.json` | `ies.calculation-config/1.0.0` | 12 必需顶层字段计算配置：严格互斥 `generator + solver` 与 `algorithm`、并联 `evaluators[]`、分槽 `options`、`seed`（禁布尔值）、`outputs` | Web / MCP / 项目包 → `configuration` / `CalcSnapshot` |
| `data-generator-input-1.0.0.schema.json` | `ies.data-generator-input/1.0.0` | `data_generator` 断网容器只读 `/work/in/context.json`：含 `target_dataset_id`、`output_csv_dataset_id`、`project_baseline`、`expected_output` 与 `resolved_references`（含 `persisted`/`current_batch`） | `backend` 调度层 → `data_generator` 容器 |
| `solver-bundle-1.0.0.schema.json` | `ies.solver-bundle/1.0.0` | 解耦后的 `bundle.yaml` 清单：`bundle{generator, contract}`、`inputs[]`（限 `input/` 下相对路径）、`outputs[]`（限 `output/` 下且必含 `output/primal_solution.json`） | `generator` 容器 → `SolverRuntime` / `solver` 容器 |
| `variable-map-header-1.0.0.schema.json` | `ies.variable-map/1.0.0` | `input/parameters.json` 元数据头（配对 `input/parameters.jsonl` 0-based 流式 NDJSON 记录）：目标线性换算 `objective_scale`（非 0）/`objective_offset`、`column_count` 与精度 | `generator` 容器 → `backend` 子进程 `ResultAdapter` |
| `primal-solution-1.0.0.schema.json` | `ies.primal-solution/1.0.0` | 求解器无关标准原变量解：严格按输入模型 **0-based 原始列序**输出 `values[]`，附 `math_status`、`termination_reason`、`best_bound`、`relative_gap` 与 `receipt` | `solver` 容器 → `backend` 子进程 `ResultAdapter` |
| `engineering-solution-1.0.0.schema.json` | `ies.engineering-solution/1.0.0` | 业务单位标准工程解：含 `solver_summary` 及（当 `has_feasible_solution == true` 时必填的）`construction_units`、`series`、`system_series` 与可选 `metrics` | `ResultAdapter` / `algorithm` 容器 → `evaluator` / `results` |
| `financial-evaluation-1.0.0.schema.json` | `ies.financial-evaluation/1.0.0` | 主财务评价输出（单任务至多 1 个）：必填显式评价视角 `perspective`、冻结参数回显、`cost_items`、`tax_cash`（`income[].assessed`，已移除 `.tax`）、`salvage_recoveries`、`annual_net_flows` 与 `evaluation` | 财务 `evaluator` 容器 → `results` / 前端 / Excel 导出 |
| `evaluation-report-1.0.0.schema.json` | `ies.evaluation-report/1.0.0` | 第三方评价器自描述报告块（数量不限）：含 `title`、`evaluator`、`summary`、`metrics[]`、`charts[]`（`line`/`bar`/`area`/`scatter`）与 `tables[]`；全部展示文本支持纯字符串或 `$defs.localized_text`（`{"zh-CN", "en-US"}`） | 通用 `evaluator` 容器 → `results` / 前端通用渲染器 / Excel 导出 |
| `market-index-1.0.0.schema.json` | `ies.market-index/1.0.0` | 公共市场静态 `index.json` 契约：按 `oneOf` 区分 `device_model`（含 `revision` 与自动提取的 `device_summary`，含 `supported_regions` / `regional_economics_summary`）与 5 类插件（含 `version`、`consumes`/`produces`，其中 `evaluator` 可选投影 `indicators` 摘要；已移除 `compatibility.sdk`），均带 `sha256` 与 `size_bytes` | `pIES-Market` 构建 → pIES 联网客户端与静态市场页 |
| `market-submission-1.0.0.schema.json` | `ies.market-submission/1.0.0` | 无状态市场投稿网关提交元数据：区分 `device_model`（正整数 `revision`）与插件（SemVer `version`），绑定 `publisher`、`maintainer_email`、`package_filename` 与 `sha256` | 投稿客户端 / pIES → `market_gateway` |
| `publishers-1.0.0.schema.json` | `ies.publishers/1.0.0` | 市场发布者命名空间注册表（`publishers.yaml`）：绑定发布者前缀与已验证公开维护者邮箱及 `status`（`active`/`suspended`） | `pIES-Market` 仓库 → 投稿网关 / `check_pr` |
| `platform-semantics-1.0.0.json` | `ies.platform-semantics`（`1.0.0`） | 非 Schema 的权威双语平台语义字典，覆盖 **`finance`**、**`planning`**、**`calculation_config`**、**`evaluation`**、**`modeling`** **5 大领域**，经 **`GET /api/deployment/semantics`** 统一暴露 | `contracts/` → Web 帮助浮层与 MCP `get_platform_semantics` |

### 2.2 双语诊断目录与公开归档/载荷限额

- **双语诊断与修复提示词库（`contracts/diagnostics/messages-1.0.0.json`）**：`schema: ies.diagnostic-messages`、`schema_version: "1.0.0"`，由后端 MCP 诊断渲染器与前端 i18n 共同消费，包含 `messages`（`zh-CN` / `en-US`）与 `fix_hints`（`zh-CN` / `en-US` 及可选面向 AI 的 `agent` 修复提示，仅对 `{identifier}` 插值且禁止向客户端输出未解析占位符）。
- **归档体积、文档媒体与字段上限**（单一定义于 `contracts/public_format.py`，并配合应用层单文件上传上限）：

| 限额常数 / 约束项 | 权威取值 | 归属位置与作用 |
| :--- | ---: | :--- |
| `MAX_DEVICE_YAML_BYTES` | `2 MiB`（`2,097,152 B`） | 单文件 `.device.yaml` 上传与校验上限（`application/ecosystem/device_models.py`） |
| `MAX_DEVICE_ZIP_COMPRESSED_BYTES` | `16 MiB`（`16,777,216 B`） | `.device.zip` 设备原型包压缩包体上限（`public_format.py`） |
| `MAX_DEVICE_ZIP_UNCOMPRESSED_BYTES` | `64 MiB`（`67,108,864 B`） | `.device.zip` 解压总字节防压缩炸弹上限（`public_format.py`） |
| `MAX_DEVICE_ZIP_ENTRIES` | `200` 条目 | `.device.zip` 最大 ZIP 文件条目数（`public_format.py`） |
| `MAX_PLUGIN_ZIP_COMPRESSED_BYTES` | `50 MiB`（`52,428,800 B`） | `.algorithm.zip` 算法插件包压缩包体上限（`public_format.py`） |
| `MAX_PLUGIN_ZIP_UNCOMPRESSED_BYTES` | `200 MiB`（`209,715,200 B`） | `.algorithm.zip` 解压总字节上限（`public_format.py`） |
| `MAX_PLUGIN_ZIP_ENTRIES` | `1,000` 条目 | `.algorithm.zip` 最大 ZIP 文件条目数（`public_format.py`） |
| `MAX_ARTIFACT_DOC_BYTES` | `256 KiB`（`262,144 B`） | 制品内单份 `README*.md` / `CHANGELOG*.md` 上限（`public_format.py`） |
| `MAX_ARTIFACT_MEDIA_FILES` / `FILE_BYTES` | `10` 个 / 单文件 `1 MiB` | 制品配图数量与单图上限（`public_format.py`） |
| `device_tag_limits()` | `≤ 16` 个，单项 `≤ 32` 字符 | 设备 `device.tags` 数量与长度限制（读取 `device-model-1.0.0.schema.json`） |
| `PUBLIC_UNIT_MAX_LEN` | `64` 字符 | 纯单位串去空白后最大字符长度（`public_format.py`） |
| `MAX_UPLOAD_BYTES` | `512 MiB`（`536,870,912 B`） | 数据集 CSV 上传与 MCP 文件/归档接口总字节上限（`api/datasets.py`） |

### 2.3 `v1.12.0` 评价器与算法绑定扩展及容器物化规范

1. **`plugin-1.0.0.schema.json` 新增清单字段与递归参数标注**：
   - **顶层可选字段**：
     - `indicators[]`（仅限 `kind: "evaluator"`）：静态输出指标目录 `{id, label, unit, description?}`（`label` 与 `description` 为 `localized_text` `{"zh-CN"?, "en-US"?}`，`unit` 须为合法纯单位串；仅作运行前透明展示，不引入启停开关或阈值判定）。
     - `factor_presets[]`（限 `evaluator` / `algorithm`）：内建参考因子预设 `{id, label, carrier?, value, unit, basis?}`，选用时执行 **Copy-on-Pick 值拷贝**。
     - `parameter_presets[]`（限 `evaluator` / `algorithm`）：内建参数预设 `{id, label, description?, values}`，`values` 须能独立通过 `parameters_schema` 校验且不含项目特定实体或数据集 ID，选用时执行 **Copy-on-Pick**。
   - **`parameters_schema` 递归语义标注**（支持嵌套 `properties`、`items`、`oneOf` / `anyOf` / `allOf`、`$defs` / `definitions`）：
     - `unit`：为标量数值字段声明正式纯单位串（如 `kgCO2/kWh`、`kW`）。
     - `project_reference`（限 `evaluator` / `algorithm`）：绑定项目装配实体，`kind` 为 `"device"`（运行值 `{"instance_id"}`）或 `"device_interface"`（运行值 `{"instance_id", "interface"}`），支持过滤属性 `allowed_categories`（6 类设备分类）、`allowed_asset_origins`（`existing` / `new`）、`allowed_interface_types`（5 类端口类型）、`allowed_carriers`、`unit_compatible_with` 与唯一性约束 `unique_targets`。
     - `factor_reference`（限 `evaluator` / `algorithm`）：与同级 `device_interface` 端口字段 `port_field` 成对绑定，运行值为常数 `{"kind": "constant", "value", "unit"}` 或动态数据集列 `{"kind": "dataset_column", "dataset_id", "column"}`；支持 `port_aggregation: "integrate_step" | "sum_step"`（默认 `"integrate_step"`）、乘积量纲校验 `product_unit_compatible_with`（核对聚合后端口量纲 × 因子量纲）及 `allowed_modes`（经 `$defs.computation_series_mode` 严格限为 `data_full`，**已退役 `data_repeat` 与 `price_series`，严禁引用 `data_raw`**）。
     - `data_reference`：`{"kind": "dataset_column", "unit_compatible_with"?, "allowed_modes"?}`；除 `data_generator` 外（允许 `data_raw` / `data_full`），所有插件 `parameters_schema` 均通过 `$defs.no_data_raw_semantics` **严禁引用 `data_raw`**（仅允许 `data_full`）。
2. **`evaluation-report-1.0.0.schema.json` 双语本地化与协作 Schema 扩展**：
   - **双语报告文本**：新增 `$defs.localized_text`（`{"zh-CN"?: string, "en-US"?: string}`，`minProperties: 1`、`additionalProperties: false`）与 `$defs.display_text`（`string | localized_text`），覆盖 `title`、`summary`、`metrics[].label`、`charts[].{title, x_label, y_label}`、`charts[].series[].label`、`tables[].title`、`tables[].columns[].label` 及 `tables[].rows[][]` 文本单元格；前端结果页与 Excel 导出均按界面或导出语言自适应解析。
   - **装配与市场索引同步扩展**：位于 `backend/iesplan/assembly/schema/assembly-1.0.0.schema.json` 的装配 Schema（`ies.assembly@1.0.0`）为设备实例节点新增可选 `category`（6 类闭合枚举：`boundary` / `generation` / `conversion` / `storage` / `load` / `network`），随 Copy-on-Drop 一次性固化进项目供下游筛选而不回查全局设备库；`contracts/schemas/market-index-1.0.0.schema.json` 为 `evaluator` 条目新增可选 `indicators` 摘要投影（`{id, label: {zh_cn?, en_us?}, unit}`）。
3. **容器 `/work/in/request.json` 自动注入与参数序列物化**：
   - **自动注入 `unit_conversions` 与 `time_axis.step_hours`**：平台准备 `/work/in/request.json` 时，自动写入覆盖 `parameters`、绑定数据集列、Schema 声明（`unit` / `unit_compatible_with` / `product_unit_compatible_with`）及 `indicators[].unit` 的全部线性换算系数 `unit_conversions`，并注入 `time_axis.step_hours`（及 `step_s`、`point_count`、`operation_years`），评价器无需再要求用户手工传入 `step_hours`。
   - **动态参数序列物化路径与 `param_path` 转义**：`evaluators[].parameters` 与 `options.algorithm` 引用的动态数据集列按项目全运营期步长物化为只读 **`/work/in/series/parameters/<slot>.csv`**（表头 `step,value`），并在 `request.json` 的 **`series_manifest.parameters[]`** 中登记 `slot`、`param_path`、`dataset_id`、`column`、`unit`、`resolution`、`source_mode`、`point_count` 与 `path`；其中 `param_path` 以 `.` 连接各层键名和 0 起始数组下标（如 `emission_bindings.0.factor`），字段名自身含 `.` 或 `\` 时转义为 `\.` 与 `\\`（例如顶层键 `"peak.rate"` 记为 `peak\.rate`，与嵌套对象 `peak.rate` 严格区分）。

---

## 3. 十大公开文件格式工程速查

| 契约类别 | 标识与版本 | 推荐文件名 / 后缀 | 关键工程规范与硬性约束 |
| :--- | :--- | :--- | :--- |
| **1. 自包含设备原型** | `ies.device-model@1.0.0` | `*.device.yaml` / `*.device.zip` | 纯声明式无代码执行；必填 6 分类 `category`、可选 `tier`（`generic`/`specialized`）；五类端口（`in`/`out`/`bidirectional`/`predefined`/`blind`）、`properties.<pid>.role`（可选 `sizing`/`technical`/`constant`；官方 `r4` 全部 18 个 `sizing` 属性均设 `valid_range.maximum: null` 不设人工上限）、一阶 `[t]`/`[t-1]` 受限方程、按地区分键 `regional_economics`（退役旧单块 `economics`）与 `predefined_interfaces`（仅 `constant` 或 12 月 `monthly`）；禁止 `.device.zip` 携带 `data/*.csv`；禁含地区税率与执行路径；无单设备语义版本（官方 16 个设备统一为 `r4`） |
| **2. 零 SDK 算法插件包** | `ies.algorithm-plugin@1.0.0` | `plugin.yaml` + `*.algorithm.zip` | ZIP 根目录直放 `plugin.yaml`（禁嵌套外层目录与自带 `Dockerfile`）；声明 5 大 `kind`、`consumes`/`produces`、`runtime.entrypoint` 命令参数数组、`parameters_schema`、可选 `migration` 与离线 `tests[].in`（已移除 `advanced` 与 `tests[].input`）；`data_generator` 必填 `output_contract`（`source_mode` 支持常量/`{from_param}`/`{from_references}`，`fixed_columns` 列名与单位均支持 `{from_param}`）与 `data_reference` |
| **3. 标准步长 CSV** | `ies.device-data@1.0.0` | `*.data.csv` | 统一承载物理运行序列与能源价格列（已合并退役 `ies.price-series`）；无 `# device_id` 耦合、无 BOM、LF 换行；从 `step = 0` 连续递增；含 `# dataset_id`、`# source_mode`（`data_full` / `data_raw`，已退役 `data_repeat`）、`# resolution` 与逐列 `# unit.<col>`（能源价格列使用如 `CNY/kWh`、`USD/MWh`，允许负电价）；支持经 `GET /api/projects/{project_id}/datasets/{dataset_id}/versions/{version_no}/download` 按版本下载原始 CSV |
| **4. 装配与设备内聚经济** | `ies.assembly@1.0.0` | `*.assembly.yaml` | 4 字段不可变 `project_baseline`；`devices.<id>` 为 Copy-on-Drop 内联自包含节点（含可选 6 类 `category` 枚举供项目内筛选）；预定义绑定允许 `constant` / `monthly`（12 个月数值，按公历含闰日展开）/ `data_full`（`data_repeat` 已退役）；按 `asset_origin` 严格二分：**`existing`**（含虚拟边界）仅允许单向非负端口 `energy_tariffs`（3 种定价：`constant` / `time_series`（草稿用 `pricing.dataset_version_id` 替换旧 `pricing.ref`，支持可选 `column`） / `monthly_tiered`；`monthly_daily` 已退役，改为「数据管理」运行 `ies.data_generator.monthly_tou` 展开为 `time_series`）+ 可选按自然月峰值 `max_capacity_charge`；**`new`** 仅允许 `construction[]` + 混合 `maintenance[]`（`annual_constant` / `annual_series` / `interface_flow`）；支持 `connections` 与 `system_equations` |
| **5. 财务三件套** | `ies.finance-profile@1.0.0` / `ies.finance-overrides@1.0.0` / `ies.effective-finance-config@1.0.0` | `finance_profile.yaml` / `finance_overrides.yaml` / `effective_finance.yaml` | `FinanceProfile` 跨项目通用且禁止引用具体项目设备 ID；`FinanceOverrides` 稀疏覆写；确定性合并为不可变 `EffectiveFinanceConfig`（禁止手写）；`tax_categories` 分 `operating` 与 `capital`（`credit_pool == null` 当且仅当 `vat_rate == "0"`）；支持可选 `amounts`/`cash_movements`/`assets`/`net_cashflows` |
| **6. 计算配置** | `ies.calculation-config@1.0.0` | `calculation_config.json` | 精确 **12 个必需顶层字段**，无值须显式传 `null`；严格互斥 `generator + solver` 与 `algorithm`；支持 `0..N` 并联 `evaluators[]`、分槽 `options`、`precision`、`time_limit_seconds`、`seed`（禁布尔）与 `outputs`；已移除 `predictions` |
| **7. 规划配置** | 无文档头（Headerless） | `planning_config.yaml`（或项目包内嵌） | **不附加 `schema`/`schema_version` 文档头**；包含 `objective`（`sense` + 表达式，全周期税后优化固定为 `system.after_tax_npv`）、必填 `variables` 及可选 `constraints`（统一收口为 `scalar_relation`、`step_relation`、`amount_relation`，已移除旧 5 类标量约束标签）与 `construction_units`（`mandatory`/`optional`）；支持 `<instance_id>__construction` 等财务分量标识符 |
| **8. Solver Bundle 与双解契约** | `ies.solver-bundle@1.0.0` / `ies.variable-map@1.0.0` / `ies.primal-solution@1.0.0` / `ies.engineering-solution@1.0.0` | `bundle.yaml` + `input/` + `output/` | `bundle.yaml` 解耦声明输入/输出相对路径；`parameters.json` + `parameters.jsonl` 携带 0-based 列位与线性换算；`primal_solution.json` 按输入模型 **0-based 原列序**输出；经 `ResultAdapter` 还原（或由 `algorithm` 直出）为同构 `ies.engineering-solution@1.0.0` |
| **9. 财务评价与通用报告** | `ies.financial-evaluation@1.0.0` / `ies.evaluation-report@1.0.0` | `financial_evaluation.json` / `evaluation_report.json` | 单任务至多 1 个主财务评价器（必含显式 `perspective`、`cost_items`、`tax_cash`（`income[].assessed`，已移除 `.tax`）、`salvage_recoveries`、`comparison` 与 `evaluation`）；通用评价报告块数量不限，自描述 `metrics`/`charts`/`tables` 供前端通用渲染 |
| **10. 离线项目包** | `ies.project-package`（`format_version: "1.0.0"`） | `*.zip`（根含 `manifest.json`） | 打包 `project.json`、自包含 `draft.json`/`versions/`、`version_configs/`、`datasets/`（含活跃生成器配方闭包与历史版本 `provenance.generator_generation.upstream_versions` 传递闭包，依赖 `reference_paths` 重映射）及只读 `evidence/`；两阶段上传提案与原子事务确认导入，不要求目标库预装全局设备原型或 `data_generator` |

::: warning 实务提醒：与界面及 MCP 校验联动
上述 CSV、YAML 与 JSON 文件格式的边界校验规则同样直接驱动 Web 表单校验与 `/api/mcp` 工具拦截；手写或脚本生成文件时建议优先利用 `validate_device_model`、`validate_plugin_package` 或 `pies_market.check_pr` 进行静态预检。
:::

---

## 4. 契约版本规范与演进策略

### 现行公共契约稳定性准则

1. **统一 `"1.0.0"` 契约基线**：目前 `contracts/schemas/` 下全部 **14 份契约资产（13 份 JSON Schema + 1 份 `platform-semantics-1.0.0.json`）**、`messages-1.0.0.json`、`ies.assembly`、`ies.device-data`（已合并退役 `ies.price-series`）、`ies.finance-*`、`ies.project-package` 及单机运维归档 `ies.ops-backup` 均正式冻结于统一的 `"1.0.0"` 公共契约，不设隐式降级或静默字段别名（`ADR-0024` 批准的早期 `2.x` 原地收口例外见迁移政策）；不兼容的输入按当前结构、单位与业务规则返回明确诊断码与修复提示。完整版本演进、迁移分级兼容与回滚规则见 [**公开契约兼容与数据迁移政策**](/zh/developer/compatibility-and-migration)。
2. **历史封存证据永久只读**：已冻结的历史 `CalcSnapshot` 与已封存的 `Evidence` 保持只读留存供审计追溯，不会随程序升级被原地改写或强迫重算。
3. **单当前生效版本策略与项目隔离**：本地目录针对同一 `(kind, stable_id)` 仅保留 1 个当前生效版本。已拖入项目的设备节点因 **Copy-on-Drop** 已内联固化，不受后续原型库升级影响；数据生成器产出不可变 `DatasetVersion` CSV，求解与评价插件在计算配置中按精确 `<ID>@<version>` 绑定并冻结入快照。

### 语义化版本（SemVer）演进规则

公开 JSON Schema、外部 HTTP / MCP 信封与归档格式遵循标准语义化版本演进规则：

- **`MAJOR`（主版本递增）**：涉及破坏性结构调整、字段删改、语义变化或必填约束收紧，需伴随明确的版本号递增与迁移说明；
- **`MINOR`（次版本递增）**：向后兼容的可选字段扩展或新增枚举能力；
- **`PATCH`（修订号递增）**：文档澄清、正则精确化或无破坏性缺陷修复。

---

## 5. 下一步推荐

- 了解 4 层架构边界、后端模块分工与扩展校验工作流：返回 [**开发者手册与系统架构**](/zh/developer/)（[EN](/en/developer/)）
- 查阅 `v2.0.0` 契约冻结、数据升级迁移、回滚与插件兼容政策：前往 [**公开契约兼容与数据迁移政策**](/zh/developer/compatibility-and-migration)
- 按步骤动手构建设备原型与零 SDK 容器插件：前往 [**设备模型及插件入门**](/zh/developer/models-and-plugins)
- 核对 MCP 工具调用、Prompts 与三通道诊断自纠错闭环：前往 [**MCP 快速入门**](/zh/ai-mcp/mcp-quick-start)
- 核对全平台规范术语与中英文界面文案：查阅 [**中英文术语表**](/zh/reference/glossary)
