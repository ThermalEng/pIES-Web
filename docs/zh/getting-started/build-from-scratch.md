---
title: "工商业园区光储配置优化实战：容量计算、削峰填谷与投资回报测算"
description: 完整手把手教程：从空白项目起步，串联 data_raw 辐照 CSV 上传、naive@2.0.0 与分时电价生成器 DAG、r4 设备建模、scalar_relation 储能约束与差额优化，约 1 分钟复现光储规划流程。
---

# 从零建立项目教程

::: info 教程目标与核心收获
- **典型场景**：**办公园区光储规划入门**（`2026` 年起、5 年连续运营期共 `43,824` 步、分辨率 `1h`、`CNY` 结算）。
- **为什么选择 5 年期**：完整呈现真实多年期光储规划、储能 2 小时倍率约束、25% 企业所得税、10 年直线折旧及期末残值回收，且在普通笔记本/单机上 **约 1 分钟** 即可完成全部求解（历史基准实测：纯电网基准 `21.39 s` + 光储差额优化 `59.09 s`）。
- **前置下载**：点击下载本教程使用的标准化太阳辐照度原始文件 [**`office-solar-irradiance-1h.data.csv`**](/downloads/office-solar-irradiance-1h.data.csv)（`ies.device-data@1.0.0`、`source_mode: data_raw`、`8,760` 步全年每小时倾角辐照序列，年累计辐照量 `1,309.55 kWh/m²`）；第 2 步中将通过 `ies.data_generator.naive@2.0.0` 显式展开为 5 年期 `data_full` 数据集，电负荷与分时电价同样在界面通过内置数据生成器一键合成。
:::

::: warning 版本与截图口径说明（`v2.0.0+` / `ADR-0024`）
本文操作步骤、插件版本、数据模式与约束类型已按 pIES **`v2.0.0+`** 现行契约更新（`sample_load@2.0.0`、`tou_tariff@3.0.0`、`naive@2.0.0`、`highs_milp@1.4.1`、`highs@1.16.2`、`finance@1.3.1`、官方设备原型 **`r4`**、`data_raw` → 生成器 DAG → `data_full` 统一 `ies.device-data@1.0.0`、`energy_tariffs` 使用 `dataset_version_id`、标量规划约束统一为 `scalar_relation`）。

**图 2–图 8 的界面截图以及文中的历史基准数值**（耗时 `21.39 s` / `59.09 s`、KPI 卡片与逐年现金流表）采集自早期版本实测算例（当时界面仍展示旧版插件版本号、已退役的 `data_repeat` / `ies.price-series` 及 `ratio` 约束标签），此处**按原始实测结果如实保留**，未对历史数据做人工改写；实际操作时请以正文文字步骤与图 1 架构图为准。
:::

## 预期成果一览

按以下步骤完成建模与求解，历史基准实测得到的全局最优配置与财务收益指标如下（供建模核对参考；新版 `v2.0.0+` 逐年全运营期 `data_full` 序列完整对齐 `2026–2030` 公历日历与 `2028` 闰年，复算结果可能因输入对齐细节存在小幅差异）：

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">最优光储装机组合</div>
    <div class="pies-kpi-value">600 kWp + 400 kWh</div>
    <div class="pies-kpi-sub">光伏 600 kWp + 储能 400 kWh / 200 kW（2 h 配比）</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">增量税后净现值（NPV）</div>
    <div class="pies-kpi-value pies-kpi-value--pos">+1,504,269.97 CNY</div>
    <div class="pies-kpi-sub">相对纯电网基准差额评价 · Gap = 0.0%</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">内部收益率（IRR）</div>
    <div class="pies-kpi-value pies-kpi-value--pos">26.21%</div>
    <div class="pies-kpi-sub">界面卡片四舍五入展示 26.2% · 唯一正实根</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">动态投资回收期</div>
    <div class="pies-kpi-value">4.76 年</div>
    <div class="pies-kpi-sub">静态回收期 4.14 年 · 削峰 107.85 kW</div>
  </div>
</div>

### 端到端全链路原理图

在动手前，先通过一张全景图看清「四字段基线 → 数据生成器 DAG → 设备内聚建模 → 财税规划与差额求解」之间的同源流转关系：

<figure class="pies-figure">
  <img src="/images/diagrams/b06-scratch-dag-zh.svg" alt="从零新建项目全链路架构图：展示四字段基线锁定、data_raw 辐照 CSV 经 naive@2.0.0 与官方生成器 DAG 产出 data_full ies.device-data@1.0.0、r4 四设备交流母线建模以及差额评价求解封存" />
  <figcaption>图 1：从零建立项目全链路架构——基线锁定、<code>data_raw</code> → 生成器 DAG → <code>data_full</code>、<code>r4</code> 设备内聚经济与差额优化闭环。</figcaption>
</figure>

---

## 第 1 步：新建项目与锁定四字段基线

登录 pIES 后，在 **「项目工作台」** 点击右上角 **「新建项目」** 按钮：

1. **①** 填写项目 **「名称 *」**（如 `办公园区光储规划入门`）并确认 **「币种」** 为 `人民币 (CNY)`（单项目严格锁定单一结算币种）。
2. **②** 设定创建后永久不可更改的项目基线：**「运行起始年 *」** 填 `2026`、**「运营年限（年） *」** 填 `5`、**「计算分辨率」** 保持 `1h`（系统会自动将「情景模式」设为单情景 `single` 默认基线，无需在弹窗单独选择；`5` 年含 `2028` 公历闰年，总计 `43,824` 个小时步）。点击 **「确定」** 完成创建并进入项目工作台。

<figure class="pies-figure">
  <img src="/images/zh/b06-01-create-project.png" alt="新建项目弹窗：标注①项目名称与币种选择、②运行起始年 2026、运营年限 5 年与计算分辨率 1h 不可变基线区" />
  <figcaption>图 2：新建项目时锁定不可变基线（① 名称与币种，② 起始年 2026 / 5 年 / 1h 分辨率）。</figcaption>
</figure>

---

## 第 2 步：在「数据管理」上传原始辐照 CSV 并配置生成器 DAG

进入左侧 **「建模输入 → 数据管理」**。自 pIES `v2.0.0+` 起，所有物理运行序列与时变电价均统一为 `ies.device-data@1.0.0` 契约，且**仅允许将覆盖全运营期 `43,824` 步的 `data_full` 数据集绑定至画布设备**。本步完整演示「上传 `data_raw` 原始参考 CSV → 经生成器 DAG 展开为 `data_full`」的标准工作流：

1. **①** 先点击 **「上传数据」** 导入下载好的 [**`office-solar-irradiance-1h.data.csv`**](/downloads/office-solar-irradiance-1h.data.csv) 作为原始参考序列，再点击 **「生成数据序列」** 依次添加 **3 份** 生成器配方：
   - **原始屋面太阳辐照度（`office_solar_irradiance_raw`，上传源数据）**：标准 `ies.device-data@1.0.0`、`source_mode: data_raw`、`resolution: 1h`，共 `8,760` 行（`step = 0..8759`），数据列 `solar_irradiance`，单位 `W/m2`（峰值 `876.7 W/m²`，年总辐照量 `1,309.55 kWh/m²`）。`data_raw` 仅用作数据生成器上游输入，不可直接绑定至设备端口。
   - **办公园区逐时电负荷（`office_electric_load`，生成器）**：选择插件 `ies.data_generator.sample_load@2.0.0`，参数填 `peak_kw = 360`、`base_ratio = 0.25`、`seasonal_amp = 0.15`、`weekday_factor = 1.15`、`annual_growth_rate = 0.0`；插件按项目基线直接输出 `data_full` `ies.device-data@1.0.0`（`43,824` 行、列 `electricity_demand`、单位 `kW`，历史基准首年电量约 `2,225,511.92 kWh`、峰值 `475.17 kW`、谷值 `65.12 kW`）。
   - **分时购电电价（`grid_tou_tariff`，生成器）**：选择插件 `ies.data_generator.tou_tariff@3.0.0`，参数填 `unit = CNY/kWh`、`annual_escalation = 0.0`，并在全天 24 小时 `periods[]` 时段表中配置（支持尖/峰/平/谷/深谷、最小 30 分钟粒度与负电价，须完整无重叠覆盖 `00:00–24:00`）：谷段 `22:00–07:00` `0.35`、平段 `07:00–09:00` / `12:00–14:00` / `18:00–22:00` `0.72`、峰段 `09:00–12:00` / `14:00–18:00` `1.10`；插件直接输出 `data_full` `ies.device-data@1.0.0`（`43,824` 行、列 `price`、单位 `CNY/kWh`，峰谷价差 `0.75 CNY/kWh`）。
   - **5 年期太阳辐照度（`office_solar_irradiance`，生成器）**：选择插件 `ies.data_generator.naive@2.0.0`，上游列 `source` 选中 `{ dataset_id: <office_solar_irradiance_raw 的 ID>, column: "solar_irradiance" }`，保持 `scale = 1.0`、`enable_periodic_growth = false`（如需逐周期增长，可开启后选择 `growth_period` 为 `day`/`week`/`year` 并填写 `period_multiplier`）；插件按 `step % 8760` 循环展开（自动跨越 `2028` 闰年），输出 `data_full` `ies.device-data@1.0.0`（`43,824` 行、列 `solar_irradiance`、单位 `W/m2`）。
2. **②** 点击右上角 **「重新生成全部」**，系统将按数据生成器 DAG 拓扑顺序（`office_solar_irradiance_raw` → `naive@2.0.0` → `office_solar_irradiance`）在隔离容器中物化并发布不可变 `data_full` 数据集版本。
3. **③** 在下方数据集列表中确认 `office_electric_load`、`grid_tou_tariff` 与 `office_solar_irradiance` 三份 `data_full` 输出状态为 **「已同步」**（上传的 `office_solar_irradiance_raw` 显示 **「源数据」**），且全部数据集通过校验显示 **「质量良好」**。

<figure class="pies-figure">
  <img src="/images/zh/b06-02-data-generators.png" alt="早期版本数据管理页面历史截图：标注①插入数据生成器按钮、②重新生成全部按钮与③数据集状态及质量良好标识" />
  <figcaption>图 3（历史截图参考）：在「数据管理」串联数据生成器与上传 CSV（① 生成数据序列［旧截图显示为「插入数据生成器」］，② 一键再生 DAG，③ 确认已同步与质量良好）。截图采自 <code>v2.0.0+</code> 前旧界面，现行流程请按上文配置 3 个生成器输出 <code>data_full</code>。</figcaption>
</figure>

---

## 第 3 步：画布搭建 4 设备拓扑并填写设备内聚经济

切换到 **「建模输入 → 系统建模」**，从左侧「设备原型选框」拖拽以下 4 台通用设备原型（`revision: 4`，即 `r4`）到画布（拖入即执行 **Copy-on-Drop** 独立深拷贝，且 `r4` 原型已与示例 CSV 彻底解耦，**不再随克隆自动导入种子数据**）。拖入后在右侧属性栏顶部将各节点的 **「设备名称」** 依次重命名为 `grid`、`pv`、`battery`、`eload`：

| 画布实例名 | 设备原型与资产来源 | 「物理参数」与数据绑定设定 | 「经济参数」内聚费用设定 |
| :--- | :--- | :--- | :--- |
| `grid`（电网连接） | `ies.device.grid_connection@4`（`r4`）<br />**存量设备 (`existing`)** | 最大购电 `800 kW`、最大售电 `300 kW` | **购电（`electricity_import`，`purchase`）**：`energy_tariffs` 计价方式选「分时价格序列 (`time_series`)」、模式 `data_full`，通过 `dataset_version_id` 绑定 `grid_tou_tariff`（可选显式指定列 `column = price`），勾选 **「按月最大容量收费 (`max_capacity_charge`)」** 填 **`38 CNY/kW`**（税目 `power_trade`）；**售电（`electricity_export`，`sale`）**：固定 `0.32 CNY/kWh`（税目 `power_trade`） |
| `pv`（光伏） | `ies.device.pv@4`（`r4`）<br />**新增设备 (`new`)** | 额定装机由规划接管；`solar_irradiance` 绑定 `data_full` 数据集 `office_solar_irradiance`（可选 `column = solar_irradiance`）；`ambient_temperature` 默认常值 `25 °C` | **建设成本（`equipment`）**：线性 `3,500 CNY/kWp`（税目 `equip_10y`）；**年度固定运维（`routine_om`）**：`50 CNY/kWp/a`（税目 `om_service`） |
| `battery`（电池储能） | `ies.device.battery@4`（`r4`）<br />**新增设备 (`new`)** | 额定容量与功率由规划接管；充/放电效率 `0.95` / `0.95`、`initial_soc = 0.5`、`min_soc = 0.1`、`max_soc = 0.9` | **建设成本（`equipment`）**：按 `capacity_kwh` 线性 `1,200 CNY/kWh`（税目 `equip_10y`）；**年度固定运维（`routine_om`）**：`25 CNY/kWh/a`（税目 `om_service`） |
| `eload`（电负荷） | `ies.device.electric_load@4`（`r4`）<br />**存量设备 (`existing`)** | 峰值功率标称 `475.17 kW`；`electricity_demand` 绑定 `data_full` 数据集 `office_electric_load`（可选 `column = electricity_demand`） | 无（纯用能汇节点） |

> **提示：`r4` 多地区经济预设（`regional_economics`）与本教程基准口径**
> 官方 `r4` 原型内置 `CN-Mainland` 地区参考预设（例如光伏 `3,200 CNY/kWp` / 运维 `45 CNY/kWp/a`、储能 `1,100 CNY/kWh + 350 CNY/kW` / 运维 `22 CNY/kWh/a`、电网售电 `0.35 CNY/kWh`）。本教程项目采用 `CN-Sichuan` 财税预设，与 `CN-Mainland` 不完全同名，拖入画布时不阻塞且节点 `economics` 初始为空（右侧栏可只读查看 `CN-Mainland` 参考报价）；请在引用第 4.1 节财税预设后按上表显式填写教程参数，以对齐基准测算假设。

> **为什么余电上网电价设为 `0.32 CNY/kWh`（低于谷段购电价 `0.35 CNY/kWh`）？**
> 在含储能的线性规划模型中，若上网电价高于任何时段购电价，求解器在松弛阶段可能出现“低谷买电直接上网套利”或无意义充放振荡。将余电上网价设在谷电以下（`0.32 < 0.35`），既符合工程中多数园区余电低价上网或限售事实，又能让模型快速收敛。

完成以下 **4 条电力连线** 构成园区交流母线：`grid.electricity_import → eload.electricity_in`、`pv.electric_out → eload.electricity_in`、`pv.electric_out → grid.electricity_export`、`battery.electricity ↔ eload.electricity_in`（储能与负荷母线双向相连；须先完成连线，`grid` 的「经济参数」才会列出可计价端口）：

1. **①** 在画布中检查 4 台设备与 4 条蓝色电力连线完整闭合，并依次在右侧 **「物理参数」** 页签绑定上述 3 份数据集。
2. **②** 填写设备 **「经济参数」** 前，请先按第 4.1 节在 **「参数设定 → 财务配置」** 引用 `cn_sichuan_park_2026`（否则财税科目下拉框尚为空白），再回到画布选中各设备切换到右侧 **「经济参数」** 页签（如图中 `battery` 所示），按上表填入购售电价、月最大容量费、建设单价及对应税目 ID（`power_trade`、`equip_10y`、`om_service`），每台设备填写后点击底部的 **「保存经济参数」**。

<figure class="pies-figure">
  <img src="/images/zh/b06-03-modeling-economics.png" alt="系统建模画布：标注①四台设备交流母线连接拓扑与②右侧经济参数页签中储能建设与运维费用配置" />
  <figcaption>图 4：「系统建模」画布装配与内聚经济配置（① 4 设备电力连线，② 右侧「经济参数」配置）。</figcaption>
</figure>

---

## 第 4 步：绑定地区财税与设置规划目标、约束

### 4.1 绑定地区财税预设（`Finance`）

打开左侧 **「参数设定 → 财务配置」**，在「地区财税预设」下拉框选择平台内置的 **`cn_sichuan_park_2026`** 并点击 **「引用/切换」**：
- **地区与税制**：`region = CN-Sichuan`、`currency = CNY`、`base_year = 2026`、含税价格口径（`tax_inclusive`）；
- **企业所得税**：启用 `25%` 税率（`income_tax.enabled = true`），亏损可向后结转 `5` 年；
- **折旧与残值回收**：`equip_10y` 科目采用 **10 年直线折旧、5% 净残值率，并开启期末账面残值自动回收（`salvage_recovery = true`）**——由于本案例运营期仅 `5` 年，第 5 运营年末未折完的剩余账面价值将在期末自动回收入账。

### 4.2 设置规划目标与 3 个容量变量

切换到 **「参数设定 → 规划配置」**：

1. **①** 在「规划目标」卡片中，目标方向选择 **「最大化」**（`maximize`），受限声明式表达式填写 **`system.after_tax_npv`**（直接以全周期税后净现值作为优化寻优目标）。
2. **②** 在「设备决策变量与边界」添加以下 3 个规划变量：
   - `pv_cap` → 实例 `pv`，参数 `rated_capacity_kwp`，区间 `[0, 600]`，单位 `kWp`
   - `bat_energy` → 实例 `battery`，参数 `capacity_kwh`，区间 `[0, 400]`，单位 `kWh`
   - `bat_power` → 实例 `battery`，参数 `rated_power_kw`，区间 `[0, 200]`，单位 `kW`

<figure class="pies-figure">
  <img src="/images/zh/b06-04-finance-planning.png" alt="规划配置页面：标注①最大化 system.after_tax_npv 目标表达式与②pv_cap、bat_energy、bat_power 三个决策变量" />
  <figcaption>图 5：「规划配置」设定目标函数与容量寻优变量（① 最大化税后 NPV，② 3 个光储规划变量）。</figcaption>
</figure>

### 4.3 添加储能 2 小时配比约束与确认计算配置

向下滚动到 **「命名规划约束」** 卡片：

1. **①** 点击「添加约束」，新建标量关系约束 **`battery_2h_ratio`**：约束类型选择 **「标量关系（`scalar_relation`）」**（现行 `v2.0.0+` 契约统一收敛全部容量、配比与标量预算约束），表达式填 **`bat_energy == 2 h * bat_power`**，状态保持「启用」。这保证储能按工程标准 **2 小时（`0.5C`）倍率** 联动选型（若储能配 `400 kWh`，功率自动锁定 `200 kW`）。点击 **「保存规划配置」**。

<figure class="pies-figure">
  <img src="/images/zh/b06-04b-planning-constraint.png" alt="早期版本命名规划约束卡片历史截图：标注①battery_2h_ratio 约束（bat_energy == 2 h * bat_power）" />
  <figcaption>图 6（历史截图参考）：在「命名规划约束」添加 2 小时储能倍率联合约束（① 启用 <code>battery_2h_ratio</code>；现行版本约束类型请选 <code>scalar_relation</code>）。</figcaption>
</figure>

随后进入 **「参数设定 → 计算配置」**（新建项目的计算配置初始为空白未保存状态，请务必显式填写后保存）：设置 `计算模式 = planning`、`生成器精确引用 = ies.generator.highs_milp@1.4.1`、`求解器 = ies.solver.highs@1.16.2`（封装 HiGHS `1.16.1`）、`并联评价器列表 = [ies.evaluator.finance@1.3.1]`、`计算精度 = medium`、`时间限制（秒） = 300`、`输出请求 = ["solution"]`，并点击 **「保存计算配置」**。完成后点击左侧「运行求解 → 校验 → 运行校验」，确认返回 **「通过 · 0 条诊断」**。

::: tip 拓展建议：一次求解同步输出碳排与可靠性报告
除内置全税制财务评价器外，您还可在 **「扩展中心」** 安装碳排与供电可靠性等第三方评价器并在 **「计算配置」** 中直接下拉绑定画布端口与参考因子预设（或动态分时碳因子数据集），一次求解即可在结果页同步生成中英文双语碳排与可靠性报告，操作细节见 [第 4 章：计算配置](/zh/user-guide/calculation-configuration)。
:::

---

## 第 5 步：两步求解——纯电网基准 vs. 光储差额优化

由于园区包含刚性生产办公电负荷（`eload`），任何方案总支出都大于零；若直接做绝对评价，现金流恒负无法算出常规项目投资 IRR 与回收期。工程标准做法是执行 **两步差额对比（`difference`）**：

两次提交共用同一组 **「评价确认」** 参数：`建设期 = 1` 年、`运营年限 = 5` 年（自动继承）、`评价年限 = 6` 年（自动派生 `E = 1 + 5`）、`折现率 = 0.08`、`建设付款比例 = [{"t": 1, "ratio": 1}]`（建设第 `1` 年末支付 `100%` 投资）。

1. **第 1 次提交（现状纯电网基准）**：
   - 先在「规划配置」将 `pv_cap`、`bat_energy`、`bat_power` 的上下界临时均设为 `[0, 0]` 并保存（或在设备参数为 `0` 时提交 `calc` 计算任务），在「任务中心」以 **`绝对评价 (absolute)`** 提交。
   - 耗时 **`21.39 s`** 完成（`Gap = 0.0%`）：全年纯电网购电 `2,225,511.92 kWh`、最高需量 `475.17 kW`，年均电费与需量支出约 **`193.90 万 CNY/a`**，5 年期纯成本现值 **`NPV = -7,171,634.41 CNY`**（基准纯支出无 IRR，显示 `no_solution`）。
2. **第 2 次提交（光储联合规划 · 差额对比）**：
   - 回到「规划配置」恢复边界 `pv_cap ∈ [0, 600] kWp`、`bat_energy ∈ [0, 400] kWh`、`bat_power ∈ [0, 200] kW` 并保存；
   - 在「任务中心」选择任务类型 **`optimization`**，在「评价比较模式」选择 **「差额对比 (`difference`)」**，从「已完成基准任务」下拉框选中刚才完成的纯电网基准任务后点击 **「提交任务」**。
   - 耗时 **`59.09 s`** 收敛完成（对偶间隙 `3.29e-16`，界面展示 `Gap: 0.0%`）。

打开光储优化任务的 **「结果分析 → 总览」**：

- **①** 下方 **「求解状态（封存）」** 条显示 **「已证明最优」**、可行解目标值 **`1,504,269.97 CNY`**、`Gap: 0.0%`（向下滚动「规划解参数预览」可见 `pv_cap = 600.0 kWp`、`bat_energy = 400.0 kWh`、`bat_power = 200.0 kW`）。
- **②** 顶部 **核心财务 KPI 卡片** 展示差额评价成果：增量税后 **`NPV = +1,504,269.97 CNY`**、项目投资 **`IRR = 26.2%`**（精确封存值为 **`26.21%`**）、**静态回收期 `4.14 年`**、**动态回收期 `4.76 年`**。

<figure class="pies-figure">
  <img src="/images/zh/b06-05-results-overview.png" alt="光储差额优化结果分析总览页：标注①求解状态条显示已证明最优 1,504,269.97 CNY、②增量财务 KPI 卡片显示 NPV、IRR 26.2% 与回收期" />
  <figcaption>图 7：光储差额优化「结果分析 → 总览」（① 最优性证明，② 增量税后 NPV / IRR / 回收期 KPI）。</figcaption>
</figure>

### 逐年增量税后现金流与期末残值对账表（历史基准实测）

| 评价年 (`t`) | 纯电网基准净现金流 (`CNY`) | 光储候选净现金流 (`CNY`) | 增量净现金流 (`CF_c - CF_b`, `CNY`) | 增量折现现金流 (`CNY`) | 增量累计净现金流 (`CNY`) | 增量累计折现净现金流 (`CNY`) |
| :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `0` | `0.00` | `0.00` | `0.00` | `0.00` | `0.00` | `0.00` |
| `1`（建设期） | `0.00` | `-2,580,000.00` | **`-2,580,000.00`** | `-2,388,888.89` | `-2,580,000.00` | `-2,388,888.89` |
| `2`（运营第 1 年） | `-1,938,994.90` | `-1,117,161.11` | **`+821,833.79`** | `+704,590.02` | `-1,758,166.21` | `-1,684,298.87` |
| `3`（运营第 2 年） | `-1,938,994.90` | `-1,117,220.06` | **`+821,774.85`** | `+652,351.37` | `-936,391.36` | `-1,031,947.50` |
| `4`（运营第 3 年，闰年） | `-1,943,433.31` | `-1,119,646.66` | **`+823,786.65`** | `+605,507.78` | `-112,604.70` | `-426,439.72` |
| `5`（运营第 4 年） | `-1,938,993.06` | `-1,117,217.28` | **`+821,775.78`** | `+559,286.79` | `+709,171.08` | `+132,847.07` |
| `6`（运营第 5 年，含残值） | `-1,938,993.06` | `+237,282.72` | **`+2,176,275.78`** | `+1,371,422.90` | `+2,885,446.86` | **`+1,504,269.97`** |

::: tip 第 6 年增量现金流为什么跃升至 `+2,176,275.78 CNY`？
因 `cn_sichuan_park_2026` 中 `equip_10y` 按 **10 年直线折旧（5% 残值）** 计提，而本教程设定运营期为 `5` 年；第 5 运营年末光伏尚余 5 年未折旧账面净值 **`1,102,500.00 CNY`**、储能尚余账面净值 **`252,000.00 CNY`**，合计 **`1,354,500.00 CNY`** 自动触发期末残值回收（`821,775.78 + 1,354,500.00 = 2,176,275.78 CNY`）。可在「财务与现金流 → 期末残值回收」卡片逐笔核对。
:::

---

## 第 6 步：检视逐时削峰调度曲线、应用方案与导出交付

切换到 **「工程与曲线」** 页签查看连续 `43,824` 步的物理调度结果：

1. **①** 在逐时功率调度曲线中可清晰观察到：白天光伏就地优先满足办公用电（首年光伏发电 **`785,732.46 kWh`**，自发自用率高达 **`98.71%`**，仅 `10,162.84 kWh` 余电上网）；电池储能在夜间低谷电价时段（`0.35 CNY/kWh`）充电、在白天高峰时段（`1.10 CNY/kWh`）与尖峰负荷时段放电削峰。
   - **电网购电降幅**：首年电网购电量由 `2,225,511.92 kWh` 降至 **`1,470,671.17 kWh`**（减少 **`33.92%`**）。
   - **月最大需量削峰**：电网月峰值需量由 `475.17 kW` 降至 **`367.32 kW`**（成功削峰 **`107.85 kW`**，首年需量电费由 `192,605.14 CNY` 降至 `148,719.02 CNY`）。

<figure class="pies-figure">
  <img src="/images/zh/b06-06-results-curves.png" alt="工程与曲线页签：标注①展示光伏出力、储能充放电削峰与电网购电功率的连续步序列调度波形" />
  <figcaption>图 8：「工程与曲线」实景（① 白天光伏消纳、谷充峰放与需量削峰逐时调度波形）。</figcaption>
</figure>

### 固化方案与导出报告

1. 在「结果分析」右上角可点击 **「采用此结果」** 标记推荐方案，并点击 **「应用方案」** 将最优装机（`600.0 kWp` / `400.0 kWh` / `200.0 kW`）写回工作区草稿，再去「版本历史」固化一个里程碑版本（如 `v1.0-pv-storage`）。
2. 前往左侧 **「输出归档 → 导出」**，一键导出中文或英文 21 页签完整 Excel 计算书及完整项目 `.zip` 归档包。

---

## 下一步推荐

- 若想先对比官方预置简化算例与多目标边界，可阅读 [**两个基础案例教程**](/zh/tutorials/basic-cases)
- 查阅本教程涉及的所有平台专有术语与界面按钮对照：[**中英文术语表**](/zh/reference/glossary)
- 了解系统在非凸电价、债务杠杆与多币种方面的能力边界：[**功能、场景与能力边界**](/zh/overview/capabilities-and-boundaries)
