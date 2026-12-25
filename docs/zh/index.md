---
layout: home
title: "pIES — 开源综合能源系统规划软件与经济测算平台"
titleTemplate: false

hero:
  name: "pIES"
  text: "新一代综合能源系统规划与计算平台"
  tagline: "可视化建模 · 全周期寻优 · AI 助理报告直出"
  image:
    light: /images/brand/logo-mark-color.svg
    dark: /images/brand/logo-mark-white.svg
    alt: pIES
  actions:
    - theme: brand
      text: 在线演示
      link: https://demo.pies.maopao.fun/
      rel: noopener noreferrer nofollow
    - theme: alt
      text: 安装指南
      link: /zh/getting-started/installation
    - theme: alt
      text: 产品概览
      link: /zh/overview/product-introduction
    - theme: alt
      text: 快速入门
      link: /zh/getting-started/quick-start

features:
  - title: 免费开源 · 本地可控
    details: 基于 MPL-2.0 协议开源免费，无商业授权费；核心模型、数据与求解留在本地或团队自有服务器容器运行，接入外部 AI 助手时通过受控权限令牌明确数据边界。
  - title: 易用高效 · AI 报告直出
    details: 零代码可视化建模，内置 HiGHS 求解器与完整财税引擎；直连 AI 助理自动清洗表格、跑多方案对比，基于封存结果直出可研与汇报报告。
  - title: 灵活开放 · 社区生态
    details: 设备模型、地方财税预设、数据生成器与求解器全模块化；支持一键下载社区共享资源或按公开契约自由自定义。
  - title: 多年连续时序全周期寻优
    details: 按小时或半小时连续步长联合优化 10–25 年运行调度与设备容量，支持自定义求解容差并输出可追溯的最优性 Gap 证明。
  - title: 完整财税与差额评价
    details: 一体化联算分时电价、自然月需量费、增值税留抵、折旧、所得税、期末残值与改造前后差额现金流，一键导出中/英文 Excel。
  - title: 可复现的数据生成与版本管理
    details: 支持上传标准步长 CSV 或使用内置数据生成器一键合成负荷与分时电价，按依赖关系自动更新并版本化追溯。
---

<div style="margin-top: 24px;">

<span class="pies-badge">开源免费 · MPL-2.0</span> &nbsp; 面向园区、厂区与建筑级综合能源规划 · [软件选型对比](/zh/overview/comparison) · [GitHub 源码](https://github.com/ThermalEng/pIES) · [在线交互演示](https://demo.pies.maopao.fun/)

</div>

## 10 年期园区实算效果一览

以下指标与实景画面均取自真实运行的 **「低碳示范园区光储热综合能源规划」** 算例（10 年运营期 / 87,648 小时连续步长，完成现状电网 + 燃气锅炉基准模拟与光储热联合优化差额对比）：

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

::: info 25 年大规模工程验证报告
除 10 年期示范算例外，我们还公开了 **25 年 `438,288` 步（半小时分辨率）工业园区光储脱敏实测对账报告**：全量物理平衡残差 `≤ 3.03×10⁻⁹ kW`、26 年全税制 NPV 独立复核相对误差 `≤ 6.75×10⁻¹⁵`。查看 [工程案例验证报告 →](/zh/tutorials/engineering-validation)
:::

<figure class="pies-figure">
  <img src="/images/brand/pies-workbench-tour.gif" width="1080" height="675" loading="lazy" alt="pIES 实景工作流演示：多能拓扑画布到 8,760 小时数据体检、11 年现金流与财务指标、全局最优装机方案、深色工程调度曲线及 AI 协同接入" />
  <figcaption>pIES 全流程实景工作流演示：从多能系统建模、时序数据体检到全局最优配置、11 年现金流、深色调度曲线与 AI 协同配置。</figcaption>
</figure>

## 核心工作台实景

<div class="pies-showcase-grid">
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-canvas.png" width="1440" height="900" loading="lazy" alt="系统建模多能网络画布：电网、光伏、储能、热泵、燃气锅炉、气源与电热负荷" />
    <p><strong>1. 可视化多能系统建模</strong> — 常用设备即选即连，电（蓝）/ 热（橙）/ 气（金）流向清晰，设备造价与能源计价在侧栏内聚填写。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-data-preview.png" width="1440" height="900" loading="lazy" alt="逐时电负荷数据质量概览与原步曲线预览" />
    <p><strong>2. 逐时负荷与电价一键体检</strong> — 支持导入标准步长 CSV 或使用内置数据生成器，自动展示逐时曲线与峰谷均值统计。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-light.png" width="1440" height="900" loading="lazy" alt="结果分析总览：NPV +949.7 万元、IRR 30.9%、回收期 3.94 年与 11 年现金流趋势图" />
    <p><strong>3. 核心财务指标与 11 年现金流</strong> — 自动算出 NPV、IRR、静态/动态回收期与逐年净现金流趋势，支持一键导出中/英文 Excel 报告。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-planning-sol.png" width="1440" height="900" loading="lazy" alt="全局最优解证明（Gap 0.0%）与最优装机容量推荐表" />
    <p><strong>4. 自动给出最优装机配置</strong> — 告别人工反复试凑容量，直接给出光伏、储能与热泵最优装机与全局最优性证明（Gap = 0.0%）。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-results-dark.png" width="1440" height="900" loading="lazy" alt="深色模式 6 天原步长多能功率调度曲线" />
    <p><strong>5. 小时级运行调度曲线（深色模式）</strong> — 直观检验光伏出力、储能低谷充电高峰放电、热泵供热与锅炉调峰的真实逐时波形。</p>
  </div>
  <div class="pies-showcase-card">
    <img src="/images/brand/showcase-ai-mcp.png" width="1440" height="900" loading="lazy" alt="系统设置中的 MCP 协同凭证与官方 Skill 包下载" />
    <p><strong>6. AI 助理直连（MCP + Skill）</strong> — 在「系统设置」签发受控凭证接入 AI 助理，自动清洗数据、跑多方案对比并基于封存证据直出报告。</p>
  </div>
</div>

## 社区生态与自由扩展

pIES 开箱即具备完整的建模、求解与评价能力，并依托开放社区持续扩展：

- **开箱生态与扩展中心**：已内置 **11 款通用设备原型**与 **10 款核心插件**，「扩展中心」同步提供 **9 款官方扩展制品**（[pIES-Market 社区市场](https://market.pies.maopao.fun/)，源码与投稿治理位于 [ThermalEng/pIES-Market](https://github.com/ThermalEng/pIES-Market)），并持续开放各地区分时电价、地方财税预设与行业设备模型的一键共享。
- **全链路自由自定义**：无需改动主程序源码，也不依赖私有 SDK，可按公开契约自定义**设备模型**、**地区财会/税制参数**、**数据序列生成器**、**多维评价器**，乃至替换为自己的**优化求解器**。详见 [设备模型及插件入门](/zh/developer/models-and-plugins)。

## 一键安装与部署（单机 / 团队服务器）

**开箱即用**：一键安装脚本已内置 **Docker（自带 Compose v2）** 安装引导——若本机尚未安装，运行脚本后按提示确认即可自动安装；已装好环境则直接开始部署。默认拉取预构建多架构镜像，无需在宿主机安装 Git、Python、Node.js 或任何数学求解器，约 **30–60 秒** 启动就绪。

::: tip 部署方式建议：个人单机 vs. 团队服务器（B/S 推荐）
pIES 原生采用 **B/S（浏览器/服务器）架构**：
- **个人体验与单机测算**：可在 Windows / macOS / Linux 个人电脑一键启动，几分钟内快速试用。
- **项目团队、设计院与科研课题组（推荐）**：更建议在自有 Linux 服务器或内网工作站上集中部署，成员无需在各自电脑安装 Docker，**打开浏览器即可直接访问**；同时服务器算力更充裕，可避免 10–25 年长周期优化因个人电脑休眠、合盖或内存不足而中断，**计算更稳定、账号与数据备份维护也更省心**。服务器上线安全基线详见 [安装部署指南](/zh/getting-started/installation)。
:::

请按所在网络环境选择以下安装命令（国内外安装均接入同一官方社区市场 `market.pies.maopao.fun`；升级、回滚与源码构建详见 [安装部署指南](/zh/getting-started/installation)）：

::: info 还没安装 Docker？按系统查看安装教程
- **Windows**：[Docker Desktop 官方安装教程](https://docs.docker.com/desktop/setup/install/windows-install/)
- **macOS**：[Docker Desktop 官方安装教程](https://docs.docker.com/desktop/setup/install/mac-install/)
- **Linux**：[Docker Engine 官方安装教程](https://docs.docker.com/engine/install/)
- **中文图文指南**：[《Docker — 从入门到实践》全平台安装教程](https://yeasy.gitbook.io/docker_practice/install)
:::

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

::: tip 立即下载离线示范项目包、教程 CSV 与官方 Skill
安装就绪后，可在「项目工作台」点击导入以下离线示范包体验完整优化流程，或配合教程从零建项、在「系统设置」接入 AI 助手：
- [园区光伏与燃气供热示范包（`campus-pv-gas.zip`）](/downloads/campus-pv-gas.zip) — 配套 [首次计算快速入门](/zh/getting-started/quick-start)
- [园区热泵供热示范包（`campus-heat-pump.zip`）](/downloads/campus-heat-pump.zip) — 配套 [两个基础案例教程](/zh/tutorials/basic-cases)
- [办公园区太阳辐照度序列（`office-solar-irradiance-1h.data.csv`）](/downloads/office-solar-irradiance-1h.data.csv) — 配套 [从零建立项目教程](/zh/getting-started/build-from-scratch)
- [官方 AI 协同工作流 Skill 包（`pies-mcp-workflow.zip`）](/downloads/pies-mcp-workflow.zip) — 配套 [MCP 快速入门](/zh/ai-mcp/mcp-quick-start)
- [最小设备原型示例（`example-electric-heater.device.yaml`）](/downloads/example-electric-heater.device.yaml) · [零 SDK 评价器插件示例（`example-peak-audit.algorithm.zip`）](/downloads/example-peak-audit.algorithm.zip) — 配套 [设备模型及插件入门](/zh/developer/models-and-plugins)
:::
