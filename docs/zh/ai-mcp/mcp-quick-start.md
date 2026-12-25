---
title: "使用 AI Agent 进行综合能源系统优化计算：pIES MCP 接入教程"
description: 5 分钟接通外部 AI 客户端与 pIES 无状态 Streamable HTTP MCP 接口（/api/mcp）：签发受限 Bearer 凭证、加载可选 Skill 包、安全边界验证以及基于渐进式披露的端到端工程工作流。
---

# MCP 快速入门

::: info 本篇定位、验证基线与前置下载
- **适用对象**：希望通过 **AI 助手直连**协同清洗非标负荷/电价 Excel、搭建模型草稿、排查校验错误及解读**封存证据**的能源规划工程师。
- **验证基线（`pIES v2.0.0`）**：本指南工具矩阵、渐进式披露流程及示例已对照 **`pIES v2.0.0`** 核验。官方示范包设备均预置规范 `category` 元数据，AI 可直接开箱绑定 `ies.evaluator.carbon_reliability@1.3.0`（历史基准实测 `campus-pv-gas.zip`：`Gap = 0.0%`、`-41,888.89 CNY`、`21.11 tCO2` / `100.0%` 可再生能源占比；`campus-heat-pump.zip`：`Gap = 0.0%`、`501,160.69 CNY`、`292.61 tCO2` / `100.0%` 供能可靠率）。
- **官方工作流 Skill 包（可选下载）**：[**`pies-mcp-workflow.zip`**](/downloads/pies-mcp-workflow.zip)（仅提供工程操作顺序与非标 Excel 清洗检查表，不硬编码契约字典）。
:::

---

## 定位与安全模型总览

pIES 的 **MCP 协同凭证**（MCP Credential）允许外部支持 Streamable HTTP 协议的 AI 客户端通过无状态接口 **`POST /api/mcp`**（JSON-RPC 2.0）安全协同工作，同时坚守四条工程安全底线：

- **同进程无状态网关**：`/api/mcp` 与 Web 界面复用同一套后端 Application 业务层，不触发内部 HTTP 回环调用；请求仅接受 `POST`（`200 OK` 返回响应，`202` 确认 Notification），`GET` / `DELETE` 直接返回 `405 Method Not Allowed`。
- **双层权限交集收敛（`P_MCP = P_user ∩ P_token`）**：外部 AI 的有效权限严格受限于“所属用户账号权限”与“该枚令牌授权范围”的交集，**绝不会超越所属账号本身**。
- **纯载荷交互边界**：上传 CSV、`.device.yaml` 或 `.algorithm.zip` 一律通过 UTF-8 文本、文件映射或 Base64 载荷传输，**严禁传入服务端或宿主机本地文件系统路径**。
- **无内置大模型、无独立 OAuth 服务**：采用作用域受限的 Bearer 令牌鉴权（服务端仅保存单向 SHA-256 哈希），不绑死特定 AI 厂商。

<figure class="pies-figure">
  <img src="/images/diagrams/b12-mcp-security-flow-zh.svg" alt="pIES Streamable HTTP MCP 协同链路与双层权限交集模型图：展示外部 AI 客户端经无状态 POST /api/mcp 接入、双向凭证隔离、P_MCP = P_user ∩ P_token 门禁以及三级权限能力矩阵" />
  <figcaption>图 1：pIES Streamable HTTP MCP 协同链路、纯载荷边界与三级权限隔离模型。</figcaption>
</figure>

---

## 第 1 步：签发受控 MCP 凭证并下载官方 Skill 包

登录 pIES 后，点击顶部主导航 **「系统设置」**，向下滚动到 **「MCP 协同凭证」** 卡片：

1. **①** 在 **「凭证名称 \*」** 输入易辨识的客户端名称（如 `Cursor / Claude Desktop`），并在 **「有效期」** 下拉框选择 **`30 天`**、**`90 天（默认）`** 或 **`永不过期`**。
2. **②** 按实际需要决定是否勾选 **「允许提交计算任务与选定结果方案」**（默认**关闭**，强烈建议初次试用先签发只读与建模凭证，确认流程后再单独签发带计算授权的凭证），随后点击 **「生成 MCP 凭证」**。
3. **③** 可直接点击卡片右上角 **「下载官方 Skill 包 (.zip)」**，或在本站直接下载 [**`pies-mcp-workflow.zip`**](/downloads/pies-mcp-workflow.zip)。

<figure class="pies-figure">
  <img src="/images/zh/b12-01-mcp-credentials.png" alt="系统设置 MCP 协同凭证页面：标注①凭证名称与有效期字段、②允许提交计算任务与选定结果方案开关、③下载官方 Skill 包 (.zip) 按钮" />
  <figcaption>图 2：在「系统设置 → MCP 协同凭证」签发受限令牌（① 名称与有效期，② 计算提交开关，③ 下载 Skill 包）。</figcaption>
</figure>

::: warning 令牌生命周期与即时撤销规则
1. **一次性明文展示**：`pies_mcp_...` 凭证原文仅在签发成功的弹窗/提示区展示 **一次**，请立即复制保存；关闭或刷新页面后无法再次找回明文。
2. **即时撤销与在途保护**：点击凭证列表右侧 **「撤销」** 会立即阻断后续所有 `/api/mcp` 新请求，但**不会中止**此前已成功入队的在途计算任务。此外，修改账号密码或停用用户账号时，名下 MCP 凭证会自动联动失效。
:::

---

## 第 2 步：连接 AI 客户端（本机自动连接 / 公网手动配置）

生成凭证号后，按你的部署方式选择以下两种连接方式之一：

### 方式 A：本机运行（推荐，让 AI 助手自行连接）

如果 pIES 运行在你自己的电脑上（默认地址 `http://localhost:8080/api/mcp`），最省心的方法是**直接把凭证号与本地地址告诉支持 MCP 的 AI 助手**（如 Claude Desktop、Cursor 或 Antigravity），让 AI 助手自行完成连接配置，例如直接发送：

> *“帮我连接本地 pIES 的 MCP 服务，Streamable HTTP 地址是 `http://localhost:8080/api/mcp`，Bearer 凭证号是 `pies_mcp_<your_token_here>`。”*

### 方式 B：公网或远程服务器部署（建议手动配置）

如果 pIES 部署在公网或团队服务器上，为保障凭证安全，**请勿将生产凭证明文直接发进云端对话窗口**，建议在 AI 客户端的 MCP 配置文件中**手动填写** Streamable HTTP 端点与 Bearer 请求头（签发界面亦提供一键复制的配置片段）：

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

*(本机手动配置时，将 `url` 替换为 `http://localhost:8080/api/mcp` 即可。)*

### 关于加载官方 `pies-mcp-workflow` Skill 包

- **支持 Agent Skill 的客户端**（如 Claude、Cursor 或 Antigravity）：解压 [**`pies-mcp-workflow.zip`**](/downloads/pies-mcp-workflow.zip) 并放入客户端的 Skills 目录，即可获得标准建模顺序、非标 Excel 转标准步长 CSV 检查表与零 SDK 插件开发指南。
- **不支持 Skill 的客户端同样完整可用**：`/api/mcp` 会在握手 `initialize.instructions` 中实时声明凭证作用域、工作流入口和核心规则，并提供 **5 份只读引导资源**（`pies://guide/*`）与 **8 个内置提示词模板**（`prompts/list`），无需依赖本地 Skill 文件即可从服务端动态获取全部权威 Schema。

---

## 第 3 步：验证安全边界

配置完成后，建议用以下 `curl` 命令验证 `/api/mcp` 的传输隔离、参数校验与权限门禁是否按预期生效：

```bash
# 1) 验证仅接受 POST（GET 必须返回 405 Method Not Allowed 与 Allow: POST）
curl -i -H "Authorization: Bearer pies_mcp_<your_token_here>" \
  http://localhost:8080/api/mcp

# 2) 验证双向凭证隔离（MCP 凭证不可调用常规 Web REST 接口，必须返回 401）
curl -i -H "Authorization: Bearer pies_mcp_<your_token_here>" \
  http://localhost:8080/api/projects

# 3) 验证默认只读/建模凭证（allow_task_submission = false）调用提交或取消任务被拒
curl -s -X POST http://localhost:8080/api/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer pies_mcp_<readonly_token_here>" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"cancel_task","arguments":{"project_id":999999,"task_id":999999}}}'
```

| 安全验证项 | 触发动作 | 预期响应与诊断依据 |
| :--- | :--- | :--- |
| **端点方法限制** | `GET /api/mcp` | HTTP **`405 Method Not Allowed`**，响应头包含 `Allow: POST`（纯无状态请求-响应） |
| **Web REST 双向隔离** | 持 MCP Token 请求 `GET /api/projects` | HTTP **`401 Unauthorized`**，诊断码 **`AUTH-SESS-001`**（`ies.diag.auth.session_invalid`）；同理，浏览器 Session Cookie 也无法访问 `/api/mcp` |
| **协议参数拦截** | 调用 `get_project(project_id=1, detail="invalid")` | JSON-RPC 错误 **`-32602`**，`error.data.errors[]` 精确指明 `detail: 'invalid' is not one of ['summary', 'full']` |
| **默认凭证计算门禁** | 默认凭证调用 `initialize` 与 `cancel_task` / `submit_task` | `initialize.instructions` 明示 `Credential compute scope: DISABLED`；调用计算类工具返回 `result.isError = true` 与 **`PERM-DENIED-001`**（`ies.diag.perm.mcp_task_submission_required`） |
| **永久阻断的高危操作** | 删除项目、`/admin` 审批治理、改密、MCP 凭证管理 | **永久不向 MCP 暴露**（即使管理员账号签发的 MCP 凭证同样无法调用） |

---

## 第 4 步：端到端协同工作流（渐进式披露）

pIES MCP 接口采用 **「默认摘要、按需展开（Summary-First）」** 设计，大幅降低上下文 Token 消耗。一次标准的 AI 协同闭环顺序如下：

1. **握手确认权限作用域（`initialize`）**：返回协议版本 `"2025-03-26"` 与 `instructions`，明确告知当前令牌处于 `Credential compute scope: ENABLED` 还是 `DISABLED`。
2. **读取入口导览（`resources/read`）**：读取 `pies://guide/start` 获取场景路由表与核心规则。
3. **巡检项目与插件摘要（`list_projects` → `get_project` / `list_available_plugins`）**：默认 `detail="summary"` 即返回不可变四字段基线、`devices_summary[].ref`、`configs_status` 与 `versions_summary`；`list_available_plugins` 与 `get_local_artifact` 在默认摘要模式下即直接返回插件声明的 `indicators`、`factor_presets` 与 `parameter_presets`，传入 `detail="full"` 或 `plugin_ref`（用于 `list_available_plugins`）即可展开含 `unit` / `project_reference` / `factor_reference` / `data_reference` 的完整 `parameters_schema`，无需一次拉全量 JSON。
4. **零猜测编辑草稿与绑定计算配置（`get_draft_command_schema` → `update_project_draft` / `save_project_calculation_config`）**：写入草稿前先查询目标命令（如 `model.clone_prototype`）的精确入参 Schema；配置评价器时，先核对 `indicators` / `factor_presets` / `parameter_presets` 与 `parameters_schema`，按类型化引用构造 `evaluators[].parameters`（Copy-on-Pick 写入常数或绑定动态数据集列），杜绝模型幻觉字段。
5. **工程校验与授权求解（`validate_project` → `submit_task`）**：确认 `validate_project` 返回 `status: "ok"` 且 `blocks_submit: false`；获得用户明确授权并确认评价参数（`construction_period`、`discount_rate`、`construction_payments` 等）后提交求解。
6. **读取紧凑封存结果与按需切片（`get_task_result` → `get_task_result_series`）**：`get_task_result` 在默认摘要中直接呈现封存的 **`planning_objective`**（如 `maximize system.after_tax_npv`）、紧凑 **`financial_summary`**（含 `npv`、`irr`、`dynamic_payback` 等核心指标）、`planning_solution`、`hourly_refs_summary`（序列行数与条数概览）以及 **`available_financial_sections`**（可按需拉取的 `15` 个财务明细分区名称），逐时波形则通过 `get_task_result_series` 分页切片读取。

### 平台 MCP 能力矩阵一览

#### 1. `59` 个工具按 `11` 个业务域分布（`100%` 含安全注解 `annotations`，`14` 个核心工具含 `outputSchema`）

| 业务域 | 工具数 | 核心代表工具 |
| :--- | ---: | :--- |
| **Discover（发现与契约）** | `6` | `get_platform_semantics`、`list_public_contracts`、`get_public_contract`、`list_help_docs`、`get_help_doc`、`get_draft_command_schema` |
| **Catalog（公共目录）** | `4` | `list_enabled_devices`、`list_available_plugins`、`list_finance_profiles`、`get_finance_profile` |
| **Project（项目生命周期）** | `6` | `list_projects`、`get_project`、`create_project`、`clone_project`、`archive_project`、`unarchive_project` |
| **Dataset（数据与 DAG）** | `8` | `list_project_datasets`、`get_dataset_profile`、`create_dataset`、`upload_dataset_version`、`regenerate_project_datasets` |
| **Modeling（拓扑与版本）** | `4` | `update_project_draft`、`save_device_to_library`、`create_project_version`、`restore_project_version` |
| **Finance（地区财税）** | `7` | `get_project_finance_profile`、`get_project_effective_finance`、`set_project_finance_profile`、`save_project_finance_overrides` |
| **Planning &amp; Calc Config** | `4` | `get_project_planning_config`、`save_project_planning_config`、`get_project_calculation_config`、`save_project_calculation_config` |
| **Validation（前置校验）** | `1` | `validate_project` |
| **Computation（计算调度）** | `5` | `submit_task`、`cancel_task`、`retry_task`、`retry_task_evaluator`、`select_task_result` |
| **Results（结果与回填）** | `6` | `list_project_tasks`、`get_task_detail`、`get_task_inputs`、`get_task_result`、`get_task_result_series`、`apply_task_result` |
| **Extensions（扩展生态）** | `8` | `validate_device_model`、`validate_plugin_package`、`import_device_model`、`import_plugin_package`、`install_local_artifact` |

#### 2. `8` 个内置提示词（Prompts）、引导资源（Resources）与三通道自纠错

- **8 个内置 Prompts**：`inspect_project`（只读巡检）、`model_energy_project`（新建/修改建模，计算配置阶段引导先查询评价器 `indicators` / `factor_presets` / `parameter_presets` 与 `parameters_schema`，再按类型化绑定构造 `evaluators[].parameters`）、`clean_excel_to_dataset`（非标 Excel 转标准 CSV）、`configure_planning`（规划目标与约束）、`review_before_submission`（提交前核查）、`analyze_task_results`（封存结果解读）、`author_device_model`（编写设备原型）、`author_algorithm_plugin`（编写零 SDK 插件，按 `plugin_kind` 分流：`evaluator` 专项指引声明 `indicators` 与输出双语 `ies.evaluation-report@1.0.0`，`algorithm` 专项指引声明 `factor_presets` / `parameter_presets` 与实体/因子绑定及 `time_axis.step_hours`、`unit_conversions`、`series_manifest.parameters` 物化读取）。
- **5 份引导资源 + 双语手册模板**：`pies://guide/{start,concepts,modeling,results,extensions}`（其中 `pies://guide/modeling` 与 `pies://guide/extensions` 已同步评价器发现、Copy-on-Pick 预设与类型化绑定说明）、`pies://semantics/platform`、`14` 份 `pies://contracts/*.json` 以及资源模板 **`pies://manual/{locale}/{doc_id}`**。
- **插件发现与详情渐进披露（`list_available_plugins` / `get_local_artifact`）**：默认摘要模式直接呈现插件声明的 `indicators`、`factor_presets` 与 `parameter_presets`；传 `detail="full"`（或对 `list_available_plugins` 传 `plugin_ref`）即展开含 `unit` / `project_reference` / `factor_reference` / `data_reference` 标注的完整 `parameters_schema`。
- **三通道诊断自纠错闭环**：
  1. **协议与 Schema 拦截（`-32602`）**：按 `error.data.errors[].path` 与 `message` 修正入参枚举或类型；
  2. **业务工具报错（`isError: true`）**：按 `error.code`、`error.location.field` 与 `error.fix_hint` 修正草稿、配置或权限状态；
  3. **工程预检诊断（`validate_project`，`isError: false`）**：逐条修复 `report.diagnostics[]`，直到 `blocks_submit == false`。

### 可直接复制给 AI 助手的实战提示词示例

> **示例 1（数据清洗与绑定）**：
> 「请使用 `clean_excel_to_dataset` 引导流程，把我本地的《园区 2025 逐时电表.xlsx》清洗为符合 `ies.device-data` 规范的 `step = 0` 标准 CSV，并连同单位换算说明（`conversion_note`）上传到项目；上传后调用 `get_dataset_profile` 核对年累计电量、峰值功率与缺测情况，确认无误后再绑定到电负荷节点。」

> **示例 2（多方案敏感性对比与封存摘要）**：
> 「请在不改动我已冻结基准项目的前提下，使用 `apply_task_result` 派生或按光伏上限 `400 kWp`、`600 kWp`、`800 kWp` 分别准备规划配置并在我确认后提交测算；全部完成后调用 `get_task_result` 对照增量税后 NPV、IRR 与静态/动态回收期，严格依据封存证据起草汇报摘要。」

> **示例 3（为项目叠加碳排评价器并自动绑定画布端口与预设）**：
> 「请先调用 `list_available_plugins(kind="evaluator")` 检查我本地已启用的 `ies.evaluator.carbon_reliability@1.3.0`（或 `ies.evaluator.sample_carbon@1.3.0`），列出其声明的 `indicators` 与 `factor_presets` 并用 `plugin_ref` 展开完整 `parameters_schema`；再调用 `get_project` 识别画布中的外购电网连接端口、可再生发电设备与电负荷设备，从参考因子预设 Copy-on-Pick 选用 `0.5703 kgCO2/kWh` 填入 `evaluators[].parameters`，保存计算配置并运行 `validate_project` 确认无阻塞诊断。获我授权后提交任务，最终通过 `get_task_result` 读取双语碳排放与供能可靠性评价报告。」

---

## 下一步推荐

- 协同 AI 编写自包含设备原型与零 SDK 插件：前往 [**设备模型与零 SDK 插件入门**](/zh/developer/models-and-plugins)
- 对照端到端建模口径与 5 年光储基准数值：参考 [**从零建立项目教程**](/zh/getting-started/build-from-scratch)
- 核对全平台规范术语与界面文案：查阅 [**中英文术语表**](/zh/reference/glossary) 与 [**功能、场景与能力边界**](/zh/overview/capabilities-and-boundaries)


