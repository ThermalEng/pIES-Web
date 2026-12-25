---
title: "综合能源系统优化目标、求解器与 MILP 参数配置"
description: pIES 用户手册第 4 章：配置地区财税预设与项目覆盖（YAML）、设定规划目标/决策变量/命名约束，以及配置求解器、计算精度与并联评价器。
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
   - 在 **「地区财税预设」** 区域从已登记列表中选择预设（如内置的 `cn_sichuan_park_2026`，包含 8 项常用税目）并点击 **「引用/切换」**；也可一键加载内置 2.0 地区财税模板（按项目地区与币种匹配中国大陆、美国、欧盟、日本、英国标准税制与折旧基线）或粘贴/编写完整地区预设 YAML 后点击 **「登记」** 再引用到本项目。当模板或自定义科目启用比例表/加速折旧（`method: "schedule"`）时，提交任务会自动校验所选生成器/算法与主财务评价器具备 `finance.schedule_depreciation` 能力。
   - 地区财税预设**严禁**包含具体设备造价、能源价格目录，也**严禁**引用项目设备实例、系统方程块或建设单元 ID。核心节包括：
     - `profile`：稳定 `id`、地区标签 `region`、结算币种 `currency`、财务基准年 `base_year` 与价格含税口径 `price_basis`（`tax_inclusive` 含税价或 `tax_exclusive` 不含税价，须与设备侧栏填报的所有单价口径保持一致）；
     - `tax_categories`：**标准财税与折旧科目字典**，是连接设备 `economics` 与地区税制/折旧政策的唯一桥梁，按 `kind` 分为两类：
       - `operating`（经营/费用科目，用于存量端口 `energy_tariffs` / `max_capacity_charge`、新增设备费用化 `maintenance` 与具名收付 `cash_movements`）：声明 `display_name`、`vat_rate`、`deductible_ratio`、`credit_pool`、`cit_included`；
       - `capital`（资本化折旧科目，用于新增设备 `construction[]`、资本化 `annual_series` 大修与全局组合 `assets`）：声明 `display_name`、`vat_rate`、`deductible_ratio`、`credit_pool` 与 `depreciation`（支持直线折旧 `{method: "straight_line", life_years, residual_ratio, salvage_recovery}` 与法定比例表/加速折旧 `{method: "schedule", rates, residual_ratio, salvage_recovery}`）；
       - 当 `vat_rate` 精确为 `"0"` 时 `credit_pool` 必须为 `null`；凡 `vat_rate > 0` 且 `deductible_ratio > 0` 的科目均须指向已声明的 `credit_pools` ID；`vat_rate > 0` 且 `deductible_ratio == 0` 时可指向抵扣池（不可抵扣普通发票）或设为 `null`（如无抵扣池销售税）。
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
能源固定单价、分时序列与按月梯度计价均直接在「系统建模」的**存量设备**侧栏配置（原 `monthly_daily` 已退役，分月典型日分时电价请先在「数据管理」通过 `ies.data_generator.monthly_tou@2.0.0` 生成全运营期 `data_full` 序列后再以 `time_series` 绑定）；日常与指定年大修维护费直接在**新增设备**侧栏配置，本页不维护设备造价或电价目录。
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

3. **① 命名规划约束**：向下滚动至 **「命名规划约束」** 卡片，点击添加标量约束（统一使用 **`scalar_relation`** 约束类型，取代原 5 类旧标签 `load_balance` / `capacity_limit` / `co2_limit` / `annual_purchase_cost_limit` / `ratio`；例如名为 `battery_2h_ratio` 的 `scalar_relation` 约束 `bat_energy == 2 h * bat_power`，强制储能按 2 小时倍率联动选型）。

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

## 三、计算配置（求解器、Schema 驱动参数绑定与并联评价器）

打开 **「参数设定 → 计算配置」** 设定求解与后置评价执行方案（**本页不包含评价年限、折现率或数据生成器配方**——数据加工在「数据管理」完成，评价年限与折现率在提交任务时确认）。新版本在原有「表单编辑 / 完整 YAML 文档」双视图基础上，全面升级为由插件契约驱动的参数编排与类型化绑定工作台：

1. **① 顶部「表单编辑 / 完整 YAML 文档」双视图切换**：
   - **表单编辑**：上半区填写基础计算参数（`mode`、`precision`、`time_limit_seconds`、`seed` 与 `outputs` 勾选）；下半区为阶段插件编排区。表单不再只能手填 JSON 文本，而是根据插件声明的 Schema 自动生成带物理单位标注的数值输入框、画布设备/端口下拉选择框、因子来源切换开关与结构化增删行（点击 **「+ 添加一项」** 增行，点击 **「移除」** 删行）。
   - **行内 JSON 与工程提示**：未带绑定标注的通用对象/数组参数，可点击 **「在 JSON 中编辑」** 就地展开双向同步的行内编辑器，或切换至 **「完整 YAML 文档」** 编辑完整配置（YAML 1.2 兼容直接粘贴 JSON）；带细虚线下划线的参数标签支持悬停或聚焦查看详细说明。
   - **输入校验防误切换**：当数值输入框格式错误或行内 JSON 存在语法问题时，系统会提示先修正参数输入错误后再切换视图或保存，防止错误状态静默丢失。
2. **② 阶段插件编排区（选择前预览输出指标）**：
   - **分步模式（求解包生成器 `generator` + 求解器 `solver`）或一体化模式（`algorithm`）**：二选一互斥；选定插件后，下方自动展开该插件的专属参数表单并同步至分槽 `options`（`{"generator": {...}, "solver": {...}}` 或 `{"algorithm": {...}}`）。
   - **并联评价器与运行前指标透明预览**：在 **「选择评价器」** 下拉框选中某评价器插件时，紧邻 **「添加评价器」** 按钮下方即只读预览其声明的 **「输出指标」** 目录（指标名称与物理单位），无需先试算即可提前了解该评价器能产出哪些结果。单次任务最多启用 **1** 个主财务评价器（如官方 `ies.evaluator.finance@1.3.1`），碳排、可靠性等通用评价报告插件数量不限；留空 `[]` 表示跳过评价仅交付工程解与步曲线。
3. **③ 右上角「保存计算配置」按钮与引用保护**：
   - 填写或绑定完成后，务必点击右上角 **「保存计算配置」** 生成最新修订号（如 `v1`），保存时系统会同步校验所有设备/端口与因子绑定的有效性。**新建项目的计算配置默认为空白未保存状态**，未显式保存将阻断后续校验与任务提交。
   - 正被计算配置引用的动态因子数据集受删除保护（尝试直接删除时将返回 **`409 DATA-DAG-002`** 拦截提示），并在项目克隆与项目包导出/导入时自动完成闭环重映射（即使目标实例尚未预装对应评价插件，导入包仍能保持数据集绑定关系完整）。

<figure class="pies-figure">
  <img src="/images/zh/b07-05-calc-config.png" alt="计算配置页面：标注①顶部「表单编辑 / 完整 YAML 文档」切换、②阶段插件编排区（含评价器选择与下方声明输出指标预览）、③右上角「保存计算配置」按钮" />
  <figcaption>图 4-4：「计算配置」页面（① 顶部「表单编辑 / 完整 YAML 文档」切换，② 阶段插件编排区与评价器声明输出指标预览，③ 右上角「保存计算配置」按钮）。</figcaption>
</figure>

### 纯 Schema 驱动参数绑定与 Copy-on-Pick 预设（以碳排评价器为例）

在配置碳排放、供电可靠性等评价器或支持参数绑定的一体化算法时，经常会用到以下三个工程概念：

- **声明输出指标（Declared Output Indicators）**：插件预先声明的产出指标名称与物理单位清单，选定评价器前即可只读预览，明确成果维度。
- **参数绑定（Parameter Binding）**：在表单中直接把插件需要的输入关联到当前项目画布上的真实设备实例、端口或动态数据集列，无需手工拼写内部 ID。
- **值拷贝预设（Copy-on-Pick Preset）**：点选插件内建的参数或参考因子预设时，系统把预设数值和单位**直接拷贝写入**当前项目配置，而不保留回指插件的动态引用；后续插件升级不会静默改动历史项目的已保存参数，保障工程计算书长期可复现。

展开已添加的评价器卡片（以 `ies.evaluator.carbon_reliability@1.3.0` 为例），可按以下三个区域完成零代码绑定配置：

1. **① 顶部「输出指标」预览条与「参数预设（Copy-on-Pick 值拷贝）」选用条**：
   - 上方只读列出当前评价器将产出的全部指标徽章（例如总二氧化碳排放量 `tCO2`、供能可靠率 `%`、可再生能源发电占比 `%` 等）；
   - 若插件提供整组参数模板，可在 **「参数预设（Copy-on-Pick 值拷贝）」** 选择模板并点击 **「应用预设」** 一键填入默认变量识别清单。
2. **② 画布设备 / 端口下拉绑定行**：
   - 在结构化增删列表（如 `emission_bindings` 绑定行，或 `renewable_devices` / `demand_devices` 设备选择列表）点击 **「+ 添加一项」**，下拉框自动按插件声明的设备分类或端口方向筛选当前画布上的有效设备/端口（例如电网购电端口 `grid.electricity_import`、燃气边界端口或光伏/负荷设备），已选目标自动防重；
   - 若画布上删除了某台已被绑定的设备，该下拉框会自动标注 **`(当前草稿未找到)`** 提醒重新选择；
   - **自动继承项目步长**：评价器与算法直接读取项目四字段基线的时间步长（`step_hours`），无需再手工填写步长参数。
3. **③ 因子来源切换与「从参考因子预设一键填入（Copy-on-Pick）」控件**：
   - 每条排放绑定行支持在 **「常数值」** 与 **「动态数据集列」** 之间一键切换：
     - 选用 **「常数值」** 时，既可直接填写数值与单位，也可通过 **「从参考因子预设一键填入（Copy-on-Pick）…」** 下拉框一键拷贝典型参考因子（例如全国电网平均排放因子 `0.5703 kgCO2/kWh`、管道天然气燃烧排放因子 `2.162 kgCO2/m³` 等）；系统会自动将匹配当前端口载能与乘积量纲的预设排在前面；
     - 选用 **「动态数据集列」** 时（如分时电网边际碳排放因子序列），下拉框自动过滤掉尚未对齐的原始导入数据（`data_raw`）和量纲不匹配的列，仅展示合规的 `data_full`（`ies.device-data@1.0.0`）数据集列（`data_repeat` 与 `ies.price-series` 已退役）；
   - **自动乘积量纲校验**：表单与后端共同校核 **`端口聚合量 × 因子单位 = 目标结果量纲`**（例如电力端口按小时步积分得到 `kW × h = kWh`，乘以 `kgCO2/kWh` 或兼容的 `tCO2/MWh`，量纲恰好等于目标结果 `kgCO2`），防止单位错配。

<figure class="pies-figure">
  <img src="/images/zh/b07-05b-evaluator-bindings.png" alt="评价器纯 Schema 驱动参数绑定与参考因子预设配置" />
  <figcaption>图 4-5：评价器纯 Schema 驱动参数绑定与参考因子预设配置（① 顶部「输出指标」预览条与「参数预设（Copy-on-Pick 值拷贝）」选用条，② 画布设备/端口下拉绑定行，③ 因子来源切换与「从参考因子预设一键填入（Copy-on-Pick）」控件）。</figcaption>
</figure>

### 官方基础套件与可替换参考插件

系统初始安装后默认启用的官方基础套件插件包括：

- **数据生成器（`data_generator`，在「数据管理」使用）**：`ies.data_generator.sample_load@2.0.0`、`ies.data_generator.tou_tariff@3.0.0`（支持自定义 30 分钟粒度时段、负电价与 24 h 完整性校验）、`ies.data_generator.monthly_tou@2.0.0`、`ies.data_generator.naive@2.0.0`（周期循环展开，支持按天/周/年逐周期倍增）、`ies.data_generator.seasonal_joint@2.0.0`、`ies.data_generator.resample@2.0.0`、`ies.data_generator.formula@1.0.0`（等长多列自定义公式合成）；
- **计算与评价阶段插件（在「计算配置」使用）**：
  - `ies.generator.highs_milp@1.4.1`（MILP 求解包生成器，直接读取设备物理与经济配置及冻结数据版本，支持设备内聚经济、凸/非凸按月梯度计价、最大容量费、混合维护费、法定比例表/MACRS 加速折旧、无抵扣池销售税与期末残值自动回收）；
  - `ies.solver.highs@1.16.2`（HiGHS 数学求解器）；
  - `ies.evaluator.finance@1.3.1`（主财务评价器，直接依据项目物理配置与分项造价核算税后现金流、折旧、税务与各项财务指标，支持法定比例表/MACRS 加速折旧与多地区多币种财税模板）。

此外，还可在「扩展中心」安装官方提供的可替换参考插件：`ies.solver.highspy_ref@1.1.0`（基于 `highspy==1.16.1` 求解 `.mps` 模型的参考求解器）、`ies.algorithm.economic_dispatch@1.1.1`（带收敛过程记录的一体化参考算法）以及 **`ies.evaluator.carbon_reliability@1.3.0`** / **`ies.evaluator.sample_carbon@1.3.0`**（声明输出指标目录与参考因子预设，支持绑定常值或逐时动态碳排放因子并输出双语评价报告的参考评价插件）。

> 提示：自 `2.0.0` 起，镜像升级重启会自动增量收敛未禁用的官方内置插件（不复活管理员已手动停用的制品）；在线或离线升级步骤详见 [第 7 章：账户、管理与故障排查](/zh/user-guide/administration-and-troubleshooting)。

### 计算配置常用字段填写速查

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
