---
title: 标准产品介绍（B01）
description: pIES 对外统一产品定位、免费易用灵活三大核心主张、三档标准简介、核心亮点、6 步工作流、社区生态与实算示范。
---

# 标准产品介绍

<span class="pies-badge">目标发布口径 v2.0.0</span> &nbsp; <span class="pies-badge">实测基线 pIES v1.11.0（PR #156）</span>

::: info 版本口径说明
本页作为 **pIES `v2.0.0`** 对外介绍与发布的统一文字口径；文中所有实测功能清单、工作流截图、设备原型与算例结果均已在 **`pIES v1.11.0`（含 PR #156）** 主线实机跑通验证。尚未正式打 Tag 的对外发布入口以 `<!-- TODO(v2.0.0) -->` 标注并汇总于 [v2.0.0 发布收口清单](/zh/reference/v2-checklist)。
:::

<!-- TODO(v2.0.0): v2.0.0 正式发布后补充官网正式访问域名、Release 下载链接与正式发布日期 -->

## 一句话定位与三档标准简介

### 一句话定位

**pIES 是一款面向一线能源、暖通、电气与咨询规划工程师的开源综合能源系统规划与经济测算工作台——可视化建模、8,760 小时全周期寻优与经济测算、AI 助手直连 4 小时出报告，免费、易用、灵活。**

### 三大核心主张

- **免费**：基于 MPL-2.0 协议开源免费，无商业授权费用；模型、数据与计算留在本地，安全可控。
- **易用**：零代码可视化建模，内置工业级求解器与完整财税引擎；直连 AI 助手，4 小时即可完成从原始数据到方案报告的全流程。
- **灵活**：设备模型、地方财税预设、数据生成器与求解算法全部模块化，按需组合、自由自定义，不绑死黑盒公式。

### 三档标准对外简介

| 档位 | 适用场景 | 标准对外文案 |
| :--- | :--- | :--- |
| **一、电梯演讲版**<br />（约 60 字） | 会议开场、卡片摘要、名片或快速口头推介 | pIES 是一款免费、易用、灵活的开源综合能源规划工作台：可视化建模、8,760 小时全周期寻优与经济测算、AI 助手直连 4 小时出报告。 |
| **二、官网与宣发版**<br />（约 160 字） | 官网首页介绍、产品手册扉页、开源仓库概览 | pIES（`v2.0.0`）专为园区、厂区与建筑级综合能源规划打造，免费开源、免写代码、本地一条命令启动。工程师在浏览器完成电、热、冷、气可视化建模并就地填报造价与分时电价，内置工业级 HiGHS 求解器联合优化 10–25 年 8,760 小时运行与装机容量，自动联算增值税留抵、折旧、所得税及差额现金流；直连 AI 助手 4 小时出方案报告，并支持通过社区生态自定义设备、地方财税与求解器。 |
| **三、媒体发布与试用邀请版**<br />（约 300 字） | 技术媒体投稿、行业社群发布、试点用户邀请函 | pIES 是一款基于 Mozilla Public License 2.0 开源协议的本地综合能源规划与经济测算工作台，围绕“免费、易用、灵活”三大工程需求，将多能可视化建模、工业级混合整数线性规划（HiGHS MILP）求解、全周期税后财务评价与可复现数据集管理整合在同一个浏览器工作台中。系统出厂预装 11 款通用设备原型与 8 款官方核心插件，并支持零 SDK 容器化扩展与受控 `/api/mcp` 接口（59 个带安全标注工具、8 个内置流程与 5 份导览资源）。在已验证的 10 年期园区光储热算例（87,648 步）中，pIES 一次性证明全局最优（`Gap = 0.0%`）；直连 AI 助手可在 4 小时内完成原始表格清洗、多方案对比与可研初稿交付，所有结论均可追溯至只读封存证据。 |

---

## 核心亮点

| 核心亮点 | 能力说明 | 工程价值 |
| :--- | :--- | :--- |
| **1. 可视化建模与内聚经济** | 从左侧设备库选用自包含设备原型（**Copy-on-Drop** 独立深拷贝），在右侧「物理参数 / 经济参数 / 高级：端口与方程」同源填写技术参数、购售电价或建设运维成本。 | 画图与测算同源，系统自动校核载能类型与单位闭合，改参数零遗漏。 |
| **2. 8,760 小时全周期寻优** | 内置 `ies.generator.highs_milp@1.3.1` 与 `ies.solver.highs@1.16.1`，按 `15min` / `30min` / `1h` 连续步长联合求解 10–25 年运行调度与最优装机容量。 | 完整刻画季节波动、储能跨日调节与自然月需量峰值，输出 `Gap = 0.0%` 全局最优证明。 |
| **3. 完整财税与差额评价** | 内置财务评价器（`finance@1.2.0`），复用地区财税预设（`FinanceProfile`）与项目覆盖（`FinanceOverrides`），支持存量基准与改造方案分别计税后求差（`CF_c - CF_b`）。 | 一体化输出税后 NPV、IRR、静态/动态回收期、增值税留抵、折旧、所得税与期末残值回收台账。 |
| **4. AI 助手直连，4 小时出报告** | 通过数据生成器 DAG 沉淀不可变版本，每次计算生成只读**封存证据**；直连 `/api/mcp` 协同 AI 清洗原始表格、跑敏感性比选并起草报告，配合中/英文 Excel 明细交付。 | 大幅压缩数据清洗、多方案试算与汇报整理周期，确保报告数字与封存结果完全同源。 |

---

## 核心架构与 6 步标准工作流

初次接触 pIES 的工程技术人员，不需要理解后端代码结构，只需顺着工作台左侧导航顺序完成以下 **6 步标准业务流**：

<figure class="pies-figure">
  <img src="/images/diagrams/pies-workflow-zh.svg" alt="pIES 六步标准建模与测算工作流示意图：新建项目与四字段基线 → 系统建模 → 数据管理 DAG → 配置设定 → 校验与隔离容器求解 → 结果分析、应用方案与导出" />
  <figcaption>图 1：pIES 六步标准工程建模、隔离计算与封存交付工作流（对照软件「项目工作台」左侧实际操作路径）。</figcaption>
</figure>

### 核心术语工程白话速解

在走通上述流程前，只需记住 5 个平台核心概念（完整列表见 [中英文术语表](/zh/reference/glossary)）：

1. **四字段项目基线（4-Field Project Baseline）**：创建项目时一次性锁定的 4 项基础时空设定——时间分辨率（`15min` / `30min` / `1h`）、运行起始年（公历整数年，用于自动推导闰年 2 月 29 日）、运营年限（如 `10` 或 `25` 年）与情景模式。锁定后不可更改，确保后续所有数据与财税评价在同一尺度上对齐。
2. **自包含设备原型（Self-Contained Device Prototype）**：设备库中打包好物理参数、端口、数学方程、可选默认经济参数与示例数据 CSV 的标准模板。拖入画布即生成彼此独立的项目节点（Copy-on-Drop），后续设备库升级不会意外改动已建项目。
3. **存量设备 / 新增设备二分（`existing` vs. `new`）**：存量设备与电网/气源边界只填能源购售计价与最大需量费；新增设备只填多科目建设投资与运维费——从源头杜绝同一台设备既算建设折旧又当外部购电重复计费。
4. **数据生成器 DAG（Data Generator DAG）**：把官方或自定义数据生成插件按上下游依赖串联成有向无环图，点击「重新生成全部」即可按确定性顺序产出不可变数据集版本，避免在求解阶段“暗箱改写数据”。
5. **封存证据（Sealed Evidence）**：计算任务结束后将输入快照、求解原解、逐时运行序列与财务现金流打包冻结的只读记录，是界面展示、Excel 导出与 AI 报告引用的唯一真实数据源。

---

## 多能载体与拓扑连接规范

pIES 原生支持电、热、冷、气四类能源载体的混合建模与耦合转换（如光伏发电、热泵耗电产热、燃气锅炉耗气产热、电制冷机耗电制冷），并在画布连线与工程曲线中统一采用一致的物理载能色标：

<figure class="pies-figure">
  <img src="/images/diagrams/pies-multi-energy-carriers-zh.svg" alt="pIES 四类能源载体（电、热、冷、气）与典型设备多能转换耦合流向示意图" />
  <figcaption>图 2：pIES 四类物理能源载体的色标规范与典型设备耦合转换关系。</figcaption>
</figure>

- <span class="pies-carrier pies-carrier--elec">电力（Electricity）</span>：电网连接、光伏、单位装机出力、电池储能与电负荷；驱动热泵与电制冷机。
- <span class="pies-carrier pies-carrier--heat">热力（Heat）</span>：燃气锅炉、热泵供热输出、热力传输管道与热负荷。
- <span class="pies-carrier pies-carrier--cool">冷能（Cooling）</span>：电制冷机输出与冷负荷（pIES-Market 另提供吸收式制冷机参考模型）。
- <span class="pies-carrier pies-carrier--gas">燃气（Gas）</span>：园区气源边界与燃气锅炉输入（体积流量支持 `m³` / `m³/h` 等工程单位，并按热值自动换算能量）。

画布连线时，系统自动校验端口能源载体与物理方向（输出口只能连向同载体的输入口），避免将电力端口误接到供热管网等低级错误。

---

## 社区生态与开箱官方套件

pIES 采用彻底模块化的开放扩展架构，**既开箱即用，又支持全链路社区共享与自由自定义**：

- **开箱预装基础套件**：本地实例即预装 **11 款通用自包含设备原型**与 **8 款核心计算/数据/财务插件**；官方 **`pIES-Market`** 另提供 **9 款官方参考制品**（5 款专业设备原型 + 4 款扩展算法与评价插件），构成共计 **28 款官方制品** 的完整矩阵。
- **社区共建愿景**：依托开放的 `pIES-Market` 市场，未来在「扩展中心」可**一键下载全国各省分时电价、地方财会与税制预设以及行业常见综合能源设备模型**，减少重复收集基础参数的工作。
- **全链路自由自定义**：无需改动主程序源码或依赖私有 SDK，使用者可按公开契约自定义并分享**设备模型**、**地区财会/税制参数**、**数据序列生成器**、**多维评价器**，乃至替换为自己的**数学求解器与优化算法插件**。

<figure class="pies-figure">
  <img src="/images/brand/showcase-ecosystem.png" alt="pIES 扩展中心界面实景：展示内置设备模型库与算法插件清单" />
  <figcaption>图 3：pIES 顶部导航「扩展中心（Extensions）」实景——集中管理本地设备原型、算法插件与官方市场制品。</figcaption>
</figure>

### 1. 预装 11 款通用设备原型（`r3`, `tier: generic`）

| 序号 | 中文名称 | 英文名称 | 制品 ID | 核心能源交互与工程用途 |
| :---: | :--- | :--- | :--- | :--- |
| 1 | 光伏 | Photovoltaic (PV) | `ies.device.pv` | 输入太阳辐照度与环境温度，按标准工况与温度系数输出交流电力，含默认造价与运维参数 |
| 2 | 单位装机出力（电） | Capacity-normalized Electric Output | `ies.device.power_curve` | 依据归一化标幺出力曲线与额定装机计算发电功率，适用于风电/水电或外部已知发电曲线设备 |
| 3 | 电池储能 | Battery Storage | `ies.device.battery` | 双向充放电电化学储能模型，含充放电效率、荷电状态（SOC）约束与容量/功率建设运维参数 |
| 4 | 热泵 | Heat Pump | `ies.device.heat_pump` | 耗电驱动高能效制热（空气源/水源热泵通用模型），支持定/变 COP 与装机优化 |
| 5 | 燃气锅炉 | Gas Boiler | `ies.device.gas_boiler` | 消耗天然气并按低位热值与热效率产出热能，支持供热调峰与基准方案对比 |
| 6 | 电制冷机 | Electric Chiller | `ies.device.electric_chiller` | 消耗电力向冷网提供冷量，支持常规电制冷及供冷系统规划 |
| 7 | 电网连接 | Grid Connection | `ies.device.grid_connection` | 园区购电与余电上网边界节点，支持分时电价、按月需量费与阶梯电价计费 |
| 8 | 传输管道 | Transport Pipeline | `ies.device.transport_pipe` | 承载多能载体（如热力）传输、损耗与容量约束的管道连接设备 |
| 9 | 电负荷 | Electric Load | `ies.device.electric_load` | 园区逐时电力需求汇节点，自带示例负荷曲线（无自带经济成本） |
| 10 | 热负荷 | Heat Load | `ies.device.heat_load` | 园区逐时供热需求汇节点，自带示例热负荷曲线 |
| 11 | 冷负荷 | Cooling Load | `ies.device.cooling_load` | 园区逐时供冷需求汇节点，自带示例冷负荷曲线 |

### 2. 预装 8 款官方核心插件

| 插件类别（`kind`） | 数量 | 插件 ID 与当前实测版本 | 核心职责 |
| :--- | :---: | :--- | :--- |
| 数据生成器（`data_generator`） | 5 | `ies.data_generator.sample_load@1.0.0`<br />`ies.data_generator.tou_tariff@1.0.0`<br />`ies.data_generator.naive@1.0.0`<br />`ies.data_generator.seasonal_joint@1.0.0`<br />`ies.data_generator.resample@1.0.0` | 分别负责参数化示范负荷生成、分时电价曲线生成、单列重复与年增长外推、多列季节联合合成以及跨分辨率重采样 |
| 矩阵生成器（`generator`） | 1 | `ies.generator.highs_milp@1.3.1` | 将画布多能方程、设备内聚经济与规划配置编译为工业标准 MPS 混合整数线性规划模型 |
| 求解器（`solver`） | 1 | `ies.solver.highs@1.16.1` | 内置开源工业级 HiGHS 1.16.1 求解引擎，负责 LP/MILP 高效收敛与全局最优性证明 |
| 评价器（`evaluator`） | 1 | `ies.evaluator.finance@1.2.0` | 基于求解原解与地区财税规则核算含税/税后现金流、NPV、IRR、回收期及差额对比账单 |

### 3. `pIES-Market` 额外 9 款官方参考制品（共计 28 款官方制品）

在需要进阶场景建模、碳排放评估或参考求解对照时，可在联网环境下通过「扩展中心」从 `pIES-Market` 按需安装以下 9 款官方参考制品：

- **5 款扩展设备原型（`r3`）**：吸收式制冷机（`ies.device.absorption_chiller`）、燃气热电联产机组 CHP（`ies.device.chp`）、光伏示例组件（`ies.device.solar_pv_sample`）、蓄热储能罐（`ies.device.thermal_storage`）、风力发电机组（`ies.device.wind_turbine`）。
- **4 款扩展算法与评价插件**：参考 Python HiGHS 求解器（`ies.solver.highspy_ref@1.1.0`）、拉格朗日对偶经济调度参考算法（`ies.algorithm.economic_dispatch@1.1.0`）、碳排与供电可靠性评价器（`ies.evaluator.carbon_reliability@1.0.1`）、示例电网购电碳排评价器（`ies.evaluator.sample_carbon@1.0.1`）。

---

## 实算示范与开箱即用体验

以下实测结果摘自 **`pIES v1.10.0+ / v1.11.0`** 主线环境下真实运行的 **「低碳示范园区光储热综合能源规划」** 算例（10 年运营期、87,648 小时连续步长），对比 **① 现状纯市电 + 燃气锅炉基准** 与 **② 光伏 + 储能 + 空气源热泵联合容量优化 + 差额税后财务评价**：

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">最优光伏装机</div>
    <div class="pies-kpi-value">1,200 kWp</div>
    <div class="pies-kpi-sub">与储能、热泵联合优化</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">最优储能 / 热泵配置</div>
    <div class="pies-kpi-value">1,000 kWh</div>
    <div class="pies-kpi-sub">电池储能 + 269.9 kW 热泵</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">建设总投资（CAPEX）</div>
    <div class="pies-kpi-value">530.5 万元</div>
    <div class="pies-kpi-sub">差额税后 NPV = +949.7 万元</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">IRR / 动态回收期</div>
    <div class="pies-kpi-value pies-kpi-value--pos">30.9%</div>
    <div class="pies-kpi-sub">3.94 年回收 · Gap = 0.0%</div>
  </div>
</div>

| 评估维度 | 实测指标数值 | 工程与财务口径说明 |
| :--- | ---: | :--- |
| 计算周期与时间分辨率 | 87,648 步 | `1h` 分辨率，覆盖连续 10 年（含公历闰年对齐） |
| 推荐光伏装机容量 | 1,200 kWp | 由 `highs_milp@1.3.1` + `highs@1.16.1` 联合求解得出 |
| 推荐电池储能容量 | 1,000 kWh | 协同平抑负荷高峰并配合峰谷电价充放套利 |
| 推荐空气源热泵容量 | 269.9 kW | 替代部分高碳燃气供热并优化电热综合用能成本 |
| 项目建设总投资（CAPEX） | 530.5 万元 | 严格汇总自画布新增设备的 `construction[]` 科目 |
| 税后增量净现值（NPV） | +949.7 万元 | 采用 `difference` 模式相对冻结基准方案税后现金流作差 |
| 内部收益率（IRR） | 30.9% | 非负区间唯一解，全投资税后口径 |
| 动态投资回收期 | 3.94 年 | 含折现率折算的累计增量税后净现金流转正年份 |
| 求解最优性间隙（Gap） | 0.0% | 数学证明为规划边界内的全局最优解 |

<figure class="pies-figure">
  <img src="/images/brand/showcase-results-light.png" alt="10 年期园区算例结果分析总览页面：显示 NPV、IRR、动态回收期与 11 年现金流图" />
  <figcaption>图 4：「结果分析 → 总览」实景——集中展示最优装机、核心财务指标与逐年现金流瀑布趋势。</figcaption>
</figure>

<figure class="pies-figure">
  <img src="/images/brand/showcase-results-planning-sol.png" alt="全局最优解证明（Gap 0.0%）与最优装机容量推荐表" />
  <figcaption>图 5：规划最优解明细——展示各设备决策变量收敛结果及 `Gap = 0.0%` 全局最优性证明。</figcaption>
</figure>

::: tip 下载内置离线示范包，1 分钟上手体验
部署启动 pIES 后，可直接下载以下两个内置示范项目包并在「项目工作台」点击导入，无需准备任何额外 CSV 即可跑通完整求解：
- [园区光伏与燃气供热示范包（`campus-pv-gas.zip`）](/downloads/campus-pv-gas.zip)
- [园区热泵供热示范包（`campus-heat-pump.zip`）](/downloads/campus-heat-pump.zip)
:::

---

## AI MCP 协同与开源许可

### 原生 AI 协同工作流（`pIES v1.11.0` MCP 架构）

pIES 内置无状态 Streamable HTTP MCP 接口（`/api/mcp`，JSON-RPC 2.0），帮助支持 MCP 协议的外部 AI 客户端在**无源码、无本地后门**的前提下安全辅助工程师完成表格清洗、建模草稿与多方案对比：

- **完整能力矩阵**：开放 **59 个带安全标注（`annotations`）的工具**、**8 个严格校验的内置 Prompts**、**5 份只读导览资源**（`pies://guide/{start,concepts,modeling,results,extensions}`）、双语帮助手册资源模板（`pies://manual/{locale}/{doc_id}`）、**14 个核心工具精简 `outputSchema`**、按需展开的渐进式摘要视图（`detail="summary"`）以及前后端同源的单源诊断提示。
- **权限最小化与安全防线**：外部 AI 使用在「系统设置」签发的受控 MCP 凭证（权限取用户权限与凭证权限交集 `P_MCP = P_user ∩ P_token`），默认仅限只读查看与草稿编辑；仅在签发时显式勾选 **「允许提交计算任务与选定结果方案」** 后才允许发起计算。项目删除、`/admin` 治理界面、改密与 MCP 凭证管理在 MCP 层硬性屏蔽。
- **官方工作流 Skill**：随软件提供纯方法论型官方 Skill 包（[下载 `pies-mcp-workflow.zip`](/downloads/pies-mcp-workflow.zip)），引导 AI 严格遵守“先查基线、后改草稿、必过校验、只引用封存证据”的工程底线。

### 开源许可协议

pIES 基于 **[Mozilla Public License 2.0（MPL-2.0）](https://github.com/ThermalEng/pIES/blob/master/LICENSE)** 开源发布，允许免费用于工程规划测算、科研教学与企业内部部署。
