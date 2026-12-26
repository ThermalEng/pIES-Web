---
title: "5 项能源系统经典案例实操与 PyPSA 三方对比"
description: 基于 pIES v2.0.0 实跑 5 项能源系统经典案例（光伏财评、山东现货储能、跨区通道阻塞、四区减排扩容、园区电热耦合），详解 7 步配置顺序、12 张实机截图、操作录屏及中国与 PyPSA 原参数三方量化对比。
ogImage: /images/tutorials/es-cases/10-run5-park-topology.webp
---

# 5 项能源系统经典案例实操与 PyPSA 三方对比

::: info 结论前置与历史基线口径声明
本文基于 **`iesplan 1.11.0`** 历史实测基线（`ies.generator.highs_milp@1.3.1` + `ies.solver.highs@1.16.1` + `ies.evaluator.finance@1.2.0` + `ies.evaluator.carbon_reliability@1.1.0`），完整复现了 TU Berlin《Energy Systems》课程中的 5 项经典建模案例，共求解 **24 条独立情景记录**（中国本土参数 13 条 + 原版 PyPSA / 欧洲参数 11 条）：其中 **23 条** 达到 `relative_gap = 0.0`（精确最优），仅 10 年期 `87,648` 步 MILP 独立储能算例的 HiGHS `relative_gap = 0.00514%`（`5.14e-5`，绝对间隙 `1,964.66 CNY`）。因 `iesplan 1.11.0` 仅内置 `CNY` 与 `USD` 两种币种，全部欧洲原参数对照实验采用 `USD` 作为 `EUR`（`€`）的严格 1:1 数值代理（税前零税率口径）。

**`pIES v2.0.0+` 对应说明**：文中出现的 `ies.price-series`、`data_repeat` 以及 `@1.3.1 / @1.16.1 / @1.2.0 / @1.1.0` 均为 **`iesplan 1.11.0` 采集基线**；在 `pIES v2.0.0+` 正式版中，官方设备已升版至 `r4`（`regional_economics`，移除包内 CSV），数据契约统一为 `ies.device-data@1.0.0` 与 `data_full`（由 `naive@2.0.0` / `monthly_tou@2.0.0` 等数据生成器自 `data_raw` 展开），核心插件已升级为 `ies.generator.highs_milp@1.4.1`、`ies.solver.highs@1.16.2`、`ies.evaluator.finance@1.3.1` 与 `ies.evaluator.carbon_reliability@1.3.0`。本文实测数值、截图与操作录屏均严格保留原始采集基线，未作改写。
:::

本文面向能源、暖通、电气与规划咨询工程师，按「总览对照 → 7 步配置顺序 → 逐项案例详析（含参数表、12 张实机界面截图、Run 5 完整操作录屏与三方差异分析）→ 平台能力边界」展开，帮助您清晰掌握 pIES 与 PyPSA 各自的工程适用边界。

---

## 一、5 项案例三方定量对比总表

下表将同一套 pIES 优化流水线在**中国本土参数**与**原讲义 PyPSA / 欧洲参数**下的真实求解结果，与原讲义及文献参考值并列对照：

| 案例 | 对应主题与原讲义页码 | 中国参数 pIES 实算 | PyPSA / 欧洲原参数 pIES 实算 | 原讲义 / PyPSA 参考值 | 核心工程洞察与差异归因 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Run 1** | 100 kWp 屋顶光伏 20 年财评（`es-12` p.11–18） | `0.35 元/kWh`（r = 5%）：NPV `+152,348.41 元`、IRR `10.122%`、LCOE `249.09 元/MWh`；`0.50 元/kWh`：NPV `+378,817.71 元`、IRR `16.728%` | `0.10 €/kWh`（r = 5%）：NPV **`+19,723.11 €`**、IRR **`7.758%`**、LCOE **`84.18 €/MWh`**；r = 8%：NPV **`-1,435.91 €`** | r = 5%：NPV **`+19,698 €`**、IRR `7.75%`、LCOE `84.19 €/MWh`；r = 8%：NPV `-1,454 €` | 几乎零误差复现；`+25.43 €`（`+0.13%`）微小差异全部来自 pIES 精确计入 2025–2044 年 5 个闰年日（共 `175,320 h`）。 |
| **Run 2** | 10 MW / 20 MWh 独立储能现货套利（`es-6` p.18–20；`es-11` p.19/61） | 山东 8,760 h 标定现货（`871` 负价时），10 年 @ 6%：首年放 `12,593.68 MWh`（`629.7` 标称循环）、毛利 `519.11 万元/a`、NPV `+1,756.18 万元`、IRR `23.62%`、本体 LCOS `222.78 元/MWh` | 德国 8,760 h 标定现货（`645` 负价时），`300 €/kW + 200 €/kWh`、RTE `81.0%`，20 年 @ 7%：放 **`15,036.1 MWh`**（`751.8` 循环）、毛利 **`1,017.6 k€/a`**、NPV **`+1.56 M€`**、IRR **`9.74%`**、本体 LCOS **`57.91 €/MWh`** | `es-6` p.20 `10%/a` 公式在 `200` 次/年下理论值为 `175 €/MWh`（原讲义误印 `22.5`）；`es-9` p.77 德国风 + 氢内生充/放均价 `43 / 144 €/MWh` | 欧洲原 2030 参数造价更高且 RTE 更低（`81%` 对比 `88.36%`），即便高频套利 IRR 仍明显低于中国低 EPC 场景；按 `10%/a` 口径在 `751.8` 次/年下 LCOS 为 `46.55 €/MWh`。 |
| **Run 3** | 两区域跨区通道阻塞与弃风（`es-5` p.56–57；`es-12` p.28） | 西北 → 华东（煤电 `0.36 / 0.34 元/kWh`，严格双向互斥）：800 → 2,000 MW 弃风 `10.98% → 1.47%`（阻塞 `2,515 → 0 h`）、节燃料费 `1.801 亿元/a`、减碳 `0.413 MtCO₂/a` | 德北 → 德南（北 OCGT `54` 对比南 CCGT `37 €/MWh`，严格互斥）：800 → 2,000 MW 弃风 **`11.18% → 1.32%`**（阻塞 **`2,597 → 0 h`**）、节燃料费 **`21.012 M€/a`**、减碳 `0.189 MtCO₂/a` | `es-5` p.57 PyPSA SciGRID 德国 585 节点 DC-OPF 阻塞与弃风演示 | KCL / NTC 严格互斥模型（`flow_ab[t] × flow_ba[t] = 0`）下两区年度闭合残差均为 `0.000000 GWh`；不含交流环网 KVL 环流；燃料费节省未扣通道扩建投资。 |
| **Run 4** | 四区域 95% 减碳绿地扩容（`es-1` p.66–71；`es-11` p.59–67） | 中国四区 NTC（`672 h` 代表周，加权年负荷 `10,196.42 TWh`）：孤岛 `389.14` → 最优 `295.12 元/MWh`（**孤岛溢价 `+31.9%`**），最优输电 `1,247.0 TW·km` | 欧洲四区 NTC（`672 h` 代表周，加权年负荷 `3,190.50 TWh`，精确 2030 成本）：孤岛 **`98.25`** → 最优 **`87.44 €/MWh`**（**孤岛溢价 `+12.4%`**），最优输电 **`307.5 TW·km`**、气电占发电量 `4.4%`（占负荷 `4.7%`） | 原讲义幻灯片：`86 → 64 €/MWh`（`+34.4%`）；Schlachtberger（2017）Table 2：`84.1 → 64.8 €/MWh`（`+29.8%`）、最优输电 `285.70 TW·km`、气电占 `5%` | 最优输电规模（`307.5` 对比 `285.70 TW·km`）高度接近；pIES 纯绿地不含欧洲 `14%–15%` 零投资存量水电导致 LCOE 偏高，4 大区内部铜板平滑缩窄了孤岛溢价。 |
| **Run 5** | 园区 / 建筑电-热多能耦合（`es-13` p.35–40；`es-12` p.11） | 华北园区（8,760 h）：**100% 供热电气化**（PV `1,500 kWp` + ASHP `1,081.36 kW` + TES `1,774.09 kWh` + **锅炉 `0 kW`**），10 年增量 NPV `+981.89 万元`、静态回收 `2.81 年`、减碳 **`-39.49%`** | 欧洲建筑参数（ASHP `1,050` 对比锅炉 `175 €/kW`，气 `0.80 €/m³`，无碳帽）：**混合供热**（PV `1,500 kWp` + ASHP **`63.85 kW`** + TES `239.12 kWh` + **锅炉 `1,145.66 kW`**），20 年增量 NPV **`+2,804.06 k€`**、静态回收 `2.60 年`、减碳 **`-22.88%`** | `es-13` p.42 & p.52：无强碳约束 / 碳价时，低投资燃气锅炉在欧洲冬季尖峰负荷下仍具经济性 | 直观揭示中欧成本结构分化：中国低热泵造价 + 高气价自发驱动全电气化，而欧洲 6 倍热泵/锅炉造价比在无碳约束时保留燃气锅炉调峰。 |

---

## 二、pIES 标准 7 步工程配置顺序与界面定位

在 `pIES v2.0.0` 项目工作台中，左侧导航严格按工程流划分为 **4 组 10 页**，5 项案例均遵循同一套可复现配置顺序：

1. **新建项目与计算基线**（`项目列表 → 新建项目`）：锁定不可变四字段基线——`计算分辨率`（`1h`）、`起始年份`（`2025`）、`运营年限`（`1` / `10` / `20` 年）、`场景模式`（`single`）及 `币种`（`CNY` / `USD`）。
2. **数据管理**（`建模输入 → 数据管理`）：上传 `ies.device-data@1.0.0` CSV（辐照度、风/光出力系数、电/热负荷）与电价序列（`iesplan 1.11.0` 采集基线使用 `ies.price-series@1.0.0`；`v2.0.0+` 已统一并入 `ies.device-data@1.0.0`，并通过生成器将 `data_raw` 展开为 `data_full`），生成不可变数据集版本 `v1`。
3. **系统建模**（`建模输入 → 系统建模`）：
   - **画布连线**：拖入官方内置原型或自定义 `.device.yaml`，按载能色连接端口（<span class="pies-carrier pies-carrier--elec">电</span> <span class="pies-carrier pies-carrier--heat">热</span> <span class="pies-carrier pies-carrier--cool">冷</span> <span class="pies-carrier pies-carrier--gas">气</span>），引擎自动聚合并联端口为节点 KCL 母线。
   - **物理参数页签**：设置资产来源（`existing` 存量 / `new` 新增）、额定容量、效率与 SOC 上下限，并在底部 `预定义接口数据绑定` 关联步骤 2 的 CSV 列。
   - **经济参数页签**：新增设备配置建设费 `construction[]` 与运维费 `maintenance[]`；存量电网/气源配置端口计价 `energy_tariffs`（恒定单价或分时价格序列）。
   - **高级：端口与方程页签**：核验或编辑自定义器件的端口声明与约束方程（如 Run 3 跨区通道的严格双向互斥方程 `flow_ab[t] * flow_ba[t] = 0`）。
4. **财务配置**（`参数设定 → 财务配置`）：绑定地区通用财税预设（`FinanceProfile`）与可选项目覆盖，生成生效财税快照（首次保存规划配置前必备）。
5. **规划配置与系统技术方程**（`参数设定 → 规划配置`）：上半区设置 `目标函数`、`规划决策变量` 及 `规划约束`（如储时比与 `cap_trans_limit`）；下半区在 `系统技术方程` 中以 YAML 编写跨设备累积约束（如 Run 4 的 `co2_budget`）。
6. **计算配置、校验与任务提交**（`参数设定 → 计算配置` → `校验` → `任务中心`）：本案例 `iesplan 1.11.0` 采集基线使用 `ies.generator.highs_milp@1.3.1`、`ies.solver.highs@1.16.1` 及评价器（`ies.evaluator.finance@1.2.0`、`ies.evaluator.carbon_reliability@1.1.0`）；在 `v2.0.0+` 中对应为 `highs_milp@1.4.1`、`highs@1.16.2`、`finance@1.3.1` 与 `carbon_reliability@1.3.0`。确认 `0` 阻塞诊断后提交求解。
7. **结果分析与归档导出**（`输出归档 → 结果分析`）：依次查看 `总览`、`财务与现金流`、`过程与税务`、`工程与曲线` 及动态挂载的 `碳排放与供能可靠性评价报告`，并可一键导出双语 Excel 工作簿或采纳方案。

---

## 三、Run 5 完整实机操作演示视频

下方录屏以 **Run 5（`ES13_EU_Building_PowerHeat`，PyPSA/EU 原参数，20 年 `175,320 h`，英文界面）** 为例，一镜到底完整演示从全新空库登录建项、4 组 20 年 CSV 上传、8 设备拖拽连线、新建纯燃气锅炉基准 5A，到 `difference` 差额对比耦合方案 5B 与现金流结果展示的全流程（点击播放后按需加载，未点击时不消耗流量）：

<figure class="pies-figure">
  <video controls preload="none" poster="/images/tutorials/es-cases/10-run5-park-topology.webp" style="width:100%;border-radius:8px;border:1px solid var(--ies-border)">
    <source src="/videos/run5-park-walkthrough-en.mp4" type="video/mp4" />
    您的浏览器暂不支持 HTML5 视频播放，可下载 <a href="/videos/run5-park-walkthrough-en.mp4">英文界面实操录屏 MP4（16.7 MB）</a> 或查看下方第 4.5 节实机截图。
  </video>
  <figcaption>视频 1：pIES v2.0.0 欧洲建筑电-热耦合案例（Run 5，PyPSA/EU 原参数，20 年原生 EUR 税前口径，英文界面）全手动实操演示：新建纯燃气锅炉基准 5A → <code>difference</code> 差额对比耦合方案 5B（增量 NPV <code>+3,010.81 k€</code>、IRR <code>36.7%</code>、静态/动态回收期 <code>2.72 / 3.13 年</code>；4 分 33 秒，16.7 MB MP4，含轻音乐与关键标注，按需加载）。</figcaption>
</figure>

---

## 四、5 项案例逐项配置、截图与三方对比

### 4.1 Run 1：100 kWp 屋顶光伏 20 年全周期财务评估（[第 12 讲教材](/courses/energy-systems/es-12-dynamics.html){target="_blank"}）

**配置位置与顺序**：`新建项目`（`1h` / `2025` / `20 年`）→ `数据管理`（上传 8,760 h 标定辐照度 CSV）→ `系统建模`（拖入内置 `ies.device.pv` 与 `ies.device.grid_connection`，单线连接 `pv.electric_out → grid.electricity_export`，在 `物理参数` 绑定 `solar_irradiance` 并设 `ambient_temperature = 25 °C`，在 `经济参数` 填入建设费、固定运维与上网电价）→ `规划配置`（`maximize system.after_tax_npv`，固定 `pv_cap ∈ [100, 100] kWp`）→ `结果分析 → 财务与现金流`。

| 参数项 | 中国参数（Run 1-CN） | PyPSA / 欧洲原参数（Run 1-PyPSA） | 原讲义出处 |
| :--- | :--- | :--- | :--- |
| 装机容量与寿期 | `100 kWp` · `20 年`（`175,320 h`，含 5 闰年） | `100 kWp` · `20 年`（`175,320 h`，含 5 闰年） | `es-12-dynamics.pdf` p.11 |
| 初始投资 CAPEX | `3,200 元/kWp`（总计 `320,000 元`） | `800 €/kWp`（总计 `80,000 €`） | `es-12` p.11, 14 |
| 年度固定运维 FOM | `45 元/kWp/a`（`4,500 元/a`） | `20 €/kWp/a`（`2,000 €/a`） | `es-12` p.11, 14 |
| 电价与年满发小时 | `0.35`（全额）/ `0.50 元/kWh`（自用） · `1,211.0 h/a` | `0.10 €/kWh`（FIT） · `1,000.0 h/a`（德国 51°N） | `es-12` p.11 |
| 折现率扫描 | `5%` / `8%` / `10%`（税前零税率） | `5%` / `8%`（税前零税率） | `es-12` p.16–18 |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/01-run1-pv-topology-params.webp" alt="Run 1 系统建模实机界面：100 kWp 光伏节点物理参数与 1,211 h 标定辐照度数据集绑定" loading="lazy" />
  <figcaption>图 1（Run 1）：<code>系统建模 → pv → 物理参数</code>，配置 <code>rated_capacity_kwp = 100 kWp</code> 并绑定 8,760 h 辐照度序列。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/02-run1-pv-finance-results.webp" alt="Run 1 结果分析财务与现金流页签：20 年全额上网 NPV 152,348.41 CNY 与 IRR 10.1%" loading="lazy" />
  <figcaption>图 2（Run 1）：<code>结果分析 → 财务与现金流</code>（0.35 元/kWh、r = 5%），NPV <code>152,348.41 CNY</code>、IRR <code>10.1%</code>、静/动态回收期 <code>8.44 / 11.25 年</code>。</figcaption>
</figure>

**三方对照与误差溯源**：在欧洲原参数下，pIES 算得 r = 5% 时 NPV **`+19,723.11 €`**、IRR **`7.758%`**、LCOE **`84.18 €/MWh`**，r = 8% 时 NPV **`-1,435.91 €`**，与原讲义解析解（`+19,698 €`、`7.75%`、`84.19 €/MWh`、`-1,454 €`）仅相差 `+25.43 €`（`+0.13%`），原因完全在于 pIES 严格按 2025–2044 公历日历计算了 5 个闰年 2 月 29 日（20 年总发电 `2,000.452 MWh` 对比简化公式 `2,000.000 MWh`）。

---

### 4.2 Run 2：10 MW / 20 MWh 独立储能参与现货市场套利（[第 6 讲](/courses/energy-systems/es-6-storage.html){target="_blank"} & [第 9 讲教材](/courses/energy-systems/es-9-complex_markets.html){target="_blank"}）

**配置位置与顺序**：`数据管理`（上传 8,760 h 现货电价 CSV；采集基线为 `ies.price-series`，`v2.0.0+` 统一使用 `ies.device-data@1.0.0` `data_full`）→ `系统建模`（连接 `ies.device.grid_connection` 与 `ies.device.battery`，在 `grid → 经济参数` 将 `electricity_import` 与 `electricity_export` 同时绑定该分时现货曲线）→ `计算配置`（启用 `on_demand_mutex` 以执行 `charge[t] * discharge[t] = 0` 严格互斥，杜绝负电价时段同时充放电套利失真）→ `结果分析 → 工程与曲线 / 总览`。

| 参数项 | 中国参数（Run 2-CN：山东现货） | PyPSA / 欧洲原参数（Run 2-PyPSA：德国现货） | 原讲义出处 |
| :--- | :--- | :--- | :--- |
| 功率 / 容量 / 时长 | `10 MW / 20 MWh`（2 h LFP） | `10 MW / 20 MWh`（2 h 电池） | `es-6-storage.pdf` p.18–20 |
| 初始投资与运维 | `900 元/kWh`（`1,800 万元`）· FOM `36 万元/a` | `300 €/kW + 200 €/kWh`（`7.00 M€`）· FOM `210 k€/a`（`3%/a`） | `es-6` p.18–19；`es-1` p.66 |
| 效率与 SOC 窗口 | `0.94 × 0.94 = 88.36%` · SOC `10%–90%`（初值 `50%`） | `0.90 × 0.90 = 81.00%` · SOC `0%–100%`（初值 `0%`） | `es-6` p.18–19 |
| 评估周期与外生现货曲线 | `10 年`（`87,648 h`），r = 6%；标定合成山东现货（均价 `0.3418 元/kWh`，`871` 负价时，底 `-0.08`） | `20 年`，r = 7%；标定合成德国现货（均价 `66.76 €/MWh`，`645` 负价时，底 `-60 €/MWh`） | `es-11` p.19（DE-AT 现货统计） |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/03-run2-bess-tariff-economics.webp" alt="Run 2 系统建模电网节点经济参数：购售电双端口绑定山东 8,760 h 现货价格序列" loading="lazy" />
  <figcaption>图 3（Run 2）：<code>系统建模 → grid → 经济参数</code>，双向储能拓扑及购售电双端口绑定 8,760 h 现货电价曲线。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/04-run2-bess-dispatch-results.webp" alt="Run 2 工程与曲线实机界面：春季典型周储能逐时 SOC 与充放电套利功率曲线" loading="lazy" />
  <figcaption>图 4（Run 2）：<code>结果分析 → 工程与曲线</code>（窗口 <code>3008–3175</code>），春季典型周 SOC 在 <code>2–18 MWh</code> 区间高频充放套利。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/05-run2-bess-finance-results.webp" alt="Run 2 结果分析总览页：10 年 NPV 17,561,842.50 CNY 与 IRR 23.6%" loading="lazy" />
  <figcaption>图 5（Run 2）：<code>结果分析 → 总览</code>（10 年 r = 6%），NPV <code>17,561,842.50 CNY</code>、IRR <code>23.6%</code>；HiGHS 相对运营目标现值（约 3,821 万元）的 <code>relative_gap = 0.00514%</code>（绝对间隙 <code>1,964.66 CNY</code>，若按净现值作分母折合 <code>0.01119%</code>，界面保留一位小数显示 <code>0.0%</code>）。</figcaption>
</figure>

**SOC 边界与口径核验**：中国算例中内置 `ies.device.battery` 初始 SOC 为 `50%`（`10.0 MWh`）且无期末循环约束，首年净释放 `8.0 MWh` 初始储电（折交流侧多放 `7.52 MWh`），导致首年实际放/充比为 `88.413%`，而第 2–10 年首尾 SOC 均为 `2.0 MWh`，放/充比严格等于模型效率 `88.360%`；欧洲算例将初始 SOC 设为 `0%`，首年放/充比严格等于 `81.000%`。两项算例均采用完全预知且未计入循环老化折损的外生价格接受者假设，结果代表该现货价差下的理论套利上限。

---

### 4.3 Run 3：两区域跨区输电通道阻塞与弃风（[第 5 讲教材 §3.1](/courses/energy-systems/es-5-power_flow.html){target="_blank"}）

**配置位置与顺序**：导入 3 个自定义 `.device.yaml`（可弃风电 `cn.device.curtailable_wind`、火电 `cn.device.thermal_gen`、双向带损互斥通道 `cn.device.elec_corridor_mutex`）→ `系统建模`（构建上游与下游两座电力母线，在通道 `高级：端口与方程` 确认线损 `4%` 与严格互斥方程 `flow_ab[t] * flow_ba[t] = 0`）→ `规划配置`（最小化两区燃料总成本，分别在 `800 MW` 受限与 `2,000 MW` 扩容下求解并挂载碳排评价器）→ `结果分析 → 工程与曲线`。

| 指标 | 中国 pIES（西北 → 华东：`800 → 2,000 MW`） | PyPSA / 欧洲 pIES（德北 → 德南：`800 → 2,000 MW`） |
| :--- | :--- | :--- |
| 送端风电 / 两区火电边际成本 | `2,500 MW`（`5,800 GWh/a`）· 西北 `0.36` / 华东 `0.34 元/kWh` | `2,500 MW`（`6,000 GWh/a`）· 北 OCGT `54` / 南 CCGT `37 €/MWh` |
| 送端弃风电量与弃风率 | `637.01 GWh`（`10.98%`）→ `85.31 GWh`（`1.47%`） | **`670.74 GWh`（`11.18%`）→ `79.19 GWh`（`1.32%`）** |
| 正向阻塞小时 / 同时双向流小时 | `2,515 h`（`28.71%`）→ **`0 h`** · 同时双向流 **`0 h`** | **`2,597 h`（`29.65%`）→ `0 h`** · 同时双向流 **`0 h`** |
| 低风期经济反送（下游 → 上游） | `220.85 GWh`（落地 `212.02 GWh`，`1,661 h`） | `168.85 GWh`（落地 `162.09 GWh`） |
| 扩容减少弃风 / 置换下游火电 | `551.70 GWh` / `529.64 GWh`（`× 0.96` 精确闭合） | **`591.55 GWh` / `567.89 GWh`**（`× 0.96` 精确闭合） |
| 年燃料费节省（**未扣通道 CAPEX**） | `1.801 亿元/a`（`24.666 → 22.865 亿元/a`） | **`21.012 M€/a`**（`262.370 → 241.358 M€/a`） |
| 年碳减排与两区闭合残差 | `-0.413 MtCO₂/a`（煤电 `0.78`）· 残差 **`0.000000 GWh`** | `-0.189 MtCO₂/a`（CCGT `0.333`）· 残差 **`0.000000 GWh`** |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/06-run3-corridor-topology-mutex.webp" alt="Run 3 系统建模实机界面：西北华东双区 6 节点拓扑与跨区双向通道严格互斥方程" loading="lazy" />
  <figcaption>图 6（Run 3）：<code>系统建模 → corridor → 高级：端口与方程</code>，显式声明双向线损与 <code>flow_ab[t] * flow_ba[t] = 0</code> 互斥约束。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/07-run3-corridor-results.webp" alt="Run 3 工程与曲线实机界面：800 MW 通道满载阻塞与西北弃风尖峰曲线" loading="lazy" />
  <figcaption>图 7（Run 3）：<code>结果分析 → 工程与曲线</code>（窗口 <code>8472–8639</code>），通道 <code>flow_ab</code> 顶平于 <code>800,000 kW</code>，同期出现弃风尖峰且 <code>flow_ba = 0</code>。</figcaption>
</figure>

::: tip 建模排坑经验：为何双向带损通道必须加 `flow_ab[t] * flow_ba[t] = 0`？
若省略该互斥约束，在零边际成本弃风时段，纯 LP 退化解可能让正向与反向潮流同时非零，通过 4% 双向网损“烧掉”免费弃风电量，从而虚低弃风率并伪造虚假阻塞小时。开启互斥约束后，两区所有 8,760 步的同时双向流均为 `0 h`，能量闭合残差严格收敛至 `0.000000 GWh`。该经验已同步沉淀至 pIES 官方 MCP Skill 的建模自检清单。
:::

---

### 4.4 Run 4：四区域 95% 减碳绿地容量扩容与 `CAP_trans` 扫描（[第 1 讲](/courses/energy-systems/es-1-orga_intro.html){target="_blank"} & [第 11 讲教材](/courses/energy-systems/es-11-renewables.html){target="_blank"}）

**配置位置与顺序**：`系统建模`（构建 4 个区域母线，共 22 台区内电源/储能/负荷设备 + 4 条或 5 条双向跨区通道，采用 `1:10⁶` 齐次缩放使模型 `1 kW = 1 GW`、`1,000 kW·km = 1 TW·km`）→ `规划配置`（配置连续装机决策变量、储能时长比约束及跨区输电总量上限 `cap_trans_limit`）→ `系统技术方程`（编写稀疏累积碳排放状态方程 `cum_co2[t] <= annual_cap / 13.035714`）→ 对 4 个季节代表周（`672 h`，年化权重 `w_t = 8,760 / 672 ≈ 13.0357`）执行纯 LP 求解与 4 档 `CAP_trans` 扫描。

| 指标（均达 `relative_gap = 0.0`） | 中国四区 pIES（孤岛 → 自由最优） | 欧洲四区 PyPSA 参数 pIES（孤岛 → 自由最优） | 原文献 PyPSA-Eur 30 国参考 |
| :--- | :--- | :--- | :--- |
| 标称年负荷 / 代表周加权年负荷 | `10,000` / **`10,196.42 TWh/a`** | `3,150` / **`3,190.50 TWh/a`** | 欧洲 30 国约 `3,150 TWh/a` |
| **系统度电成本 LCOE** | `389.14 → 295.12 元/MWh`（**`+31.9%`** 孤岛溢价） | **`98.25 → 87.44 €/MWh`**（**`+12.4%`** 孤岛溢价） | 原讲义幻灯片 `86 → 64 €/MWh`（`+34.4%`）；Schlachtberger（2017）Table 2：`84.1 → 64.8 €/MWh`（`+29.8%`） |
| **最优跨区输电规模** | `1,247.0 TW·km` | **`307.5 TW·km`** | Schlachtberger（2017）Table 2：**`285.70 TW·km`** |
| 发电结构（按**总发电量**归一化，合计 `100%`） | 孤岛 `58.2 / 31.9 / 9.9%` → 最优 **`87.1 / 7.6 / 5.3%`**（风/光/气） | 孤岛 `69.6 / 26.0 / 4.4%` → 最优 **`72.4 / 23.2 / 4.4%`**（风/光/气） | 最优：风 `64%` / 光 `17%` / 气 `5%` / 存量水电 `15%` |
| 发电结构（按**年负荷**作分母，含网损与储损） | 孤岛 `104.57%`（储损 `4.57%`）→ 最优 `106.01%`（网损 `1.32%` + 储损 `4.69%`） | 孤岛 `107.85%`（储损 `7.85%`）→ 最优 `107.57%`（网损 `0.98%` + 储损 `6.59%`） | — |
| 储能装机变化（孤岛 → 最优） | 电池 `4,123.0 → 1,239.8 GWh`；氢储 `23.18 → 10.11 TWh` | 电池 `82.1 → 0.0 GWh`（6 h）；氢储 `62.14 → 51.68 TWh`（168 h） | 跨区互联显著压减储能需求 |
| `672 h` 开放末端 SOC 边界净释放（电侧） | 孤岛 `1.11%`（锂电 `0.25%` + 氢 `0.86%`）；其余三档 `0.39%–0.46%` | **`6.12%–7.38%`**（因固定 168 h 氢储在 672 h 短周期末端放空） | 8,760 h 周期循环 SOC 约束 |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/08-run4-4region-topology.webp" alt="Run 4 系统建模全览：中国西北、华北、华东、南方四区域 22 台区内设备与 4 条特高压双向通道拓扑" loading="lazy" />
  <figcaption>图 8（Run 4）：<code>系统建模</code> 四象限全览（西北、华北、华东、南方共 22 台区内设备 + 4 条特高压通道，按 <code>1:10⁶</code> 齐次缩放）。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/09-run4-planning-co2-eq.webp" alt="Run 4 规划配置与系统技术方程：cap_trans_limit 输电上限与 co2_budget 累积碳排放上限" loading="lazy" />
  <figcaption>图 9（Run 4）：<code>规划配置</code>（<code>cap_trans_limit ≤ 500,000 kW·km</code> 即折全国 <code>500 TW·km</code>）与 <code>系统技术方程</code>（<code>cum_co2[t] ≤ 29.917808 tCO2</code> 折合年上限 <code>390 MtCO₂/a</code>）。</figcaption>
</figure>

**口径与差异说明**：欧洲对照算例在精确输入 `es-1` p.66 的 2030 年成本参数后，最优输电规模（`307.5 TW·km`）与 Schlachtberger（2017）Table 2（`285.70 TW·km`）高度吻合。绝对 LCOE 偏高主因 pIES 算例为 100% 纯绿地建设（未计入欧洲既有的 14%–15% 零投资存量水电），而孤岛溢价偏小源于 4 大区内部先期铜板化平滑；此外，欧洲固定 168 h 氢储在 672 h 短周期开放末端下产生 `6.12%–7.38%` 电侧边界释放，正式长周期科研建议改为全年 8,760 h 并施加循环 SOC 约束。

---

### 4.5 Run 5：工业园区电-热多能耦合优化（[第 13 讲教材](/courses/energy-systems/es-13-sector_coupling.html){target="_blank"}，全年 8,760 h）

**配置位置与顺序**：`数据管理`（上传园区电/热负荷、辐照度与 24 h 分时电价）→ `系统建模`（构建电、热、气三网 8 设备耦合拓扑：电网 + 光伏 + 电负荷 + 空气源热泵 `ies.device.heat_pump` + 蓄热罐 `ies.device.thermal_storage` + 天然气门站 + 燃气锅炉 `ies.device.gas_boiler` + 热负荷，按 CRF 年化建设投资）→ `规划配置`（联合优化 5 个连续装机变量及 `tes_cap ≥ 2 h × tes_pow`）→ `计算配置`（挂载 `ies.evaluator.carbon_reliability@1.1.0`，`v2.0.0+` 为 `@1.3.0`）→ `结果分析 → 工程与曲线 / 碳排放与供能可靠性评价报告`。

| 对比指标（全年 `8,760 h`，`relative_gap = 0.0`） | 中国华北园区 pIES（基线 5A → 耦合 5B） | 欧洲建筑参数 pIES（基线 5A → 耦合 5B） |
| :--- | :--- | :--- |
| 能源价格与碳排因子 | 分时电 `0.38 / 0.72 / 1.12`、上网 `0.35 元/kWh`、气 `3.50 元/m³`；电网 `0.5366`、气 `2.162 kg/m³` | 分时电 `0.18 / 0.24 / 0.30`、上网 `0.10 €/kWh`、气 `0.80 €/m³`；EU 电网 `0.250`、气 `2.020 kg/m³` |
| 热泵 / 燃气锅炉造价（COP = 3.0，锅炉效率 90%） | ASHP `1,450` 对比锅炉 `380 元/kW`（年化 10 年 r = 6%） | ASHP `1,050` 对比锅炉 `175 €/kW`（年化 20 年 r = 7%，`es-13` p.40） |
| **最优装机配置（耦合 5B）** | PV `1,500 kWp` + ASHP **`1,081.36 kW`** + TES `1,774.09 kWh` + **锅炉 `0.0 kW`** | PV `1,500 kWp` + ASHP **`63.85 kW`** + TES `239.12 kWh` + **锅炉 `1,145.66 kW`** |
| **电平衡与热平衡闭合** | 电：`2,070.00` 光伏 + `3,410.98` 购电 − `192.61` 上网 = `4,200.00` 负荷 + `1,088.37` 热泵（残差 `0.000000`）；热：`3,265.12` 热泵 + `501.56` 放热 − `566.68` 充热 = `3,200.00`（残差 `0.000000`） | 电：`1,500.00` 光伏 + `2,909.49` 购电 − `85.64` 上网 = `4,200.00` + `123.85` 热泵；热：`371.55` 热泵 + `2,833.56` 锅炉 + `12.27` 放热 − `17.38` 充热 = `3,200.00` |
| 增量 CAPEX / 首年净运行费节省 | `+606.45 万元` / **`-215.81 万元/a`** | `+910.60 k€` / **`-350.63 k€/a`** |
| 全周期增量 NPV / 增量静态回收期 | `+981.89 万元`（10 年）/ **`2.81 年`** | **`+2,804.06 k€`**（20 年）/ **`2.60 年`** |
| 年碳排放变化（`carbon_reliability@1.1.0`） | `3,024.74 → 1,830.33 tCO₂/a`（**`-39.49%`**） | `1,770.38 → 1,365.26 tCO₂/a`（**`-22.88%`**） |

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/10-run5-park-topology.webp" alt="Run 5 系统建模实机界面：电热气三网 8 设备耦合拓扑与空气源热泵物理参数" loading="lazy" />
  <figcaption>图 10（Run 5）：<code>系统建模 → hp → 物理参数</code>，电/热/气三网 8 设备耦合拓扑与最优热泵容量 <code>1,081.36 kW</code>（<code>COP = 3</code>）。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/11-run5-park-results-dispatch.webp" alt="Run 5 工程与曲线实机界面：冬季采暖典型周热泵与蓄热罐耦合供热功率及储热量曲线" loading="lazy" />
  <figcaption>图 11（Run 5）：<code>结果分析 → 工程与曲线</code>（窗口 <code>1176–1343</code>），冬季周热泵 + 蓄热罐 100% 承接热负荷，燃气锅炉出力恒为 <code>0</code>。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/tutorials/es-cases/12-run5-park-carbon-report.webp" alt="Run 5 碳排放与供能可靠性评价报告：年碳排 1,830.33 tCO2 与供能可靠率 100%" loading="lazy" />
  <figcaption>图 12（Run 5）：<code>结果分析 → 碳排放与供能可靠性评价报告</code>，实测年碳排 <code>1,830.33 tCO₂</code>（降幅 <code>39.5%</code>）、供能可靠率 <code>100%</code>。</figcaption>
</figure>

---

## 五、pIES 与 PyPSA 能力边界对照与选型建议

| 维度 | pIES（`v2.0.0` / `iesplan 1.11.0`） | PyPSA / PyPSA-Eur | 工程选型建议 |
| :--- | :--- | :--- | :--- |
| **网络物理方程** | 节点 KCL 守恒与 NTC 运输模型（支持带损双向互斥通道） | 原生交流/线性直流潮流（KVL 环路、电抗、相角、PTDF） | 园区多能流与跨区通道热稳选 pIES；环网阻塞与 N−1 选 PyPSA |
| **市场出清与对偶价格** | 仅导出原始变量解 `col_value`（外生电价价格接受者） | 原生导出节点影子价格 `row_dual`（内生 LMP 与阻塞负电价） | 外生分时/现货套利选 pIES；内生电力市场出清研究选 PyPSA |
| **全税制财务与审计** | 内置 `ies.evaluator.finance@1.2.0`（`iesplan 1.11.0` 采集基线；`v2.0.0+` 为 `@1.3.1`），含增值税留抵、折旧、所得税、精确闰年现金流与双语 Excel 导出 | 聚焦系统年化总成本，财税现金流需自行编码 | 项目级可研测算与投融资评审优先选 pIES |
| **互斥约束与防退化** | 原生支持双线性互斥（`x[t] * y[t] = 0`）与 `on_demand_mutex` 按需切平面加速 | 默认纯 LP，负电价或零成本弃风时段需手动处理退化 | 负电价储能与严格单向通道调度 pIES 开箱即防退化 |

> **下一步延伸**：想系统学习全部 14 讲理论推导与公式证明，可访问 [《能源系统》中文公开课教材](/courses/energy-systems/index.html){target="_blank"}（或 [课程案例数据与结果清单](/courses/energy-systems/pies-cases-guide.html){target="_blank"}）；想亲手操作在线工作台可访问 [pIES 在线演示](https://demo.pies.maopao.fun/){rel="nofollow"}；了解基础示范包导入可阅读 [两个基础案例教程](/zh/tutorials/basic-cases)，查看 25 年全周期验证报告可阅读 [工程案例验证报告](/zh/tutorials/engineering-validation)，或了解 [软件选型对比](/zh/overview/comparison)。
