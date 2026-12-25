---
title: "园区光伏与燃气供热、热泵供热优化案例及模型下载"
description: 深度拆解两份官方基础示范包（园区光伏与燃气供热、园区热泵供热）：对比 NPV 最大化与总成本最小化建模、设备内聚经济、固定/可变运维、IRR 语义及优化结果核对。
---

# 两个基础案例教程

::: info 教程定位与适用说明
本文基于随软件发布的两份官方基础示范包（已在 **`pIES v2.0.0`** 环境下实测核验），带您对比掌握**税后 NPV 收益最大化规划**与**纯成本最小化规划**两类核心建模范式，并逐项核对设备参数、目标表达式与财务指标口径。`v2.0.0` 示范包中的全部设备节点均已预置规范的 `category` 分类元数据（`boundary` / `generation` / `conversion` / `load`），导入后即可开箱即用绑定 `ies.evaluator.carbon_reliability@1.3.0` 等类型化评价器。（*注：文中 `5.16 s` / `5.11 s` 等耗时与截图源自首次基线实测，当前 `v2.0.0+` 官方默认套件已升级至 `highs_milp@1.4.1`、`highs@1.16.2`、`finance@1.3.1` 与 `carbon_reliability@1.3.0`。*）
:::

## 双示范包下载与核心对照

| 对比维度 | 案例 1：园区光伏与燃气供热 | 案例 2：园区热泵供热 |
| :--- | :--- | :--- |
| **示范包下载** | [**`campus-pv-gas.zip`**](/downloads/campus-pv-gas.zip) | [**`campus-heat-pump.zip`**](/downloads/campus-heat-pump.zip) |
| **四字段基线与币种** | `1h` / `2025` / `1` 年 / `single` / `CNY` | `1h` / `2025` / `1` 年 / `single` / `CNY` |
| **设备与连线规模** | 5 台设备 · 3 条连接（内置常值输入，无外部 CSV） | 4 台设备 · 3 条连接（内置常值输入，无外部 CSV） |
| **涉及能源载体** | <span class="pies-carrier pies-carrier--elec">电</span> <span class="pies-carrier pies-carrier--heat">热</span> <span class="pies-carrier pies-carrier--gas">气</span> | <span class="pies-carrier pies-carrier--elec">电</span> <span class="pies-carrier pies-carrier--heat">热</span> |
| **规划目标方向** | **最大化** `system.after_tax_npv` | **最小化** `grid1__electricity_import__energy_purchase + hp1__construction + hp1__maintenance` |
| **决策变量与边界** | `pv_cap` (`pv1.rated_capacity_kwp`) ∈ `[50, 200] kWp` | `hp_cap` (`hp1.rated_heat_kw`) ∈ `[50, 1000] kW` |
| **运维建模方式** | 仅年度固定运维（`30 CNY/kWp/a`） | 固定运维（`28 CNY/kW/a`）+ **按耗电可变运维**（`0.008 CNY/kWh`） |
| **预期最优容量** | `50.0 kWp`（`Gap = 0.0%` · 耗时 `5.16 s`） | `50.0 kW`（`Gap = 0.0%` · 耗时 `5.11 s`） |
| **建设总投资（CAPEX）** | `150,000.00 CNY` | `140,000.00 CNY` |
| **1 年期运营净现金流** | `+116,760.00 CNY`（售电净收款） | `-361,160.69 CNY`（纯电费与运维支出） |
| **1 年期税后 NPV** | `-41,888.89 CNY` | `-474,408.04 CNY` |
| **IRR 状态标签** | `out_of_domain`（超出定义域） | `no_solution`（无解） |

<figure class="pies-figure">
  <img src="/images/diagrams/b08-cases-topology-zh.svg" alt="两份官方基础示范包拓扑与经济边界对照图：左侧展示案例 1 园区光伏与燃气供热，右侧展示案例 2 园区热泵供热" />
  <figcaption>图 1：两份官方基础示范包的拓扑结构、存量/新增经济边界与预期优化结果对照。</figcaption>
</figure>

---

## 案例 1：园区光伏与燃气供热（`campus-pv-gas.zip`）

### 1.1 场景定位与项目基线

本案例展示一个典型的**收益导向型园区多能系统**：新建分布式光伏余电全额按 `0.60 CNY/kWh` 上网售电，同时由存量园区气源与燃气锅炉满足园区 `10 kW` 恒定采暖热负荷（`87,600 kWh/a`）。为了做到**零数据门槛**快速验证，案例无需上传外部 CSV 数据集，而是直接在设备节点启用预定义接口的常值（`constant`）输入模式。

- **四字段项目基线**：时间分辨率 `1h`（全年 `8,760` 步）、运行起始年 `2025`、运营年限 `1` 年、情景模式 `single`、结算币种 `CNY`。

### 1.2 设备清单、拓扑连接与内聚经济

| 设备实例 | 资产来源 | 设备原型 | 关键物理参数与常值输入 | 设备内聚经济参数 |
| :--- | :--- | :--- | :--- | :--- |
| `grid1`（电网连接） | 存量 (`existing`) | `ies.device.grid_connection@rev3` | 最大购电 `800 kW`、最大售电 `200 kW` | 售电电价（`electricity_export`，`sale`）：`0.60 CNY/kWh`（税目 `op_elec`） |
| `pv1`（光伏） | 新增 (`new`) | `ies.device.pv@rev3` | 默认装机 `100 kWp`（待优化）；参考辐照 `1000 W/m²`、STC 参考温度 `298.15 K`、温度系数 `-0.004`；常值输入 `solar_irradiance = 500 W/m²`、`ambient_temperature = 25 °C` | 建设成本（`pv_array`）：`3,000 CNY/kWp`（税目 `cap_equip`）；年度固定运维（`annual_om`）：`30 CNY/kWp/a`（税目 `op_maint`） |
| `boiler1`（燃气锅炉） | 存量 (`existing`) | `ies.device.gas_boiler@rev3` | 额定供热 `50 kW`、热效率 `η = 0.90`、低位热值 `9.97 kWh/m³` | 购热成本（`heat_out`，`purchase`）：`0.15 CNY/kWh`（税目 `op_heat`） |
| `gassupply`（园区燃气供给） | 存量 (`existing`) | `acme.device.campus_gas_supply@rev1` | 供气输出范围 `[0, 100] m³/h` | 无 |
| `heatload`（热负荷） | 存量 (`existing`) | `ies.device.heat_load@rev3` | 峰值标称 `10 kW`；常值输入 `heat_demand = 10 kW`（年用热 `87,600 kWh/a`） | 无 |

画布上共有 **3 条连接**：
1. `c-pv-grid`：`pv1.electric_out` → `grid1.electricity_export`（<span class="pies-carrier pies-carrier--elec">电</span>）
2. `c-gas-boiler`：`gassupply.gas_out` → `boiler1.gas_in`（<span class="pies-carrier pies-carrier--gas">气</span>）
3. `c-boiler-heat`：`boiler1.heat_out` → `heatload.heat_in`（<span class="pies-carrier pies-carrier--heat">热</span>）

### 1.3 财税预设、规划与计算配置

- **财务配置**：引用地区财税预设 `campus-pv-gas`（`base_year = 2025`、`currency = CNY`、`price_basis = tax_inclusive` 含税口径、`region = CN-North`、`income_tax.enabled = false`）。包含 `cap_equip`（15 年直线折旧、残值率 `0`、不开启期末残值回收）与 `op_elec`、`op_heat`、`op_maint`（增值税率均为 `0`），项目覆盖为空。
- **规划配置**：目标函数为 `maximize system.after_tax_npv`；决策变量 `pv_cap` 绑定至 `pv1.rated_capacity_kwp`，寻优区间 `[50, 200] kWp`；无额外线性约束。
- **计算配置（当前 `v2.0.0+` 官方套件）**：`mode = planning`、`generator = ies.generator.highs_milp@1.4.1`、`solver = ies.solver.highs@1.16.2`、`evaluators = [ies.evaluator.finance@1.3.1]`、`precision = medium`、`time_limit_seconds = 600`、`outputs = ["solution"]`。

### 1.4 运行步骤与界面实景

1. **导入并检查建模**：在「项目工作台」点击「导入项目包」导入 [**`campus-pv-gas.zip`**](/downloads/campus-pv-gas.zip)，打开后在「系统建模」页核对画布拓扑与 `pv1` 参数：
   - **①** 确认画布中的 5 台设备及电、热、气 3 条连线方向正确；
   - **②** 选中 `pv1`，在右侧切换 **「物理参数 / 经济参数 / 高级：端口与方程」** 核对 `500 W/m²` 常值辐照与 `3,000 CNY/kWp` 造价；
   - **③** 点击左侧 **「校验」**，运行校验确认显示 **「通过 · 0 条诊断」**。

<figure class="pies-figure">
  <img src="/images/zh/b05-02-canvas-overview.png" alt="案例 1 系统建模画布：标注①五台设备拓扑、②pv1 右侧属性页签与③左侧校验导航" />
  <figcaption>图 2：案例 1「系统建模」实景（① 5 台设备多能拓扑，② <code>pv1</code> 右侧三页签，③ 跳转校验）。</figcaption>
</figure>

2. **提交 1 年期规划任务并解读总览结果**：进入「任务中心」提交 `optimization` 任务（建设期 `0` 年、运营年限 `1` 年、评价年限 `1` 年、折现率 `0.08`、建设付款比例 `[{"t": 0, "ratio": 1}]`、评价模式 `absolute`），约 `5.16 s` 后进入「结果分析 → 总览」：
   - **①** 切换顶部四个结果分析页签：**「总览 / 财务与现金流 / 过程与税务 / 工程与曲线」**；
   - **②** 核对核心 KPI 卡片：建设总额 `150,000.00 CNY`、`NPV = -41,888.89 CNY`、`IRR` 标注 **「超出定义域（`out_of_domain`）」**；
   - **③** 核对下方「求解状态（封存）」条显示 **「已证明最优」** 与 `Gap: 0.0%`，向下滚动可见最优容量 `pv_cap = 50.0 kWp`。

<figure class="pies-figure">
  <img src="/images/zh/b05-05-results-overview.png" alt="案例 1 结果分析总览页：标注①四页签、②财务 KPI 卡片与③求解状态条" />
  <figcaption>图 3：案例 1「结果分析 → 总览」封存结果（① 四个页签，② 财务 KPI，③ 最优性证明）。</figcaption>
</figure>

3. **查看 8,760 步运行曲线**：切换至 **「工程与曲线」** 页签：
   - **①** 使用顶部 **「上一窗口 / 下一窗口 / 起始计算步 / 查看窗口」** 控件按计算步浏览任意时段原始不抽稀序列；
   - **②** 在曲线图中可见 `pv1.electric_out` 与 `grid1.electricity_export` 恒定 `25.0 kW` 且完全重合、`boiler1.heat_out` 与 `heatload.heat_in` 恒定 `10.0 kW` 且完全重合、`boiler1.gas_in` 与 `gassupply.gas_out` 恒定 `1.114 m³/h`（页面顶部同时提示重合曲线列表，点击图例可单独开关）。

<figure class="pies-figure">
  <img src="/images/zh/b08-pv-curves.png" alt="案例 1 工程与曲线页签：标注①计算步窗口导航栏与②多能步序列曲线图" />
  <figcaption>图 4：案例 1「工程与曲线」实景（① 窗口翻页与跳转控制，② 恒定 8,760 步运行曲线）。</figcaption>
</figure>

### 1.5 案例 1 预期优化结果

| 核对指标 | 预期优化结果 | 口径与工程计算核对 |
| :--- | ---: | :--- |
| 求解耗时 / 状态 / Gap | `5.16 s` · `optimal` · `0.0%` | 历史基线实测耗时约 `5.16 s`（当前默认套件：`highs_milp@1.4.1` + `highs@1.16.2`） |
| 最优光伏装机（`pv_cap`） | `50.0 kWp` | 1 年期收益低于造价，收敛于规划下界 `[50, 200]` 的 `50.0 kWp` |
| 建设总投资（CAPEX） | `150,000.00 CNY` | `50.0 kWp × 3,000 CNY/kWp`（于 `Year 0` 一次性支付） |
| 年累计光伏上网电量 | `219,000.00 kWh` | `50.0 kWp × (500 / 1000) × 8,760 h`（恒定功率 `25.0 kW`） |
| 年累计锅炉供热与耗气 | `87,600.00 kWh` / `9,762.62 m³` | `10.0 kW × 8,760 h`；耗气 `87,600 / (0.90 × 9.97) = 9,762.6212 m³` |
| 第 1 年能源收支净额 | `+118,260.00 CNY` | 光伏售电 `+131,400.00`（`× 0.60`） − 锅炉购热 `13,140.00`（`× 0.15`） |
| 第 1 年固定运维成本 | `1,500.00 CNY` | `50.0 kWp × 30 CNY/kWp/a` |
| 第 1 年运营净现金流 | `+116,760.00 CNY` | `Year 0 = -150,000.00 CNY`，`Year 1 = +116,760.00 CNY` |
| 1 年期税后 NPV（`8%` 折现） | `-41,888.89 CNY` | `-150,000.00 + 116,760.00 / 1.08 = -41,888.8889 CNY` |
| IRR 与回收期 | `out_of_domain` / 未回收 | 1 年未回本仅存负数学根，静/动态回收期均为 `not_recovered` |
| 双语 Excel 导出 | `21` 张工作表（`report-<project_id>-<task_id>.xlsx`） | 导出包含完整工程与财务明细的双语工作簿（约 `271 KB`） |

> **Excel 工作表说明**：因计算配置 `outputs` 设为 `["solution"]`（未开启独立 `metrics` 汇总），工作簿中的「主要指标」工作表会显示无指标数据；全部核心结果可在「求解状态」「设备配置」「财务摘要」「建设决策」「经济明细」「步序列目录」与「步序列值」中完整查看。

::: tip 如何将案例 1 扩展为多年期盈利测算？
在当前 1 年期基线下，每 `1 kWp` 光伏的年净收益为 `2,628 − 30 = 2,598 CNY/kWp`，折现 1 年仅 `2,405.56 CNY/kWp < 3,000 CNY/kWp` 造价，因此求解器合理地将容量压到下限 `50.0 kWp`。若想开展真实的 **10–25 年** 盈利规划研究：
1. 因项目创建时锁定的**四字段项目基线**（含 `operation_years`）不可原地修改，请返回「项目工作台」**新建项目**，将运营年限设为 `15`（或 `20`、`25`）年、分辨率设为 `1h`；
2. 按相同拓扑拖入 `pv1`、`grid1`、`gassupply`、`boiler1`、`heatload` 并填入同等造价与电价（或在「数据管理」上传真实 8,760 小时气象辐照与时变负荷 CSV）；
3. 只要运营年限 `≥ 2` 年（2 年折现净收益合计 `4,634.77 CNY/kWp > 3,000 CNY/kWp`），优化结果即会自动转向装机上限并产生正税后 NPV 与清晰正 IRR。
:::

---

## 案例 2：园区热泵供热（`campus-heat-pump.zip`）

### 2.1 场景定位与项目基线

本案例演示一个**无对外售能收入的成本最小化型电热耦合园区**：园区全部用电（`50 kW` 恒定基础电负荷 + 热泵驱动用电）均按 `0.70 CNY/kWh` 从电网购买，新建空气源/水源热泵（`COP = 3.5`）满足 `30 kW` 恒定热负荷（`262,800 kWh/a`）。案例重点展示**自定义总成本目标表达式**与**固定 + 按端口流量可变双重运维建模**。

- **四字段项目基线**：时间分辨率 `1h`（全年 `8,760` 步）、运行起始年 `2025`、运营年限 `1` 年、情景模式 `single`、结算币种 `CNY`（内置常值输入，无外部 CSV）。

### 2.2 设备清单、拓扑连接与内聚经济

| 设备实例 | 资产来源 | 设备原型 | 关键物理参数与常值输入 | 设备内聚经济参数 |
| :--- | :--- | :--- | :--- | :--- |
| `grid1`（电网连接） | 存量 (`existing`) | `ies.device.grid_connection@rev3` | 最大购电 `800 kW`、最大售电 `200 kW` | 购电电价（`electricity_import`，`purchase`）：`0.70 CNY/kWh`（税目 `op_elec`） |
| `load1`（电负荷） | 存量 (`existing`) | `ies.device.electric_load@rev3` | 峰值标称 `200 kW`；常值输入 `electricity_demand = 50 kW`（年用电 `438,000 kWh/a`） | 无 |
| `hp1`（热泵） | 新增 (`new`) | `ies.device.heat_pump@rev3` | 制热能效 `COP = 3.5`；默认额定供热 `600 kW`（待优化） | 建设成本（`heat_pump_unit`）：`2,800 CNY/kW`（税目 `cap_equip`）；年度固定运维（`annual_om`，`annual_constant`）：`28 CNY/kW/a`；**按耗电可变运维**（`running_om`，`interface_flow` 绑定 `electricity_in` 端口）：`0.008 CNY/kWh`（税目均为 `op_maint`） |
| `heatload`（热负荷） | 存量 (`existing`) | `ies.device.heat_load@rev3` | 峰值标称 `0 kW`（参数占位）；常值输入 `heat_demand = 30 kW`（年用热 `262,800 kWh/a`） | 无 |

画布上共有 **3 条连接**：
1. `c-grid-load1`：`grid1.electricity_import` → `load1.electricity_in`（<span class="pies-carrier pies-carrier--elec">电</span>）
2. `c-grid-hp1`：`grid1.electricity_import` → `hp1.electricity_in`（<span class="pies-carrier pies-carrier--elec">电</span>）
3. `c-hp-heat`：`hp1.heat_out` → `heatload.heat_in`（<span class="pies-carrier pies-carrier--heat">热</span>）

### 2.3 财税预设、规划与计算配置

- **财务配置**：引用地区财税预设 `campus-heat-pump`（`base_year = 2025`、`currency = CNY`、`price_basis = tax_inclusive`、`region = CN-North`、`income_tax.enabled = false`）。包含 `cap_equip`（15 年直线折旧、残值率 `0`）与 `op_elec`、`op_maint`（增值税率均为 `0`），项目覆盖为空。
- **规划配置**：目标方向设为 **「最小化」（`minimize`）**，声明式表达式显式累加电网购电、热泵建设成本与热泵运维支出：`grid1__electricity_import__energy_purchase + hp1__construction + hp1__maintenance`；决策变量 `hp_cap` 绑定至 `hp1.rated_heat_kw`，寻优区间 `[50, 1000] kW`。
- **计算配置（当前 `v2.0.0+` 官方套件）**：`mode = planning`、`generator = ies.generator.highs_milp@1.4.1`、`solver = ies.solver.highs@1.16.2`、`evaluators = [ies.evaluator.finance@1.3.1]`、`precision = medium`、`time_limit_seconds = 600`、`outputs = ["solution"]`。

### 2.4 操作步骤与界面实景

1. **导入示范包并检查热泵双重运维**：在「项目工作台」导入 [**`campus-heat-pump.zip`**](/downloads/campus-heat-pump.zip) 并打开，在「系统建模」页选中 `hp1`：
   - **①** 浏览 4 台设备组成的电热耦合拓扑（`grid1` 同时向 `load1` 与 `hp1` 供电，`hp1` 向 `heatload` 供热）；
   - **②** 打开右侧 **「经济参数」** 页签，核对 `hp1` 同时配置的 `2,800 CNY/kW` 建设成本、`28 CNY/kW/a` 年度固定运维，以及绑定在 `electricity_in` 端口上的 `0.008 CNY/kWh` 可变运维费用。

<figure class="pies-figure">
  <img src="/images/zh/b08-hp-canvas.png" alt="案例 2 系统建模画布：标注①四台设备电热耦合拓扑与②hp1 右侧经济参数页签" />
  <figcaption>图 5：案例 2「系统建模」实景（① 电热耦合拓扑，② <code>hp1</code> 建设成本与固定/可变双层运维参数）。</figcaption>
</figure>

2. **核对成本最小化规划配置**：点击左侧 **「参数设定 → 规划配置」** 页面：
   - **①** 确认目标方向为 **「最小化」**，受限声明式表达式为 `grid1__electricity_import__energy_purchase + hp1__construction + hp1__maintenance`；
   - **②** 核对变量 `hp_cap` 绑定至 `hp1` 的 `rated_heat_kw`，下界 `50`、上界 `1000`、单位 `kW`。

<figure class="pies-figure">
  <img src="/images/zh/b08-hp-planning.png" alt="案例 2 规划配置页面：标注①最小化目标表达式与②hp_cap 决策变量上下界设置" />
  <figcaption>图 6：案例 2「规划配置」实景（① 最小化全口径成本表达式，② <code>hp_cap</code> 变量边界 <code>[50, 1000] kW</code>）。</figcaption>
</figure>

3. **前置校验与提交优化**：前往「校验」运行校验并确认 **「通过 · 0 条诊断」**；随后在「任务中心」以相同的 1 年期参数（`optimization`、`0` 年建设期、`1` 年运营、`1` 年评价、`0.08` 折现率、`[{"t": 0, "ratio": 1}]`、`absolute`）提交任务，约 `5.11 s` 收敛完成。

4. **解读总成本与 `no_solution` 财务状态**：打开「结果分析 → 总览」：
   - **①** 下方「求解状态（封存）」条显示 **「已证明最优」**、`Gap: 0.0%`，可行解目标值为 **`501,160.69 CNY`**（恰好等于未折现总成本 `140,000.00 + 359,160.00 + 1,400.00 + 600.69`）；
   - **②** 核心财务 KPI 卡片显示 1 年期税后 `NPV = -474,408.04 CNY`、`IRR` 显示 **「无解（`no_solution`）」**（并明确提示：无解不代表求解失败，而是纯支出项目无正现金流回款）。

<figure class="pies-figure">
  <img src="/images/zh/b08-hp-results.png" alt="案例 2 结果分析总览页：标注①求解状态已证明最优与 501,160.69 CNY 目标值、②财务 KPI 卡片与 IRR 无解提示" />
  <figcaption>图 7：案例 2「结果分析 → 总览」实景（① 求解状态与成本目标值，② 财务 NPV 与 IRR 无解说明）。</figcaption>
</figure>

5. **核对电热耦合步序列**：切换至 **「工程与曲线」** 页签：
   - **①** 步序列曲线清晰反映设备物理守恒：`load1.electricity_in = 50.0 kW`；`hp1.heat_out` 与 `heatload.heat_in` 恒定 `30.0 kW`（完全重合）；按 `COP = 3.5` 计算热泵耗电功率为 `30.0 / 3.5 = 8.5714 kW`（`hp1.electricity_in`）；电网总购电为 `50.0 + 8.5714 = 58.5714 kW`（`grid1.electricity_import`）。

<figure class="pies-figure">
  <img src="/images/zh/b08-hp-curves.png" alt="案例 2 工程与曲线页签：标注①展示电网总购电 58.57 kW、基础电负荷 50 kW、热负荷 30 kW 与热泵耗电 8.57 kW 的步序列曲线图" />
  <figcaption>图 8：案例 2「工程与曲线」实景（① 电热耦合恒定功率平衡与重合曲线自动提示）。</figcaption>
</figure>

### 2.5 案例 2 预期优化结果

| 核对指标 | 预期优化结果 | 口径与工程计算核对 |
| :--- | ---: | :--- |
| 求解耗时 / 状态 / Gap | `5.11 s` · `optimal` · `0.0%` | 历史基线实测耗时约 `5.11 s`（当前默认套件：`highs_milp@1.4.1` + `highs@1.16.2`） |
| 目标函数值（未折现总成本） | `501,160.69 CNY` | 精确值 `501,160.6857 CNY`（`CAPEX + 购电 + 固定运维 + 可变运维`） |
| 最优热泵装机（`hp_cap`） | `50.0 kW` | 在 `[50, 1000] kW` 范围内取满足 `30 kW` 热负荷的最小建设下界 |
| 建设总投资（CAPEX） | `140,000.00 CNY` | `50.0 kW × 2,800 CNY/kW` |
| 年累计基础用电与热泵用电 | `438,000.00` / `75,085.71 kWh` | `load1` `50 kW × 8,760`；`hp1` `8.571429 kW × 8,760 = 75,085.7143 kWh` |
| 年累计电网购电与供热量 | `513,085.71 kWh` / `262,800.00 kWh` | 购电 `438,000 + 75,085.7143 = 513,085.7143 kWh`；供热 `30 × 8,760` |
| 第 1 年电网购电支出 | `359,160.00 CNY` | `513,085.7143 kWh × 0.70 CNY/kWh` |
| 第 1 年固定运维成本 | `1,400.00 CNY` | `50.0 kW × 28 CNY/kW/a` |
| 第 1 年可变运维成本 | `600.69 CNY` | 精确值 `600.6857 CNY`（`75,085.7143 kWh × 0.008 CNY/kWh`） |
| 第 1 年运营净现金流 | `-361,160.69 CNY` | `Year 0 = -140,000.00 CNY`，`Year 1 = -361,160.6857 CNY` |
| 1 年期税后 NPV（`8%` 折现） | `-474,408.04 CNY` | `-140,000.00 - 361,160.6857 / 1.08 = -474,408.0423 CNY` |
| IRR 与回收期 | `no_solution` / 未回收 | 全期现金流恒负无变号，数学上无实根，静/动态回收期均为 `not_recovered` |
| 双语 Excel 导出 | `21` 张工作表（`report-<project_id>-<task_id>.xlsx`） | 导出包含完整工程与财务明细的双语工作簿（约 `252 KB`） |

---

## 跨案例工程方法论总结

通过对比上述两份官方基础案例，工程团队可在正式建模时直接套用以下三条核心经验：

1. **按业务实质选择目标函数：NPV 最大化 vs. 总成本最小化**
   - 当项目具备外部售电/售热收入或存在明确节能收益差额（如 `difference` 改造对比）时，优先使用 **`maximize system.after_tax_npv`**，让平台把折现率、建设期付款节奏与财税规则直接纳入优化寻优；
   - 当项目属于纯内部保障性供能站（无外部售能营收，所有支流均为刚性成本）时，像案例 2 那样使用 **`minimize`** 累加购能、建设与运维分量，物理与经济含义更直观。
2. **准确区分 IRR 的 `out_of_domain` 与 `no_solution`**
   - **`out_of_domain`（超出定义域）**：像案例 1 那样后期有正现金流回款（`+116,760.00 CNY`），但累计回款不足以收回投资（`150,000.00 CNY`），导致方程只存在负根（`-22.16%`）；pIES 只在非负区间（`≥ 0`）求解 IRR，故显式提示超出定义域。
   - **`no_solution`（无解）**：像案例 2 那样全生命周期所有现金流均小于零（`-140,000.00`, `-361,160.69`），现金流序列从未改变正负号，数学上不存在任何 IRR 解。**两者皆属于严谨的财务提示，绝不代表求解器出错**。
3. **合理组合固定运维与端口流量可变运维**
   - 在设备节点的「经济参数 → 维护（`maintenance[]`）」中，除按装机容量计提的年度固定运维（`annual_constant`）外，还可叠加按指定端口累计能量/流量计提的可变运维（`interface_flow`，如案例 2 的 `0.008 CNY/kWh` 耗电维护费），从而在多能比选时精确反映高负荷运行的设备损耗差异。

::: tip 拓展建议：并联接入碳排与可靠性评价（`pIES v2.0.0` 实测参考）
两份示范包全部设备均已内置规范 `category` 元数据，导入后可在 **「计算配置」** 中直接添加 `ies.evaluator.carbon_reliability@1.3.0`（默认绑定电网 `0.5703 kgCO2/kWh`、天然气 `2.162 kgCO2/m³`）并同步输出中英文双语报告。在 `pIES v2.0.0` 基线实测中，两案例主求解目标保持不变（`Gap = 0.0%`），并联评价结果如下：
- **案例 1（`campus-pv-gas.zip`）**：目标值 `-41,888.89 CNY`，总碳排放 **`21.11 tCO2`**（精确值 `21.106787 tCO2`，来自 `9,762.62 m³` 天然气燃烧，电网购电 `0 kWh`），可再生能源发电占比 **`100.0%`**（`219,000.0 kWh`；因未绑定电负荷设备，供能可靠率标注不可用）；
- **案例 2（`campus-heat-pump.zip`）**：目标值 `501,160.69 CNY`，总碳排放 **`292.61 tCO2`**（精确值 `292.612783 tCO2`，来自 `513,085.71 kWh` 外购电），供能可靠率 **`100.0%`**（末端电负荷 `438,000.0 kWh`，绿电占比 `0.0%`）。

详见 [第 4 章：计算配置](/zh/user-guide/calculation-configuration)。
:::

---

## 相关阅读

- 新手 5 分钟极速体验指南：[**首次计算快速入门**](/zh/getting-started/quick-start)
- 动手构建 5 年期光储与差额评价全流程：[**从零建立项目教程**](/zh/getting-started/build-from-scratch)
- 查阅平台核心概念与按钮中英文对照：[**中英文术语表**](/zh/reference/glossary)
- 全面了解设备原型清单与 10 年期园区示范项目：[**标准产品介绍**](/zh/overview/product-introduction)
