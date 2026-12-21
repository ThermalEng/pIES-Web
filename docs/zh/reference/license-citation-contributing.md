---
title: 许可、引用、第三方依赖与参与贡献
description: pIES v2.0.0 版本与路线图政策、MPL-2.0 开源许可解读、学术与工程 BibTeX 引用规范（CITATION.cff）、第三方开源组件许可摘要以及问题反馈与社区贡献入口。
---

# 许可、引用、第三方依赖与参与贡献

本页集中提供 pIES 的版本演进政策、开源软件许可、学术与工程引用格式、第三方开源组件许可摘要，以及面向一线工程师、科研人员与开发者的反馈和参与贡献入口。所有内容与主仓库根目录治理文件（[`LICENSE`](https://github.com/ThermalEng/pIES/blob/master/LICENSE)、[`NOTICE`](https://github.com/ThermalEng/pIES/blob/master/NOTICE)、[`CITATION.cff`](https://github.com/ThermalEng/pIES/blob/master/CITATION.cff)、[`THIRD_PARTY_LICENSES.md`](https://github.com/ThermalEng/pIES/blob/master/THIRD_PARTY_LICENSES.md) 与 [`CONTRIBUTING.md`](https://github.com/ThermalEng/pIES/blob/master/CONTRIBUTING.md)）保持完全一致。

---

## 1. 版本与路线图政策

pIES 自 **`v2.0.0`** 公众正式版起执行严格的语义化版本约定（`MAJOR.MINOR.PATCH`）与公开契约冻结机制：

- **产品版本与契约基线**：`v2.0.0` 将全部 **14 份公开契约资产**（13 份公共 JSON Schema 与 1 份平台工程语义数据文件）以及 CSV 数据头、离线项目包（`ies.project-package`）和单机运维归档（`ies.ops-backup`）正式冻结于 `"1.0.0"` 基线。同主版本（`2.x`）内新增功能保持向后兼容，不可变历史快照与封存证据永久只读保留。
- **权威兼容与迁移政策**：关于版本位触发条件、数据库向前迁移、升级回滚边界与第三方制品 `compatibility.pies` 规则，详见本站 [**公开契约兼容与数据迁移政策**](/zh/developer/compatibility-and-migration)。
- **版本更新日志与后续路线图**：
  - [中文更新日志（`manual/changelog/README.md`）](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/README.md) · [English Changelog](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/en-US/README.md)
  - [中文路线图（`manual/changelog/roadmap.md`）](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/roadmap.md) · [English Roadmap](https://github.com/ThermalEng/pIES/blob/master/manual/changelog/en-US/roadmap.md)
  - [GitHub Releases 正式发布页](https://github.com/ThermalEng/pIES/releases)

---

## 2. 开源软件许可证（MPL-2.0）

pIES 基于 **[Mozilla Public License 2.0（MPL-2.0）](https://github.com/ThermalEng/pIES/blob/master/LICENSE)** 开源发布。面向工程与企业使用者的核心要点如下：

| 使用场景 | MPL-2.0 许可口径 |
| :--- | :--- |
| **工程咨询、科研教学与内部商业测算** | 完全免费，无商业授权费、无节点或年限限制；计算产出（Excel 报告、方案结论、图表）归使用者所有 |
| **商业系统集成与私有部署** | 允许将 pIES 集成至自有产品或企业内网部署；不要求公开按公开契约独立编写的外部插件、设备模型或业务系统源码 |
| **修改并对外分发 pIES 源码文件** | 若修改了受 MPL-2.0 覆盖的原始文件并对外分发，须按 MPL-2.0 条款公开这些被修改文件的源代码，并保留原有版权与许可声明 |
| **名称与 Logo 品牌使用** | **开源软件授权不等同于商标授权**；如需在对外衍生产品或服务中使用 pIES 名称或官方 Logo，请遵守品牌规范 |

::: info 版权署名与商标政策独立说明
- 版权署名与项目溯源见主仓库 [`NOTICE`](https://github.com/ThermalEng/pIES/blob/master/NOTICE)（仅作署名说明，不对 MPL-2.0 新增任何限制）。
- 名称、文字标识与官方矢量 Logo 的合理使用及书面授权规范，请参阅本站 [**版权署名、开源许可与商标政策**](/zh/reference/trademarks)。
:::

---

## 3. 学术与工程引用指南（`CITATION.cff`）

如在学术论文、学位论文、可行性研究报告或行业技术出版物中使用了 pIES，建议按主仓库 [`CITATION.cff`](https://github.com/ThermalEng/pIES/blob/master/CITATION.cff)（CFF `1.2.0` 标准）规范引用。你也可以直接在 [ThermalEng/pIES](https://github.com/ThermalEng/pIES) 页面右侧栏点击 **「Cite this repository」** 复制 APA 或 BibTeX 格式。

### BibTeX 引用

```bibtex
@software{pies_contributors_2026_pies,
  author  = {{pIES Contributors}},
  title   = {{pIES: Integrated Energy System Planning \& Financial Workbench}},
  version = {2.0.0},
  year    = {2026},
  month   = dec,
  license = {MPL-2.0},
  url     = {https://pies.maopao.fun/},
  note    = {Source code: https://github.com/ThermalEng/pIES}
}
```

### 纯文本引用范例

- **英文（APA 风格）**：
  `pIES Contributors. (2026). pIES: Integrated Energy System Planning & Financial Workbench (Version 2.0.0) [Computer software]. https://pies.maopao.fun/ (Source code: https://github.com/ThermalEng/pIES)`
- **中文参考格式**：
  `pIES Contributors. pIES: 综合能源系统规划与经济测算工作台（版本 2.0.0）[CP/OL]. (2026-12-19). https://pies.maopao.fun/（源码仓库：https://github.com/ThermalEng/pIES）.`

---

## 4. 第三方开源组件与许可摘要

pIES 依托成熟的开源生态构建。下表按运行层级汇总主仓库清单文件直接声明的第三方组件及其实际许可证（SPDX），完整逐项审计清单与版本范围请查阅主仓库 [`THIRD_PARTY_LICENSES.md`](https://github.com/ThermalEng/pIES/blob/master/THIRD_PARTY_LICENSES.md)：

| 模块层级 | 代表组件 | 许可证（SPDX） | 主要用途 |
| :--- | :--- | :--- | :--- |
| **Python 后端与平台服务** | `fastapi`、`sqlalchemy`、`pydantic`、`pydantic-settings`、`redis`、`openpyxl`、`jsonschema`、`PyYAML` | `MIT` | API 框架、ORM、配置校验、Excel 报表导出与契约校验 |
| **Python 后端与平台服务** | `uvicorn`、`numpy`、`scipy`、`passlib`、`itsdangerous`、`httpx`、`authlib` | `BSD-3-Clause`（`numpy` 含 `0BSD`/`MIT`/`Zlib`/`CC0-1.0` 随附组件） | ASGI 服务、数值计算、认证与 HTTP 客户端 |
| **Python 后端与平台服务** | `ijson` | `BSD-3-Clause AND ISC` | 大体量 JSON 流式解析 |
| **Python 后端与平台服务** | `python-multipart`、`bcrypt`、`docker` SDK | `Apache-2.0` | 文件上传、密码哈希与插件容器编排 |
| **Python 后端与平台服务** | `psycopg` / `psycopg-binary` | `LGPL-3.0-only` | PostgreSQL 数据库客户端驱动 |
| **Python 后端与平台服务** | `email-validator` | `Unlicense` | 邮箱格式校验 |
| **插件基础运行时与官方求解器** | `highspy==1.16.1`、`PyYAML` | `MIT` | 官方内置 LP/MILP 数学优化求解器（HiGHS）与配置解析 |
| **插件基础运行时与官方求解器** | `highspy-extras==1.16.1` | `Apache-2.0 AND BSD-3-Clause` | HiGHS 扩展求解库 |
| **Web 前端（React + Vite）** | `react`、`react-dom`、`react-router-dom`、`@xyflow/react`、`vite`、`@vitejs/plugin-react`、`@types/react`、`@types/react-dom` | `MIT` | 工作台界面、路由、可视化多能拓扑画布与构建工具 |
| **Web 前端（React + Vite）** | `yaml` / `typescript` | `ISC` / `Apache-2.0` | YAML 解析与类型编译 |
| **基础容器与运行时服务** | `postgres:16-alpine` 及 `libpq5` | `PostgreSQL License` | 主事务关系型数据库 |
| **基础容器与运行时服务** | `redis:7-alpine`（Redis 7.4.x） | `RSALv2 / SSPLv1` | 可重建的运行时缓存与短暂状态服务 |
| **基础容器与运行时服务** | `nginx:1.27-alpine` | `BSD-2-Clause` | 静态前端托管与 API 反向代理 |
| **基础容器与运行时服务** | `python:3.12-slim` / `node:20-alpine`（仅构建阶段） | `PSF-2.0` / `MIT` | 容器运行时与前端构建基础镜像 |
| **构建、开发与测试工具（非运行时）** | `setuptools>=77`、`pytest`、`ruff` / `pytest-asyncio`、`@playwright/test` | `MIT` / `Apache-2.0` | Python 打包构建、单元测试、代码静态检查与端到端浏览器验证 |

::: info 合规边界与品牌资产说明
- **`psycopg` / `psycopg-binary`（`LGPL-3.0-only`）**：作为未修改的外部 Python 依赖库安装并导入，使用者可依据 LGPL-3.0 条款独立替换或升级该驱动库。
- **`Redis`（`RSALv2 / SSPLv1`）**：仅作为未修改的外部容器服务通过网络协议调用以承载可重建的瞬时状态，未在 pIES 源码中修改、内嵌或二次分发。
- **品牌图形与字体**：全部官方品牌 SVG 图标均为 pIES 项目原创几何图形；前端界面仅声明系统字体栈（`Inter`、`Noto Sans SC`、`system-ui` 等），仓库中不打包任何第三方专有字体文件。
:::

---

## 5. 问题反馈与参与贡献入口

无论你是正在使用 pIES 的一线能源、暖通、电气工程师，还是希望分享行业设备模型、地方电价/财税预设或参与平台研发的开发者，都可以通过以下入口参与共建：

### 分类反馈入口（GitHub Issues）

我们为不同场景准备了结构化反馈表单，请前往 [**GitHub Issue 分类入口**](https://github.com/ThermalEng/pIES/issues/new/choose) 选择对应模板：

| 反馈类别 | 适用场景 | 对应标签 | 直达链接 |
| :--- | :--- | :--- | :--- |
| **缺陷反馈（Bug Report）** | 安装失败、界面异常、校验或求解报错、导出结果异常（请附版本号、系统/Docker 信息、复现步骤与脱敏日志） | `bug` | [提交缺陷反馈 →](https://github.com/ThermalEng/pIES/issues/new?template=bug_report.yml) |
| **功能建议（Feature Request）** | 新设备建模需求、财税规则扩展、报表图表改进或工作流体验优化 | `enhancement` | [提交功能建议 →](https://github.com/ThermalEng/pIES/issues/new?template=feature_request.yml) |
| **使用咨询与案例交流** | 部署排障、多能拓扑建项思路、分时电价/财税配置答疑或脱敏工程算例分享 | `question` | [发起咨询与交流 →](https://github.com/ThermalEng/pIES/issues/new?template=question_and_case.yml) |

### 参与代码、文档与社区市场贡献

- **代码与文档 PR 协作**：阅读主仓库 [**贡献指南（`CONTRIBUTING.md`）**](https://github.com/ThermalEng/pIES/blob/master/CONTRIBUTING.md)，基于 Docker & Docker Compose v2 在本地启动与验证环境，并按 [PR 模板](https://github.com/ThermalEng/pIES/blob/master/.github/PULL_REQUEST_TEMPLATE.md) 提交变更。向 `ThermalEng/pIES` 提交的贡献依据 MPL-2.0 第 2.5 条授权发布。
- **向社区市场贡献设备模型、算法插件与地区预设**：新增设备、数据生成器、求解器、评价器或地区财税预设**无需改动主程序源码**。参考本站 [**设备模型及插件入门**](/zh/developer/models-and-plugins)，将作品投稿至 [**ThermalEng/pIES-Market**](https://github.com/ThermalEng/pIES-Market)（社区市场目录见 [pIES-Market](https://market.pies.maopao.fun/)），或在已配置投稿网关的本地「扩展中心」按向导发起投稿。
- **改进官网文档与教程**：欢迎在官网文档仓库 [**ThermalEng/pIES-Web**](https://github.com/ThermalEng/pIES-Web) 反馈错别字、补充工程操作细节或完善中英文 FAQ。

### 维护者联系与私密安全反馈

- **联系邮箱**：[pies@team.maopao.fun](mailto:pies@team.maopao.fun)（用于安全漏洞私密报告、商标书面授权、产学研合作及商务交流）。
- **安全披露约定**：如发现尚未公开的安全隐患，请优先通过上述邮箱私密联系维护者，暂勿在公开 Issue 中披露未修复细节。

---

## 相关阅读

- [**版权署名、开源许可与商标政策**](/zh/reference/trademarks)：查阅 `NOTICE` 完整口径与官方 Logo 品牌规范
- [**公开契约兼容与数据迁移政策**](/zh/developer/compatibility-and-migration)：查阅 `v2.0.0` 语义化版本、14 份契约冻结基线与升级回滚边界
- [**设备模型及插件入门**](/zh/developer/models-and-plugins)：零 SDK 编写并向 `pIES-Market` 贡献设备原型与算法插件
- [**安装及使用 FAQ**](/zh/faq/)：排查常见安装、建模、财税与求解问题
