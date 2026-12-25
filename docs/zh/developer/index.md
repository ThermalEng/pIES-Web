---
title: 扩展架构与契约边界
description: pIES 生态扩展与系统边界指南：核心系统不变量、四层平台与契约边界、模块职责概览、契约驱动界面及扩展验证自检工作流。
---

# 扩展架构与契约边界

::: info 本区定位：生态扩展 vs 核心源码贡献
- **官网开发者专区面向生态与扩展开发者**：帮助你理解 pIES 的执行隔离、公共契约与系统边界，快速开发自定义设备原型（`.device.yaml`）、零 SDK 算法插件（`.algorithm.zip`）或接入外部系统与 AI 客户端（MCP）。
- **核心源码贡献**：如需参与 pIES 后端或前端核心代码开发，请参阅 [ThermalEng/pIES](https://github.com/ThermalEng/pIES) 仓库中的开发者文档与模块说明。
- **配套专题**：查阅完整 JSON Schema 清单与文件格式规范，见 [**公共契约与文件格式**](/zh/developer/contracts)（[EN](/en/developer/contracts)）；查阅 `v2.0.0` 冻结基线与数据升级迁移规则，见 [**公开契约兼容与数据迁移政策**](/zh/developer/compatibility-and-migration)；动手开发首个扩展请直接进入 [**设备模型及插件入门**](/zh/developer/models-and-plugins)。
:::

---

## 1. 核心架构原则与系统不变量

pIES 的系统设计遵循一条清晰的核心原则：**业务语义由后端与声明式文档统一拥有，计算能力与数据契约通过稳定边界彻底解耦**。

### 七条不可突破的系统不变量

1. **面向工程科研软件的适度防御原则**：
   - pIES 定位为面向专业人员的单机、小团体及可信组织内部低频操作的工程科研工作台，不以公网高频交易系统或分布式高可用集群为设计目标。
   - 状态完整性约束于单一模块内的正常业务事务发布，不伪造跨数据库与文件系统的分布式 ACID 事务，也不针对假想故障静默兜底。超出支持范围的故障直接可见报错并允许用户重操作。
2. **严格单向依赖边界（含建模与评价单向解耦）**：
   - 后端依赖方向严格固定为 `api / worker → application → 领域模块 → core`，前端为 `app / pages → features → shared`。
   - 跨模块严禁导入私有下划线符号、其他模块的 `repository` / `persistence` / ORM 模型或拼装原始对象存储路径，确保公共契约与内部实现长期解耦。
   - **纯 Schema 驱动配置渲染与严格单向依赖（`ADR-0022`）**：`ies.device-model` 与 `ies.assembly` 保持纯技术+财务，不承载下游评价器因子（仅在装配设备实例中随原型拷贝固化可选 `category` 枚举供项目内筛选）；碳排、可靠性等评价参数与因子绑定全部留在 `CalculationConfig` 的 `evaluators[].parameters`（及复用同一机制的 `options.algorithm`），通过插件 `parameters_schema` 自动渲染画布实体/端口选择与常数/动态数据集列因子控件，前端零插件 ID 或指标 ID 硬编码。
3. **校验只设在真实外部边界**：
   - 仅在外部输入（HTTP/MCP 请求、YAML/CSV 上传、插件包入库、装配入口）及第三方插件 `/work/out` 输出边界执行结构、数据类型、量纲与领域契约校验；内部模块之间的交接直接信任已通过边界的类型化数据。
   - 外部完整性校验（SHA-256）**仅**在从远端 `pIES-Market` 下载入库前比对 `index.json` 声明值一次；入库获得不可变 `ObjectId` 后，数据库、计算快照与内部交接一律不再存储、重算或比对摘要。
4. **零私有 SDK 与零控制面热加载**：
   - Web、API 与调度控制面进程永不 `import` 或热加载任何用户插件代码。内置计算环节与第三方插件均遵循同一套纯进程文件契约（`/work/in → /work/out`），由 `backend` 经容器代理 `job_runner` 在 **`--network=none`** 临时容器中拉起并执行，容器镜像内零 `iesplan` 私有代码依赖。
5. **不可变计算快照与封存证据**：
   - 提交求解任务时一次性冻结 `CalcSnapshot@1.0.0`（含规范装配、设备贡献、已物化数据集、有效财务快照、12 字段计算配置与评价确认）；任务执行与重试只读取快照，不受后续草稿编辑影响。
   - 计算结束后提交只追加（append-only）的**封存证据（Sealed Evidence）**，它是结果分析、Excel 导出与 AI 汇报的唯一事实源，严禁在事后用当前草稿重算或改写历史证据。
6. **单当前生效版本策略、Copy-on-Drop 与 Copy-on-Pick 隔离**：
   - 实例本地目录按 `(kind, stable_id)` 仅维护 **1 个当前生效版本**，不支持同 ID 多版本并存与复杂跨版本兼容矩阵。
   - **设备原型**拖入画布即通过 **Copy-on-Drop** 完整克隆为项目内自包含节点，目录升级或卸载不锁定也不影响已有项目；**数据生成器**产出不可变 `DatasetVersion` CSV，历史数据集不受插件升级影响；**求解与评价插件**在计算配置中按精确 `<ID>@<版本>` 引用并冻结进快照；选用插件内建 **`factor_presets` / `parameter_presets`** 采用严格 **Copy-on-Pick 值拷贝**（直接将具体数值与单位落盘到 `CalculationConfig`，不留运行期预设反向引用），确保历史项目可复现性不受插件升级影响。
7. **两处唯一且分离的单位换算边界**：
   - **正向换算边界**：平台冻结扁平标准化与求解包生成器（`GeneratorProvider`）共同负责将业务单位换算为求解器内部 SI 单位；阶段输入准备阶段亦将参数、绑定数据集列、Schema 约束与 `indicators[].unit` 所需换算系数统一注入 `/work/in/request.json` 的 `unit_conversions`，并在保存、预检与提交闸门校核乘积量纲兼容性。
   - **反向换算边界**：**`backend` 受限子进程还原层（`ResultAdapter`）** 是求解器原变量解还原回业务单位的**唯一边界**。方程解析器、`SolverRuntime` 与普通业务服务内严禁任何隐式单位猜测或换算。

<figure class="pies-figure">
  <img src="/images/diagrams/b10-contracts-architecture-zh.svg" alt="pIES 平台四层架构与单一权威契约边界图：自上而下展示接入适配层（Web SPA REST 与外部 AI MCP）、控制面与单一权威契约层（backend/iesplan 与 contracts/）、容器隔离执行边界（job_runner 7 项固定接口、--network=none 临时容器与 ResultAdapter 受限子进程还原）以及不可变持久化层（PostgreSQL 与受管对象存储）" />
  <figcaption>图 1：pIES 四层平台架构与单一权威契约边界——接入适配、控制面、断网容器执行与不可变持久化。</figcaption>
</figure>

---

## 2. 后端模块职责地图与三条业务主链

后端源码位于 `backend/iesplan/`，按稳定的领域与基础设施边界划分职责。下表概览主要后端模块及负责不可变封存证据的 `results` 领域边界：

### 后端核心模块职责速览

| 模块 | 代码边界 | 核心职责（拥有什么） | 严格禁止跨越的边界（不负责什么） |
| :--- | :--- | :--- | :--- |
| **`bootstrap`** | `backend/iesplan/bootstrap/` | 读取并校验 TOML 部署配置（`pies.toml`），构建数据库/Redis/存储连接，静态发现与交叉核对 Provider，聚合发布 `readyz` | 实现领域规则、读取模块内部注册表或合并全局单例表、启动期篡改业务数据 |
| **`core`** | `backend/iesplan/core/` | 无业务状态的公共语言：`AppError`、`Diagnostic` 稳定码与 `error_envelope()`、纯单位换算、连续 `step` 轴、安全 YAML 解析、密码哈希原语 | 导入任何业务模块、读写环境变量、访问数据库或对象存储、静态设备/求解器注册表 |
| **`devices`** | `backend/iesplan/devices/` | 自包含设备原型（`.device.yaml` / `.device.zip`）五步校验、6 大工程分类与 `generic`/`specialized` 分层提取、`DeviceDescriptor` 发布 | 项目画布实例坐标与局部修改、母线连接拓扑、地区税率制度、求解精度选项 |
| **`modeling`** | `backend/iesplan/modeling/` | 受限技术方程词法/语法解析、公共 AST（`ies.equation.ast@1.0.0`）、量纲约简、一阶 `[t]`/`[t-1]` 状态校验与求解器无关数学贡献 | 读取设备目录或价格文件、加入价格目标、启动求解器、按设备 ID 写特判分支 |
| **`assembly`** | `backend/iesplan/assembly/` | 四阶段同步装配校验闸门（结构 → 模型/数据 → 图/系统 → 经济二分/财税/规划）、端口传递闭包母线分区，签发 `ValidatedAssemblyArtifact` | 访问 ORM 或会话、选择 `generator`/`solver`/精度、生成求解输入或执行命令 |
| **`generators`** | `backend/iesplan/computation/generators/`（及 `ies.generator.highs_milp`） | 消费 6 项冻结输入，执行统一上下界推导、离散/分段税务编码、正向 SI 单位换算，流式确定性产出 `Solver Bundle` 与 `variable_map` | 查询数据库、访问对象存储或网络、在 `generate` 内启动求解进程、跳过能力校验 |
| **`solver-runtime`** | `backend/iesplan/computation/runtime/` | 校验 Bundle 清单与相对路径安全，经 `job_runner` 在 `--network=none` 容器内运行阶段命令，监控取消/超时/OOM 并签发 `ExecutionReceipt` | 解析装配语义、构建数学模型、单位换算、拼接 Shell 字符串、隐式重试 |
| **`engines`（`computation`）** | `backend/iesplan/computation/` | 编排数据集 DAG 阶段准备、全周期序列与参数序列（`/work/in/series/parameters/*.csv`）物化、注入 `time_axis`/`unit_conversions`、`ResultAdapter` 极简 `spawn` 子进程工程解还原及并联 `evaluators[]` 调度 | 读写 HTTP 会话或草稿、对未改写模型或第三方求解器重验算、将局部评价失败传染至主解 |
| **`finance`** | `backend/iesplan/finance/` | 地区 `FinanceProfile`、项目 `FinanceOverrides` 与 `EffectiveFinanceConfig` 合并，全周期税后现金流、`tax_categories`、直线与比例表折旧及 NPV/IRR 评价规则 | 运行期回读全局设备库默认经济、动态继承 Profile、依设备名称猜测财税科目 |
| **`storage`** | `backend/iesplan/storage/` | 不透明 `ObjectId`/`ObjectHandle`、流式分块读写、引用清单（`object_refs`，经 `attach`/`detach` 维护）、孤儿对象预览与直接清理 | 理解项目版本或数据集业务含义、向业务层或 API 暴露物理磁盘路径 |
| **`application`** | `backend/iesplan/application/` | 持有 `ActorContext` 授权检查与数据库 `commit`/`rollback` 事务边界，编排跨模块业务用例（含 `clone`、`datasets`、`packages` 及 `application.worker` 短事务命令） | 实现设备方程或财务数学计算、跨数据库与对象存储伪造单一 ACID 事务 |
| **`api`** | `backend/iesplan/api/` | 纯传输适配：FastAPI REST 路由与同进程无状态 Streamable HTTP MCP（`/api/mcp`）、独立认证依赖、Pydantic DTO 校验与语义化包装映射 | 导入或查询 ORM 模型、在路由内持有事务提交、进程内回环 HTTP 调用、返回 `{data, meta}` |
| **`worker`** | `backend/iesplan/worker/` | 内嵌于 `backend` 控制面的单进程异步调度层：领取任务并维护唯一 `TaskAttempt`，向 `job_runner` 下发 7 项固定容器操作，提交阶段检查点 | 直接挂载宿主机 Docker Socket、热加载或 `import` 用户源码、绕过 `application.worker` 改库 |
| **`persistence`** | 各领域 `persistence.py`/`tables.py` 与 `backend/iesplan/migrations/` | 领域专属 ORM 表结构、外键与唯一约束、只增不改（append-only）Repository 接口及版本化 Alembic 迁移 | 跨模块共享 ORM 模型懒加载图、在 Repository 内执行全局事务提交 |

::: tip 关于不可变结果域 `results`
除上表所列模块外，`backend/iesplan/results/` 独立承担不可变证据包（`EvidencePackage`）、可重建查询投影（`evidence_projection`）、单解采纳标记以及并联财务评价/双语自描述评价报告（`ies.evaluation-report@1.0.0`）的只读展示投影与本地化 Excel 导出。
:::

### 三条核心业务主链

- **编辑链（草稿演进）**：`Web 表单 / 画布或 MCP 草稿命令 → 纯 Mapper / DTO 校验 → application 用例 → 领域校验 → 新草稿 revision`（单主最后写入生效，无并发乐观锁）。
- **计算链（快照冻结与单向执行）**：`提交命令 → 4 阶段装配校验 → 冻结 CalcSnapshot@1.0.0 → 创建 Task / TaskAttempt → 序列物化 → (generator → solver → ResultAdapter 子进程还原 | algorithm) → [evaluators[] 并联评价] → 提交只读 Evidence`。任务一旦提交，全程只读消费冻结快照，与项目后续草稿编辑彻底隔离。
- **追溯链（历史解释与审计）**：`结果页 / Excel 导出 / AI 报告 → Evidence → TaskAttempt → Task → CalcSnapshot → 项目版本 / 数据集版本 / 三类配置 / 插件版本与 ObjectRef`。

---

## 3. 前端架构与同源视觉设计系统

前端工程位于 `frontend/`，基于 **Vite 5 + React 18 + TypeScript**，使用 `@xyflow/react` 构建多能系统建模画布，使用 `yaml` 包处理安全 YAML 编辑与 JSON 粘贴兼容，**零第三方图表库**（全部工程与财务曲线均采用原生 SVG 渲染）。

### 目录分层与前后端边界

前端遵循严格单向垂直切片：`app / pages → features → shared`：

- **`app`**：路由装配、全局 Provider、会话空闲续期与顶层错误边界（不含业务表单逻辑）。
- **`pages`**：组织路由级页面与多 Feature 组合（不直接拼装底层 HTTP 请求）。
- **`features`**：按业务能力垂直自治，严格隔离 `ResponseContract`（服务端 JSON）、`RequestContract`（提交 DTO）、`FrontendModel`（视图领域模型）与 `FormState`（未提交输入文本），并通过纯函数 **`mappers`** 完成展示换算（例如 `8` ↔ `0.08` 百分比转换与展示单位换算），附带纯逻辑单元测试。Feature 之间严禁互相导入内部表单或缓存。
- **`shared`**：业务无关的 HTTP 客户端、错误信封解析器、i18n 与通用基础组件。

### 报表展示约定与契约驱动 UI

1. **双语自描述评价报告与载能色视觉约定**：
   - pIES 工作台支持浅色与深色双主题；第三方评价插件输出的 `ies.evaluation-report@1.0.0` 支持纯字符串或 `{"zh-CN", "en-US"}` 双语本地化对象（覆盖标题、摘要、`metrics[].label`、`charts[]` 与 `tables[]` 含文本单元格），前端结果页签与后端 Excel 导出均按当前界面或导出语言自动渲染（单语缺失时回退另一可用语言），由前端原生 SVG 通用渲染器按平台统一色板自动呈现。
   - 四类能源载体保持固定色标（电 `#165dcc` / 热 `#d9481e` / 冷 `#0891b2` / 气 `#b4820b`），工程与财务数值列统一采用等宽数字（`tabular-nums`）右对齐展示，确保扩展报告与内置结果页视觉一致。
2. **纯 Schema 驱动配置渲染与单源诊断**：
   - <strong>「计算配置」</strong>页依据所选评价器或一体化算法的 `parameters_schema`、`indicators`、`factor_presets` 与 `parameter_presets` 自动渲染运行前只读指标目录、Copy-on-Pick 预设选用、画布实体/端口选择器（`project_reference`）与常数/动态数据集列因子控件（`factor_reference` / `data_reference`），**前端零插件 ID 或指标 ID 硬编码**。
   - 表单旁字段说明与工程影响提示气泡统一消费公开端点 **`GET /api/deployment/semantics`**（单一权威源 `contracts/schemas/platform-semantics-1.0.0.json`），新建默认值读取 **`GET /api/deployment/defaults`**。
   - 所有错误提示与校验诊断条统一消费 **`contracts/diagnostics/messages-1.0.0.json`**，依据服务端返回的 `code`、`message_key`、`params` 与 `fix_hint_key` 渲染双语提示，不将网络失败或授权异常伪装成“暂无数据”。
   - 表单视图与完整 YAML 编辑器双向同步操作同一后端契约，切换视图时保留合法字段、插件原始参数类型与精确十进制财务字符串原文。
3. **离线构建期帮助中心**：
   - 前端在构建期将内置双语帮助文档编译为只读静态资源，并由 React 安全渲染（禁用 `dangerouslySetInnerHTML`），保证数据库或后端暂不可用时帮助中心仍可独立浏览。

---

## 4. 扩展与插件校验及自检工作流

pIES 对设备原型与零 SDK 插件实施**本地离线测试 + 静态预检 + 断网容器自检**的多层验证机制，帮助扩展开发者在发布至 `pIES-Market` 或上传实例前提前发现结构、量纲与运行问题：

| 验证阶段 | 推荐命令 / 入口 | 校验范围与效果 |
| :--- | :--- | :--- |
| **本地离线 CLI 自检** | `PIES_WORK_IN=tests/minimal/in PIES_WORK_OUT=/tmp/out <entrypoint>` | 直接按契约目录运行插件入口命令，逐字段比对 `tests/` 中的预期输出（无需启动 pIES 或 Docker） |
| **工作台 / MCP 静态预检** | 界面 **「静态校验」** 或 MCP `validate_device_model` / `validate_plugin_package` | 零副作用校验 YAML 1.2 安全子集、闭合 Schema、单位文法、方程量纲、SVG 安全性与 ZIP 路径规范 |
| **隔离容器与 Market 自检** | `python -m pies_market.check_pr --market-root . --docker-selftest --json` | 校验发布者命名空间归属、设备/插件静态 Schema，并在 `--network=none` 容器中执行插件 `tests/` 自检夹具 |
| **实例受控构建与入库自检** | 通过 Web 上传或 MCP `import_plugin_package` 提交 | 管理员审批通过后（若开启审批门禁），平台基于 `pies-plugin-base` 执行受控构建并在 `--network=none` 容器内自动运行 `tests/`，通过后转为 `ready` |

::: tip 插件自检夹具（`tests/`）编写建议
每个 `.algorithm.zip` 插件包应在 `plugin.yaml` 中声明至少一组离线可复现的 `tests/` 测试夹具（包含 `in/` 输入契约文件与 `expected/` 期望输出）。保持夹具精简并覆盖边界条件（如零值、缺省参数或越限场景），即可在本地与容器自检阶段快速完成回归验证。
:::

---

## 5. 下一步推荐

- 查阅全部 14 份 JSON 契约清单、HTTP 错误信封、单位文法与公开文件格式规范：前往 [**公共契约与文件格式**](/zh/developer/contracts)（[EN](/en/developer/contracts)）
- 了解 `v2.0.0` 语义化版本、`"1.0.0"` 契约冻结基线、数据迁移与第三方插件兼容政策：前往 [**公开契约兼容与数据迁移政策**](/zh/developer/compatibility-and-migration)
- 动手编写、校验并上传 `.device.yaml` 设备原型与 `.algorithm.zip` 零 SDK 插件：前往 [**设备模型及插件入门**](/zh/developer/models-and-plugins)
- 配置外部 AI 客户端通过 `/api/mcp` 协同建模与读取契约：前往 [**MCP 快速入门**](/zh/ai-mcp/mcp-quick-start)
- 核对本地 Docker 部署与备份步骤：参考 [**安装部署指南**](/zh/getting-started/installation) 与 [**中英文术语表**](/zh/reference/glossary)
