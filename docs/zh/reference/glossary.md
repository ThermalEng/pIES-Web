---
title: "综合能源系统、储能优化与财务评价中英文术语表"
description: pIES 对外文档与软件界面统一使用的工程术语、中文译名与英文原文对照表。
---

# 中英文术语表

本术语表用于确保 pIES 官网文档、用户手册、案例教程与软件界面中的核心术语保持中英文严格一致。所有界面导航与按钮文案均以 pIES 实机界面为准。

## 核心工程概念

| 中文术语 | 英文规范表述 | 一句话工程解释 |
| :--- | :--- | :--- |
| 四字段项目基线 | 4-Field Project Baseline | 创建项目时一次性锁定、不可更改的 4 项时间与情景基线：计算分辨率（`15min`/`30min`/`1h`）、运行起始年、运营年限与情景模式。 |
| 能源载体 | Energy Carrier | 系统中流动的能源形态，画布与图表统一用色标区分：<span class="pies-carrier pies-carrier--elec">电</span> <span class="pies-carrier pies-carrier--heat">热</span> <span class="pies-carrier pies-carrier--cool">冷</span> <span class="pies-carrier pies-carrier--gas">气</span>。 |
| 自包含设备原型 | Self-Contained Device Prototype | 设备库中自带物理参数、端口、数学方程及可选 `regional_economics` 地区默认经济参数的设备模板（官方 16 款已升版至 `r4`，不再携带包内 `data/*.csv`）；拖入画布即深拷贝为项目独立节点（Copy-on-Drop）。 |
| 存量设备 / 新增设备 | Existing / New Asset (`asset_origin`) | 区分设备经济口径的开关：存量设备（含电网/气源边界）只填能源购售电价与需量费；新增设备只填建设投资与运维费。 |
| 设备内聚经济 | Device-Bound Economics | 将每台设备的购售电价、需量费、建造成本与运维费直接写在画布设备节点的「经济参数」页签内，画图与算账同源。 |
| 地区默认设备经济 | Regional Device Economics (`regional_economics`) | 自 `v2.0.0`（设备 `r4`）起替代旧单块 `economics` 的原型默认经济字段，按地区/币种分组提供可复制的默认造价、运维或单价参数。 |
| 地区财税预设 | Regional Tax Profile (`FinanceProfile`) | 跨项目复用的地区通用税率、增值税留抵池、附加税与企业所得税规则模板，不含具体设备价格。 |
| 项目覆盖 | Project Overrides (`FinanceOverrides`) | 在选定的地区财税预设基础上，针对当前项目微调税率、自定义资金流或项目级折旧资产的增量配置。 |
| 数据生成器 DAG | Data Generator DAG | 由官方或自定义数据生成器插件按依赖关系串联的有向无环图（DAG），可将 `data_raw` 原始表或参数规则（如 `monthly_tou@2.0.0`、`naive@2.0.0`）展开并按拓扑顺序发布不可变的 `data_full` 数据集版本。 |
| 标准步长 CSV | Canonical Step CSV | 从 `step = 0` 连续递增的统一标准化数据文件（`ies.device-data@1.0.0`，同时承载设备运行数据与时变价格列；原 `ies.price-series` 与 `data_repeat`、`monthly_daily` 已在 `v2.0.0` 退役），不含时区歧义，支持多列跨设备复用。 |
| 差额对比评价 | Difference Comparison Evaluation | 有/无项目对比模式：候选方案与冻结基准方案分别按各自税务规则计税，再计算税后现金流差额 `CF_c - CF_b`。 |
| 封存证据 | Sealed Evidence | 计算完成后冻结保存的求解结果、财务现金流、逐时序列与输入快照，只读不可篡改，是 Excel 导出与 AI 报告的唯一事实来源。 |
| 零 SDK 插件 | Zero-SDK Plugin | 无需引入任何 pIES 私有开发库，仅按公开 JSON/CSV 文件契约编写并在断网临时容器中运行的独立命令行计算插件。 |
| 声明输出指标 | Declared Output Indicators | 评价器插件在清单中静态声明的产出指标名称与物理单位目录，在「计算配置」选中评价器时即可提前只读预览，无需试算即可明确结果维度。 |
| 参数绑定 | Parameter Binding | 在「计算配置」表单中直接将插件参数关联到当前画布中的设备实例、端口或兼容动态数据集列的机制，系统自动筛选候选并校验「端口聚合量 × 因子单位 = 目标结果量纲」。 |
| 值拷贝预设 | Copy-on-Pick Preset | 插件内建的参数或参考因子推荐模板；点选应用时将数值与单位直接拷贝写入当前项目配置，不保留回指插件的动态引用，后续插件升级不会静默改动历史项目参数。 |
| 单活动版本策略 | Single Active Version Policy | 同一设备原型或插件在本实例目录仅保留 1 个当前生效版本；升级覆盖后不影响已拖入项目的设备节点和已封存历史结果。 |
| MCP 协同凭证 | MCP Credential | 供外部 AI 助手连接 `/api/mcp` 的受限 Bearer 令牌，默认仅开放读写与建模，勾选授权后才允许提交计算与选定方案。 |

## 界面导航与常用控件对照

| 中文界面文案 | 英文界面文案 | 所在位置 |
| :--- | :--- | :--- |
| 项目工作台 | Project Workspace | 顶部主导航 |
| 扩展中心 | Extensions | 顶部主导航（含「我的创作/草稿」「市场与已安装」「源与审批」） |
| 账号管理 | Accounts | 顶部主导航（仅管理员） |
| 系统设置 | Settings | 顶部主导航（管理员含「审计日志」页签） |
| 帮助中心 | Help Center | 顶部主导航（离线双语手册） |
| 系统建模 / 数据管理 | System Modeling / Data | 项目工作台 · 建模输入 |
| 计算配置 / 规划配置 / 财务配置 | Calc Config / Planning Config / Finance | 项目工作台 · 参数设定 |
| 输出指标 / 参数预设（Copy-on-Pick 值拷贝） | Declared indicators / Parameter presets (Copy-on-Pick) | 计算配置 · 评价器与算法参数区 |
| 因子来源（常数值 / 动态数据集列） | Factor source (Constant / Dataset column) | 计算配置 · 参数绑定行 |
| 校验 / 任务中心 | Validation / Tasks | 项目工作台 · 运行求解 |
| 结果分析 / 版本历史 / 导出 | Results / Versions / Exports | 项目工作台 · 输出归档 |
| 物理参数 / 经济参数 / 高级：端口与方程 | Physical & Data / Economics / Advanced: Ports & Equations | 系统建模 · 右侧设备属性栏 |
| 生成数据序列 / 重新生成全部 | Generate data series / Regenerate All | 数据管理页 |
| 总览 / 财务与现金流 / 过程与税务 / 工程与曲线 | Overview / Financials & Cash Flows / Process & Tax / Engineering & Curves | 结果分析页签 |
| 应用方案 / 导出 Excel | Apply scheme / Export Excel | 结果分析页操作 |
| 允许提交计算任务与选定结果方案 | Allow compute task submission & scheme selection | 系统设置 · MCP 协同凭证签发开关 |
