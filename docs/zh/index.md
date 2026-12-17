---
layout: home

hero:
  name: "pIES"
  text: "开源综合能源系统规划与经济测算工作台"
  tagline: "可视化建模 · 8,760 小时全周期寻优与经济测算 · AI 助手直连，4 小时出报告"
  image:
    light: /images/brand/logo-mark-color.svg
    dark: /images/brand/logo-mark-white.svg
    alt: pIES
  actions:
    - theme: brand
      text: 安装指南
      link: /zh/getting-started/installation
    - theme: alt
      text: 首次计算快速入门
      link: /zh/getting-started/quick-start
    - theme: alt
      text: 从零建立项目教程
      link: /zh/getting-started/build-from-scratch
    - theme: alt
      text: 产品概览
      link: /zh/overview/product-introduction

features:
  - title: 免费开源 · 本地可控
    details: 基于 MPL-2.0 协议开源免费，无商业授权费；全部模型、数据与计算留在本地容器运行，保护工程数据安全。
  - title: 易用高效 · 4 小时出报告
    details: 零代码可视化建模，内置 HiGHS 求解器与完整财税引擎；直连 AI 助手自动清洗表格、跑多方案对比并直出报告。
  - title: 灵活开放 · 社区生态
    details: 设备模型、地方财税预设、数据生成器与求解器全模块化；支持一键下载社区共享资源或按公开契约自由自定义。
  - title: 8,760 小时全周期寻优
    details: 直接按 8,760 小时连续步长联合优化 10–25 年调度与设备容量，输出可验证的全局最优解（Gap = 0.0%）。
  - title: 完整财税与差额评价
    details: 一体化联算分时电价、自然月需量费、增值税留抵、折旧、所得税、期末残值与改造前后差额现金流，一键导出中/英文 Excel。
  - title: 可复现的数据生成器 DAG
    details: 支持上传标准步长 CSV 或串联 5 款官方数据生成器构建防环 DAG，一键重新生成并发布不可变数据集版本。
---

<div style="margin-top: 24px;">

<span class="pies-badge">v2.0.0 目标发布口径</span> &nbsp; 当前实测基线：`pIES v1.11.0`（含 PR #156） · 基于 **MPL-2.0** 开源发布 · [GitHub 源码](https://github.com/ThermalEng/pIES) · [查看 v2.0.0 发布收口清单](/zh/reference/v2-checklist)

<!-- TODO(v2.0.0): v2.0.0 正式发版后，将页面顶部的基线说明切换为正式 v2.0.0 Release 链接 -->

</div>

## 10 年期园区实算效果一览

以下指标与实景画面均取自 **pIES v1.10.0+ / v1.11.0** 实测基线中真实运行的 **「低碳示范园区光储热综合能源规划」** 算例（10 年运营期 / 87,648 小时连续步长，完成现状电网 + 燃气锅炉基准模拟与光储热联合优化差额对比）：

<div class="pies-kpi-strip">
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">推荐最优装机组合</div>
    <div class="pies-kpi-value">1,200 kWp</div>
    <div class="pies-kpi-sub">光伏 + 1,000 kWh 储能 + 269.9 kW 热泵</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">建设总投资（CAPEX）</div>
    <div class="pies-kpi-value">530.5 万元</div>
    <div class="pies-kpi-sub">设备内聚建设与运维成本同源核算</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">增量税后净现值（NPV）</div>
    <div class="pies-kpi-value pies-kpi-value--pos">+949.7 万元</div>
    <div class="pies-kpi-sub">相对现状基准差额评价结果</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">内部收益率（IRR）</div>
    <div class="pies-kpi-value pies-kpi-value--pos">30.9%</div>
    <div class="pies-kpi-sub">动态回收期 3.94 年</div>
  </div>
  <div class="pies-kpi-item">
    <div class="pies-kpi-label">求解最优性证明</div>
    <div class="pies-kpi-value">Gap = 0.0%</div>
    <div class="pies-kpi-sub">HiGHS 1.16.1 全局最优解</div>
  </div>
</div>

<figure class="pies-figure">
  <img src="/images/brand/pies-workbench-tour.gif" alt="pIES 实景工作流演示（基于 v1.10.0+ / v1.11.0 实测基线）：多能拓扑画布到 8,760 小时数据体检、11 年现金流与财务指标、全局最优装机方案、深色工程调度曲线及 AI 协同接入" />
  <figcaption>pIES 全流程实景工作流演示（实测基线：pIES v1.10.0+ / v1.11.0）：从多能系统建模、时序数据体检到全局最优配置、11 年现金流、深色调度曲线与 AI 协同配置。</figcaption>
</figure>

## 核心工作台实景

<div class="pies-showcase-grid">
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-canvas.png" alt="系统建模多能网络画布：电网、光伏、储能、热泵、燃气锅炉、气源与电热负荷" />
    <p><strong>1. 可视化多能系统建模</strong> — 常用设备即选即连，电（蓝）/ 热（橙）/ 气（金）流向清晰，设备造价与能源计价在侧栏内聚填写。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-data-preview.png" alt="逐时电负荷数据质量概览与原步曲线预览" />
    <p><strong>2. 逐时负荷与电价一键体检</strong> — 支持导入标准步长 CSV 或使用内置数据生成器，自动展示逐时曲线与峰谷均值统计。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-light.png" alt="结果分析总览：NPV +949.7 万元、IRR 30.9%、回收期 3.94 年与 11 年现金流趋势图" />
    <p><strong>3. 核心财务指标与 11 年现金流</strong> — 自动算出 NPV、IRR、静态/动态回收期与逐年净现金流趋势，支持一键导出中/英文 Excel 报告。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-planning-sol.png" alt="全局最优解证明（Gap 0.0%）与最优装机容量推荐表" />
    <p><strong>4. 自动给出最优装机配置</strong> — 告别人工反复试凑容量，直接给出光伏、储能与热泵最优装机与全局最优性证明（Gap = 0.0%）。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-dark.png" alt="深色模式 6 天原步长多能功率调度曲线" />
    <p><strong>5. 小时级运行调度曲线（深色模式）</strong> — 直观检验光伏出力、储能低谷充电高峰放电、热泵供热与锅炉调峰的真实逐时波形。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-ai-mcp.png" alt="系统设置中的 MCP 协同凭证与官方 Skill 包下载" />
    <p><strong>6. AI 助手直连（MCP + Skill）</strong> — 在「系统设置」生成凭证，本机直接发给 AI 助手自动连接（公网建议手动配置），4 小时完成方案与报告。</p>
  </div>
</div>

## 社区生态与自由扩展

pIES 开箱预装 **11 款通用设备模型**与 **8 款官方核心插件**（[pIES-Market 社区市场](https://market.pies.maopao.fun/)另含 9 款官方扩展制品，源码与投稿审核治理位于 [ThermalEng/pIES-Market](https://github.com/ThermalEng/pIES-Market)），并依托开放社区持续演进：

- **一键获取行业共享资源**：依托 `pIES-Market` 社区生态，未来可在「扩展中心」一键下载全国各省分时电价、地方财会与税制预设，以及各行业常见综合能源设备模型。
- **全链路自由自定义**：无需改动主程序源码，也不依赖私有 SDK，可按公开契约自定义**设备模型**、**地方财会/税制参数**、**数据序列生成器**、**多维评价器**，乃至替换为自己的**优化求解器**。详见 [设备模型及插件入门](/zh/developer/models-and-plugins)。

## 一键本地安装（Windows / Linux / macOS）

唯一前提是本地已安装并启动 **Docker 与 Docker Compose v2**，且首次安装需联网构建基础镜像与插件。无需在宿主机安装 Python、Node.js 或任何数学求解器。

::: info 还没安装 Docker？按系统查看安装教程
- **Windows**：[Docker Desktop 官方安装教程](https://docs.docker.com/desktop/setup/install/windows-install/)
- **macOS**：[Docker Desktop 官方安装教程](https://docs.docker.com/desktop/setup/install/mac-install/)
- **Linux**：[Docker Engine 官方安装教程](https://docs.docker.com/engine/install/)
- **中文图文指南**：[《Docker — 从入门到实践》全平台安装教程](https://yeasy.gitbook.io/docker_practice/install)
:::

安装脚本由官网统一托管，无需先访问 `raw.githubusercontent.com`；国内外安装仅切换代码与依赖下载源，均连接同一个官方社区市场（`https://market.pies.maopao.fun/`）。

**Windows（PowerShell）**

::: code-group
```powershell [中国大陆（推荐，国内源加速）]
$env:PIES_MIRROR="cn"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [国际 / GitHub 官方源]
(irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

**Linux / macOS（终端）**

::: code-group
```bash [中国大陆（推荐，国内源加速）]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn bash
```

```bash [国际 / GitHub 官方源]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
```
:::

<!-- TODO(v2.0.0): 待 v2.0.0 正式发布打 Tag 后，核对安装脚本默认拉取标签是否切换为 --tag v2.0.0 -->

::: tip 立即下载离线示范项目包、教程 CSV 与官方 Skill
安装就绪后，可在「项目工作台」点击导入以下离线示范包体验完整优化流程，或配合教程从零建项、在「系统设置」接入 AI 助手：
- [园区光伏与燃气供热示范包（`campus-pv-gas.zip`）](/downloads/campus-pv-gas.zip) — 配套 [首次计算快速入门](/zh/getting-started/quick-start)
- [园区热泵供热示范包（`campus-heat-pump.zip`）](/downloads/campus-heat-pump.zip) — 配套 [两个基础案例教程](/zh/tutorials/basic-cases)
- [办公园区太阳辐照度序列（`b06-solar-irradiance-1h.data.csv`）](/downloads/b06-solar-irradiance-1h.data.csv) — 配套 [从零建立项目教程](/zh/getting-started/build-from-scratch)
- [官方 AI 协同工作流 Skill 包（`pies-mcp-workflow.zip`）](/downloads/pies-mcp-workflow.zip) — 配套 [MCP 快速入门](/zh/ai-mcp/mcp-quick-start)
- [最小设备原型示例（`example-electric-heater.device.yaml`）](/downloads/example-electric-heater.device.yaml) · [零 SDK 评价器插件示例（`example-peak-audit.algorithm.zip`）](/downloads/example-peak-audit.algorithm.zip) — 配套 [设备模型及插件入门](/zh/developer/models-and-plugins)
:::

## 文档导航

| 文档页面 | 适合阅读对象与核心内容 |
| :--- | :--- |
| [安装部署指南](/zh/getting-started/installation) | Windows / Linux / macOS 一键安装、Docker Compose 配置、`pies.toml`、安全基线、插件升级与备份恢复 |
| [首次计算快速入门](/zh/getting-started/quick-start) | 5 分钟上手：下载并导入示范包、前置校验、提交 1 年期优化与导出 21 页签 Excel |
| [从零建立项目教程](/zh/getting-started/build-from-scratch) | 约 1 分钟实跑 5 年期办公园区光储规划：数据生成器 DAG、2 小时储能约束与差额 NPV/IRR |
| [使用手册（8 章图文参考）](/zh/user-guide/) | 按界面模块查阅的图文参考：项目版本、系统建模、数据准备、财税规划配置、校验任务、结果导出、管理排查与能力限制 |
| [两个基础案例教程](/zh/tutorials/basic-cases) | 深度对比 NPV 最大化与总成本最小化建模、固定/可变运维及 IRR `out_of_domain` / `no_solution` 语义 |
| [工程案例验证报告](/zh/tutorials/engineering-validation) | 25 年 `438,288` 步工业园区光储脱敏实测：全量物理残差 `≤ 3.03×10⁻⁹ kW`、26 年全税制 NPV 对账相对误差 `≤ 6.75×10⁻¹⁵` 与收敛剖析 |
| [生态扩展与公共契约](/zh/developer/) | [扩展架构与系统边界](/zh/developer/) · [14 份公开 JSON Schema、文件格式与 v2.0.0 版本政策](/zh/developer/contracts) |
| [设备模型及插件入门](/zh/developer/models-and-plugins) | 端到端编写并验证自包含 `.device.yaml` 设备原型与零 SDK Python 评价器插件（含示例下载） |
| [MCP 快速入门](/zh/ai-mcp/mcp-quick-start) | 签发受控 MCP 凭证、配置 AI 客户端、验证权限隔离边界并复现 59 工具渐进式协同工作流 |
| [安装及使用 FAQ](/zh/faq/) | 覆盖安装、基线、建模、数据 DAG、财税求解、扩展中心与 MCP 的高频故障可执行排查清单 |
| [专业知识库](/zh/knowledge/) | 全周期 MILP 规划建模基础、分时电价与全税制差额财评、园区光储协同选型与调度工程要点 |
| [在线交互演示（demo.pies.maopao.fun）](https://demo.pies.maopao.fun/) | 免安装纯前端体验原版工作台与 4 套脱敏预计算项目（拓扑、数据、容量解、现金流、逐时波形与封存 Excel；演示账号 `demo` / `pies-demo-2026`） |
| [标准产品介绍](/zh/overview/product-introduction) | 一句话定位、三档标准对外口径、6 步核心工作流、预装 11 设备与 8 插件全表及示范算例说明 |
| [功能、场景与能力边界](/zh/overview/capabilities-and-boundaries) | 适合谁/不适合谁、7 大核心模块能力清单、明确硬限制与典型应用场景速查 |
| [中英文术语表](/zh/reference/glossary) | 平台核心工程术语与软件界面导航、按钮、页签的中英文对照规范 |
| [v2.0.0 发布收口清单](/zh/reference/v2-checklist) | 实测基线（`pIES v1.11.0`）与目标公开发布版本 `v2.0.0` 的待收口项跟踪表 |
