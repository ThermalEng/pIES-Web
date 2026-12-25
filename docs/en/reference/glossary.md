---
title: "Integrated Energy System, Storage Optimization & Finance Glossary (EN/ZH)"
description: Authoritative Chinese-English terminology and verbatim UI label reference for pIES documentation.
---

# Bilingual Glossary

This glossary ensures strict Chinese–English terminology parity across the pIES documentation site, manuals, tutorials, and live web interface. Every UI navigation item and control label matches the live pIES frontend verbatim.

## Core Engineering Concepts

| English Term | Chinese Term | Plain-English Engineering Definition |
| :--- | :--- | :--- |
| 4-Field Project Baseline | 四字段项目基线 | Four immutable timing and scenario settings locked at project creation: time resolution (`15min`/`30min`/`1h`), start year, operation years, and scenario mode. |
| Energy Carrier | 能源载体 | Physical energy medium flowing between devices, consistently color-coded across canvas and diagrams: <span class="pies-carrier pies-carrier--elec">Electricity</span> <span class="pies-carrier pies-carrier--heat">Heat</span> <span class="pies-carrier pies-carrier--cool">Cooling</span> <span class="pies-carrier pies-carrier--gas">Gas</span>. |
| Self-Contained Device Prototype | 自包含设备原型 | A library template bundling parameters, ports, equations, and optional `regional_economics` defaults (all 16 official devices are at `r4` with embedded `data/*.csv` retired); dropping it onto the canvas creates an independent deep copy (Copy-on-Drop). |
| Existing / New Asset (`asset_origin`) | 存量设备 / 新增设备 | Strict economic dichotomy: `existing` assets (including grid/fuel boundaries) carry energy tariffs and demand charges only; `new` assets carry construction CAPEX and maintenance only. |
| Device-Bound Economics | 设备内聚经济 | Declaring energy tariffs, demand charges, CAPEX, and O&M directly inside each device node's **Economics** tab so topology and cost sheets stay synchronized. |
| Regional Device Economics (`regional_economics`) | 地区默认设备经济 | Replaces the retired monolithic `economics` block in `v2.0.0` (`r4` device prototypes), grouping copyable default CAPEX, O&amp;M, or tariff entries by region and currency. |
| Regional Tax Profile (`FinanceProfile`) | 地区财税预设 | Reusable regional tax template defining VAT categories, credit pools, surtaxes, and corporate income tax rules—free of project-specific equipment prices. |
| Project Overrides (`FinanceOverrides`) | 项目覆盖 | Sparse project-level overrides layered on top of a Regional Tax Profile to customize tax rates, custom cash flows, or project-level depreciable assets. |
| Data Generator DAG | 数据生成器 DAG | A directed acyclic graph of data-generator plugins (e.g., `monthly_tou@2.0.0`, `naive@2.0.0`) that expands `data_raw` tables or schedules into reproducible, immutable `data_full` dataset versions in topological order. |
| Canonical Step CSV | 标准步长 CSV | Timezone-free CSV indexed by contiguous `step = 0, 1, 2, ...` under unified `ies.device-data@1.0.0` (carrying both device profiles and time-varying price columns; legacy `ies.price-series`, `data_repeat`, and `monthly_daily` are retired in `v2.0.0`), supporting multi-column reuse across devices. |
| Difference Comparison Evaluation | 差额对比评价 | With-project vs. without-project comparison where candidate and frozen baseline are each taxed under their own rules before computing after-tax net cash flow difference `CF_c - CF_b`. |
| Sealed Evidence | 封存证据 | Immutable, read-only package of solver outputs, financial cash flows, hourly dispatch series, and frozen input snapshots—the single source of truth for Excel and AI reports. |
| Zero-SDK Plugin | 零 SDK 插件 | Standalone CLI computation plugin built purely against public JSON/CSV file contracts with zero pIES SDK dependency, executed inside ephemeral network-isolated containers. |
| Declared Output Indicators | 声明输出指标 | Static catalog of output KPI labels and physical units declared by an evaluator plugin, previewed read-only in **Calc Config** before solving so engineers know what outputs the plugin delivers. |
| Parameter Binding | 参数绑定 | Typing plugin inputs in **Calc Config** directly to live project canvas devices, ports, or compatible dynamic dataset columns, with automatic candidate filtering and dimensional validation (`port aggregate × factor unit = target dimension`). |
| Copy-on-Pick Preset | 值拷贝预设 | Plugin-bundled parameter or reference factor template that copies concrete values and units straight into the project config upon selection without storing a back-reference, insulating saved projects from plugin upgrades. |
| Single Active Version Policy | 单活动版本策略 | Local catalog policy keeping exactly one active version per `(kind, stable_id)`; upgrades never break existing Copy-on-Drop canvas nodes or previously sealed results. |
| MCP Credential | MCP 协同凭证 | Scoped Bearer token for external AI clients connecting to `/api/mcp`. Read/modeling only by default; compute submission and scheme selection require explicit opt-in. |

## Verbatim UI Navigation & Controls

| English UI Label | Chinese UI Label | Location |
| :--- | :--- | :--- |
| Project Workspace | 项目工作台 | Global top navigation |
| Extensions | 扩展中心 | Global top navigation (`My Creations / Drafts`, `Market & Installed`, admin `Sources & Approval`) |
| Accounts | 账号管理 | Global top navigation (Admin only) |
| Settings | 系统设置 | Global top navigation (Admin includes `Audit Log` tab) |
| Help Center | 帮助中心 | Global top navigation (offline bilingual manual) |
| System Modeling / Data | 系统建模 / 数据管理 | Project workbench · Inputs |
| Calc Config / Planning Config / Finance | 计算配置 / 规划配置 / 财务配置 | Project workbench · Setup |
| Declared indicators / Parameter presets (Copy-on-Pick) | 输出指标 / 参数预设（Copy-on-Pick 值拷贝） | Calc Config · Evaluator &amp; algorithm parameters |
| Factor source (Constant / Dataset column) | 因子来源（常数值 / 动态数据集列） | Calc Config · Parameter binding row |
| Validation / Tasks | 校验 / 任务中心 | Project workbench · Execution |
| Results / Versions / Exports | 结果分析 / 版本历史 / 导出 | Project workbench · Outputs |
| Physical & Data / Economics / Advanced: Ports & Equations | 物理参数 / 经济参数 / 高级：端口与方程 | System Modeling · Right inspector tabs |
| Generate data series / Regenerate All | 生成数据序列 / 重新生成全部 | Data page |
| Overview / Financials & Cash Flows / Process & Tax / Engineering & Curves | 总览 / 财务与现金流 / 过程与税务 / 工程与曲线 | Results page tabs |
| Apply scheme / Export Excel | 应用方案 / 导出 Excel | Results page actions |
| Allow compute task submission & scheme selection | 允许提交计算任务与选定结果方案 | Settings · MCP credential issuance toggle |
