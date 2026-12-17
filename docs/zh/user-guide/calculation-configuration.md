---
title: 第 4 章：计算配置
description: pIES 用户手册第 4 章：配置地区财税预设与项目覆盖（YAML）、设定规划目标/决策变量/命名约束，以及编写 12 字段计算配置、阶段插件目录与并联评价器。
---

# 第 4 章：计算配置

工作台左侧 **「参数设定」** 分组下包含 **财务配置**、**规划配置** 与 **计算配置** 三个页面，分别负责设定地区通用财税规则、规划寻优目标与约束，以及求解和评价插件流水线（每台设备的建设费、维护费、端口能源价格与月最大容量费直接在 [第 2 章：系统建模](/zh/user-guide/system-modeling) 的设备侧栏内聚配置）。**每次保存配置都会生成一条不可变修订版本（Revision）**，确保后续每次任务提交均可精确追溯。

---

## 一、财务配置：地区财税预设与项目覆盖（YAML 编辑器）

在开始配置前，先用两句工程白话区分页面上的两层财务配置（详细字段契约见 [公共契约与文件格式](/zh/developer/contracts)）：

- **地区财税预设（`FinanceProfile`）**：跨项目复用的“地区通用税制模板”，只定义增值税科目字典、抵扣池、附加税与企业所得税规则，**不含**任何具体设备造价或电价目录。
- **项目覆盖（`FinanceOverrides`）**：在选定地区预设的基础上，针对当前项目微调地方税率、期初留抵或项目级全局资金流的“增量补丁”。

打开 **「参数设定 → 财务配置」**，页内编辑器与只读生效预览均使用 **YAML 格式**（解析器兼容直接粘贴 JSON 文本）：

1. **① 选择或登记地区通用财税预设（`ies.finance-profile@1.0.0`）**：
   - 在 **「地区财税预设」** 区域从已登记列表中选择预设（如内置的 `cn_sichuan_park_2026`，包含 8 项常用税目）并点击 **「引用/切换」**；也可粘贴或编写完整地区预设 YAML 后点击 **「登记」** 再引用到本项目。
   - 地区财税预设**严禁**包含具体设备造价、能源价格目录，也**严禁**引用项目设备实例、系统方程块或建设单元 ID。核心节包括：
     - `profile`：稳定 `id`、地区标签 `region`、结算币种 `currency`、财务基准年 `base_year` 与价格含税口径 `price_basis`（`tax_inclusive` 含税价或 `tax_exclusive` 不含税价，须与设备侧栏填报的所有单价口径保持一致）；
     - `tax_categories`：**标准财税与折旧科目字典**，是连接设备 `economics` 与地区税制/折旧政策的唯一桥梁，按 `kind` 分为两类：
       - `operating`（经营/费用科目，用于存量端口 `energy_tariffs` / `max_capacity_charge`、新增设备费用化 `maintenance` 与具名收付 `cash_movements`）：声明 `display_name`、`vat_rate`、`deductible_ratio`、`credit_pool`、`cit_included`；
       - `capital`（资本化折旧科目，用于新增设备 `construction[]`、资本化 `annual_series` 大修与全局组合 `assets`）：声明 `display_name`、`vat_rate`、`deductible_ratio`、`credit_pool` 与 `depreciation`（`{method: "straight_line", life_years, residual_ratio, salvage_recovery}`）；
       - 仅当 `vat_rate` 精确为 `"0"` 时 `credit_pool` 必须为 `null`；凡 `vat_rate > 0` 的科目均须指向已声明的 `credit_pools` ID（不可抵扣普通发票请将 `deductible_ratio` 设为 `"0"`）。
     - `credit_pools`：增值税共享留抵池（`opening_credit`、`receivable_policy: end_receivable`、`refunds`）；
     - `surtaxes`：派生附加税映射（如城建税、教育费附加），按 `base_pool`（引用抵扣池）或 `base_from`（引用上游税源，二选一互斥）构成无环依赖图（DAG）；
     - `income_tax`：企业所得税全局规则（`enabled`、`rate`、`loss_carryforward_years`、`opening_losses`）。**账面直线折旧与期末残值回收严格独立于 `income_tax.enabled`**：关闭所得税仅跳过折旧抵税与税额计算，不会改变资产年末账面净值及期末残值自动回收金额；
     - `net_cashflows`（可选）：地区通用纯税后净现金项（无则写 `{}`）。
2. **② 编写项目覆盖与核对只读生效快照**：
   - **项目覆盖（`ies.finance-overrides@1.0.0`，可选）**：常规项目直接引用地区财税预设即可零覆盖运行（仅保留空覆盖文档）。当本项目存在差异化城建税档位（如市区 `7%` 改县镇 `5%`）、期初留抵税额、项目专属 `tax_categories`（如定制 8 年折旧大修科目）或需要引用具体设备实例的项目级收付公式（`amounts`、`cash_movements`、`assets`、`net_cashflows`，如按装机功率垫付流动资金或存量设备增量运维费）时，在 **「项目覆盖」** YAML 编辑器编写稀疏覆写并保存；点击 **「清空覆盖」** 可还原为纯预设裸合并。项目覆盖**禁止**修改 `currency`、`base_year` 与 `price_basis`，禁止删除预设已有科目或变更已有科目的 `kind`。
   - **当前生效配置（只读）（`ies.effective-finance-config@1.0.0`）**：展开下方只读合并快照即可核对最终生效的完整财税树。修改地区预设或项目覆盖后，请重新核对并保存 **「规划配置」** 及设备侧栏引用的 `tax_category`。

<figure class="pies-figure">
  <img src="/images/zh/b07-04-finance-config.png" alt="财务配置页面：标注①地区财税预设选择器与税目概览、②项目覆盖 YAML 编辑器与展开的当前生效配置（只读）预览" />
  <figcaption>图 4-1：「财务配置」实景（① 地区财税预设选择，② 「项目覆盖」与展开的「当前生效配置（只读）」）。</figcaption>
</figure>

::: tip 再次提示：电价与运维不在本页维护
能源分时电价、分月日曲线与按月梯度计价均直接在「系统建模」的**存量设备**侧栏配置；日常与指定年大修维护费直接在**新增设备**侧栏配置，本页不维护设备造价或电价目录。
:::

---

## 二、规划配置与系统技术方程

打开 **「参数设定 → 规划配置」** 定义优化寻优的目标函数、设备决策变量与工程约束：

1. **① 规划优化目标**：选择 **「最大化」**（`maximize`）或 **「最小化」**（`minimize`）并填写目标表达式。执行全周期税后净现值优化时，选择最大化并填入保留完整目标 **`system.after_tax_npv`**。普通标量财务目标可直接引用设备内聚财务分量标识符（例如 `<instance_id>__construction`、`<instance_id>__construction__<item_id>`、`<instance_id>__maintenance`、`<instance_id>__maintenance__<item_id>`、`<instance_id>__<interface_id>__energy_purchase` / `energy_sale` / `max_capacity_charge`）或命名金额。
2. **② 规划决策变量与边界表格**：逐项添加需要优化的设备容量或参数变量，填写唯一变量名、选择目标设备实例及可优化参数，并按需填入上下界十进制数值（留空表示不设该侧项目边界，系统绝不自动补零或填默认值）。

<figure class="pies-figure">
  <img src="/images/zh/b06-04-finance-planning.png" alt="规划配置页面：标注①规划优化目标表达式 system.after_tax_npv 与②设备决策变量及其上下界表格" />
  <figcaption>图 4-2：「规划配置」上半区（① 优化目标函数，② 规划决策变量及上下界表格）。</figcaption>
</figure>

3. **① 命名规划约束**：向下滚动至 **「命名规划约束」** 卡片，点击添加线性或比例约束（例如 `battery_2h_ratio` 约束 `bat_energy == 2 h * bat_power`，强制储能按 2 小时倍率联动选型）。

<figure class="pies-figure">
  <img src="/images/zh/b06-04b-planning-constraint.png" alt="命名规划约束卡片：标注①储能 2 小时倍率命名规划约束配置区" />
  <figcaption>图 4-3：「规划配置 → 命名规划约束」添加储能倍率等工程联动约束（① 约束条目）。</figcaption>
</figure>

4. **可选建设单元、逐步/金额关系与系统技术方程**：
   - **可选建设单元（`construction_units`）**：常规无固定入场费的连续容量规划无需配置。当新建设备存在非零固定建设费 `fixed > 0` 或正的最小起建门槛（半连续区间 `{0} ∪ [L, U]`）时，可在「完整 YAML 文档」声明 `construction_units`（`mode: optional` 或 `mandatory`）；归属 `optional` 单元的新建设备在未选建（`z = 0`）时，其名下全部 `construction[]` 与 `maintenance[]` 费用自动归零，且已连接外部端口流量必须归零。
   - **逐步/金额约束与系统技术方程**：跨实例的逐步端口约束（`step_relation`）或金额预算约束（`amount_relation`）可切换至 **「完整 YAML 文档」** 编辑（表单未展开的合法字段会自动保留）；如需声明跨设备能量分配、来源账户或输出系统辅助序列，可在 **「系统技术方程」** 编辑器填写 `system_equations` 与 `outputs` 片段。
5. 点击 **「保存规划配置」** 生成新修订号。

::: info 关于增值税分段与求解时限的说明
使用官方矩阵生成器时，不必仅为增值税和所得税的正负分段设置人工容量上限；设备技术关系与其他财务约束仍按必要边界检查。长周期优化达到运行时间上限后，若已有可行方案，仍可在结果页查看与评价，但“已有可行解”不代表容量已证明最优，无证据的最优界或 Gap 会显示 `—`。
:::

---

## 三、计算配置（12 字段契约、阶段插件目录与并联评价器）

打开 **「参数设定 → 计算配置」** 设定求解与后置评价执行方案（**本页不包含评价年限、折现率或数据生成器配方**——数据加工在「数据管理」完成，评价年限与折现率在提交任务时确认）。计算配置严格遵循 **12 个必需顶层字段** 的单向流水线契约：

1. **① 双视图切换与阶段插件选择器**：
   - **表单编辑 vs. 完整 YAML 文档**：顶部支持一键切换（YAML 1.2 原生兼容直接粘贴 JSON）。「表单编辑」上半区填写基础计算参数（`mode`、`precision`、`time_limit_seconds`、`seed` 与 `outputs`）；下半区自动加载 `/api/ecosystem/stage-catalog`，统一展示当前账号已安装且就绪的算法插件（官方套件与第三方插件完全平权）：
     - **分步模式（求解包生成器 `generator` + 求解器 `solver`）或一体化模式（`algorithm`）**：二选一互斥；选定插件后下方按 `parameters_schema` 渲染标量参数表并同步至分槽 `options`（`{"generator": {...}, "solver": {...}}` 或 `{"algorithm": {...}}`）。
     - **行内 JSON 与工程提示**：对象与数组参数可点击 **「在 JSON 中编辑」** 原地展开编辑器，或点击 **「在 YAML 文档中查看」** 切换视图；悬停或聚焦带细虚线下划线的字段可查看双层工程说明。
     - **并联评价器（`evaluators[]`）**：可配置 `0..N` 个后置评价插件（产主财务契约 `ies.financial-evaluation@1.0.0` 的主财务评价器单次任务最多启用 **1** 个，如官方 `ies.evaluator.finance@1.2.0`；通用 `ies.evaluation-report@1.0.0` 评价器数量不限；填 `[]` 表示跳过评价仅交付工程解与步曲线），各条目独立配置 `parameters`。
   - **完整 YAML 文档**：用于直接编辑全部 12 字段（自定义 `outputs`、目录外插件精确引用或原始 `options`），与表单视图双向同步。
2. **② 显式「保存计算配置」**：填写或核对完成后，务必点击右上角 **「保存计算配置」**，界面将显示最新修订号（如 `v1`）。**新建项目的计算配置默认为空白未保存状态**，若未显式保存，前置校验会提示阻断错误且无法提交任务。

<figure class="pies-figure">
  <img src="/images/zh/b07-05-calc-config.png" alt="计算配置页面：标注①表单编辑与完整 YAML 文档切换及阶段插件选择器、②右上角保存计算配置按钮" />
  <figcaption>图 4-4：「计算配置」页面（① 双视图与阶段插件目录，② 显式「保存计算配置」按钮）。</figcaption>
</figure>

### 官方基础套件与可替换参考插件

首次冷启动默认离线安装的官方基础套件插件（`1.10.0` 及当前 `v1.11.0` 实测升级版）包括：

- **数据生成器（`data_generator`，在「数据管理」使用）**：`ies.data_generator.sample_load@1.0.0`、`ies.data_generator.tou_tariff@1.0.0`、`ies.data_generator.naive@1.0.0`、`ies.data_generator.seasonal_joint@1.0.0`、`ies.data_generator.resample@1.0.0`；
- **计算与评价阶段插件（在「计算配置」使用）**：
  - `ies.generator.highs_milp@1.3.1`（MILP 求解包生成器，直接消费自包含项目节点与冻结数据版本，支持设备内聚经济、凸/非凸按月梯度计价、最大容量费、混合维护费与期末残值自动回收）；
  - `ies.solver.highs@1.16.1`（HiGHS 数学求解器）；
  - `ies.evaluator.finance@1.2.0`（主财务评价器，直接消费自包含节点事实，与生成器保持全量手算口径一致）。

此外，还可在市场或本地引入遵循零 SDK 纯文件契约的可替换参考插件：`ies.solver.highspy_ref`（基于 `requirements.txt` 消费 `.mps` 的参考求解器）、`ies.algorithm.economic_dispatch`（带收敛记录的一体化参考算法）与 `ies.evaluator.carbon_reliability` / `ies.evaluator.sample_carbon`（自描述碳排与可靠性评价插件）。

> 提示：既有实例重建容器升级时不会自动静默覆写本地已安装官方插件；在线或离线升级步骤详见 [第 7 章：账户、管理与故障排查](/zh/user-guide/administration-and-troubleshooting)。

<!-- TODO(v2.0.0): v2.0.0 正式发布时核对随版预装官方插件精确版本号并同步更新公开契约清单 -->

### 计算配置 12 字段填写速查

| 字段 | 填写说明 |
| :--- | :--- |
| 计算模式（`mode`） | 例如 `planning` |
| 求解包生成器 / 求解器 / 一体化算法 | 分步模式选填精确版本引用（`algorithm` 置 `null`）；一体化模式选填 `algorithm`（`generator`/`solver` 置 `null`） |
| 计算精度（`precision`） | 必选：`low`、`medium` 或 `high`（无默认选择） |
| 时间限制（秒） | 求解器内部运行上限（新建项目按部署配置初值预填） |
| 随机种子（`seed`） | 可留空（提交 `null`）或填整数（禁止布尔值） |
| 输出请求（`outputs`） | 必填 JSON 数组（如 `["solution", "metrics"]`） |
| 并联评价器（`evaluators`） | JSON 数组（可为 `[]`），每项 `{evaluator, parameters}`；单次任务最多 1 个主财务评价器，通用评价器不限 |
| 分槽选项（`options`） | 可选 JSON 对象，分步模式按 `{"generator": {...}, "solver": {...}}`、一体化模式按 `{"algorithm": {...}}` 传递 |

下一步阅读：[第 5 章：校验与任务](/zh/user-guide/validation-and-tasks)。
