---
title: 扩展架构与契约边界
description: pIES 生态扩展与系统边界指南：核心系统不变量、四层平台与契约边界、模块职责概览、前端设计系统及 Docker 优先测试验证工作流。
---

# 扩展架构与契约边界

<span class="pies-badge">目标发布口径 v2.0.0</span> &nbsp; <span class="pies-badge">实测基线 pIES v1.11.0（PR #156）</span>

::: info 本区定位：生态扩展 vs 核心源码贡献
- **官网开发者专区面向生态与扩展开发者**：帮助你理解 pIES 的执行隔离、公共契约与系统边界，快速开发自定义设备原型（`.device.yaml`）、零 SDK 算法插件（`.algorithm.zip`）或接入外部系统与 AI 客户端（MCP）。
- **核心源码贡献者请查阅 GitHub 仓库**：如需修改 pIES 后端/前端核心代码，完整的《架构宪法》（`ARCHITECTURE_CONSTITUTION.md`）、14 篇后端内部模块详细规范（`modules/*.md`）与前端实现细则随源码维护在 [ThermalEng/pIES `manual/developer-guide/`](https://github.com/ThermalEng/pIES/tree/master/manual/developer-guide)。
- **配套专题**：查阅完整 JSON Schema 清单与文件格式规范，见 [**公共契约与文件格式**](/zh/developer/contracts)（[EN](/en/developer/contracts)）；动手开发首个扩展请直接进入 [**设备模型及插件入门**](/zh/developer/models-and-plugins)。
:::

---

## 1. 架构宪法与核心不变量

pIES 的全部设计与代码审查以仓库内 **`manual/developer-guide/zh-CN/ARCHITECTURE_CONSTITUTION.md`**（现行 `1.28.1`）为最高准则。其根本出发点非常明确：**业务语义由后端与声明式文档统一拥有，计算能力与数据契约通过稳定边界彻底解耦**。

### 七条不可突破的系统不变量

1. **面向工程科研软件的适度防御原则**：
   - pIES 定位为面向专业人员的单机、小团体及可信组织内部低频操作的工程科研工作台，不以公网高频交易系统或分布式高可用集群为设计目标。
   - 状态完整性只约束单一模块内的正常业务事务发布，不伪造跨数据库与文件系统的分布式 ACID 事务，也不针对假想并发竞争或外部磁盘篡改堆砌冗余锁、双写修复状态机或静默兜底。超出支持范围的故障直接可见报错并允许用户重操作。
2. **严格单向依赖与静态 AST 门禁**：
   - 后端依赖方向严格固定为 `api / worker → application → 领域模块 → core`，前端为 `app / pages → features → shared`。
   - 跨模块严禁导入私有下划线符号、对方的 `repository` / `persistence` / ORM 模型或拼装对象存储路径；上述规则由无业务依赖的纯 AST 测试 **`backend/tests/test_architecture_gates.py`** 在 CI 中强制门禁。
3. **校验只设在真实外部边界**：
   - 仅在外部输入（HTTP/MCP 请求、YAML/CSV 上传、插件包入库、装配入口）及第三方插件 `/work/out` 输出边界执行结构、数据类型、量纲与领域契约校验；内部模块之间的交接直接信任已通过边界的类型化数据。
   - 外部完整性校验（SHA-256）**仅**在从远端 `pIES-Market` 下载入库前比对 `index.json` 声明值一次；入库获得不可变 `ObjectId` 后，数据库、计算快照与内部交接一律不再存储、重算或比对摘要。
4. **零私有 SDK 与零控制面热加载**：
   - Web、API 与调度控制面进程永不 `import` 或热加载任何用户插件代码。内置计算环节与第三方插件均遵循同一套纯进程文件契约（`/work/in → /work/out`），由 `backend` 经容器代理 `job_runner` 在 **`--network=none`** 临时容器中拉起并执行，容器镜像内零 `iesplan` 私有代码依赖。
5. **不可变计算快照与封存证据**：
   - 提交求解任务时一次性冻结 `CalcSnapshot@1.0.0`（含规范装配、设备贡献、已物化数据集、有效财务快照、12 字段计算配置与评价确认）；任务执行与重试只读取快照，不受后续草稿编辑影响。
   - 计算结束后提交只追加（append-only）的**封存证据（Sealed Evidence）**，它是结果分析、Excel 导出与 AI 汇报的唯一事实源，严禁在事后用当前草稿重算或改写历史证据。
6. **单当前生效版本策略（Plan B）与 Copy-on-Drop 隔离**：
   - 实例本地目录按 `(kind, stable_id)` 仅维护 **1 个当前生效版本**，不支持同 ID 多版本并存与复杂跨版本兼容矩阵。
   - **设备原型**拖入画布即通过 **Copy-on-Drop** 完整克隆为项目内自包含节点，目录升级或卸载不锁定也不影响已有项目；**数据生成器**产出不可变 `DatasetVersion` CSV，历史数据集不受插件升级影响；**求解与评价插件**在计算配置中按精确 `<ID>@<版本>` 引用并冻结进快照。
7. **两处唯一且分离的单位换算边界**：
   - **正向换算边界**：平台冻结扁平标准化与求解包生成器（`GeneratorProvider`）共同负责将业务单位换算为求解器内部 SI 单位。
   - **反向换算边界**：**`backend` 受限子进程还原层（`ResultAdapter`）** 是求解器原变量解还原回业务单位的**唯一边界**。方程解析器、`SolverRuntime` 与普通业务服务内严禁任何隐式单位猜测或换算。

<figure class="pies-figure">
  <img src="/images/diagrams/b10-contracts-architecture-zh.svg" alt="pIES 平台四层架构与单一权威契约边界图：自上而下展示接入适配层（Web SPA REST 与外部 AI MCP）、控制面与单一权威契约层（backend/iesplan 与 contracts/）、容器隔离执行边界（job_runner 5 项固定接口、--network=none 临时容器与 ResultAdapter 受限子进程还原）以及不可变持久化层（PostgreSQL 与受管对象存储）" />
  <figcaption>图 1：pIES 四层平台架构与单一权威契约边界——接入适配、控制面、断网容器执行与不可变持久化。</figcaption>
</figure>

---

## 2. 后端模块职责地图与三条业务主链

后端源码位于 `backend/iesplan/`，按稳定的领域与基础设施边界划分职责。`manual/developer-guide/zh-CN/modules/` 详细规范了 **14 个核心后端模块文档**（此外在 `architecture.md` 与 `module-development.md` 中单列了负责封存证据查询与单解采纳的 `results` 领域模块，下文一并标明）：

### 后端 14 个核心模块职责速览

| 模块（文档章节） | 代码边界 | 核心职责（拥有什么） | 严格禁止跨越的边界（不负责什么） |
| :--- | :--- | :--- | :--- |
| **`bootstrap`** | `backend/iesplan/bootstrap/` | 读取并校验 TOML 部署配置（`pies.toml`），构建数据库/Redis/存储连接，静态发现与交叉核对 Provider，聚合发布 `readyz` | 实现领域规则、读取模块内部注册表或合并全局单例表、启动期篡改业务数据 |
| **`core`** | `backend/iesplan/core/` | 无业务状态的公共语言：`AppError`、`Diagnostic` 稳定码与 `error_envelope()`、纯单位换算、连续 `step` 轴、安全 YAML 解析、密码哈希原语 | 导入任何业务模块、读写环境变量、访问数据库或对象存储、静态设备/求解器注册表 |
| **`devices`** | `backend/iesplan/devices/` | 自包含设备原型（`.device.yaml` / `.device.zip`）五步校验、6 大工程分类与 `generic`/`specialized` 分层提取、`DeviceDescriptor` 发布 | 项目画布实例坐标与局部修改、母线连接拓扑、地区税率制度、求解精度选项 |
| **`modeling`** | `backend/iesplan/modeling/` | 受限技术方程词法/语法解析、公共 AST（`ies.equation.ast@1.0.0`）、量纲约简、一阶 `[t]`/`[t-1]` 状态校验与求解器无关数学贡献 | 读取设备目录或价格文件、加入价格目标、启动求解器、按设备 ID 写特判分支 |
| **`assembly`** | `backend/iesplan/assembly/` | 四阶段同步装配校验闸门（结构 → 模型/数据 → 图/系统 → 经济二分/财税/规划）、端口传递闭包母线分区，签发 `ValidatedAssemblyArtifact` | 访问 ORM 或会话、选择 `generator`/`solver`/精度、生成求解输入或执行命令 |
| **`generators`** | `backend/iesplan/computation/generators/`（及 `ies.generator.highs_milp`） | 消费 6 项冻结输入，执行统一上下界推导、离散/分段税务编码、正向 SI 单位换算，流式确定性产出 `Solver Bundle` 与 `variable_map` | 查询数据库、访问对象存储或网络、在 `generate` 内启动求解进程、跳过能力校验 |
| **`solver-runtime`** | `backend/iesplan/computation/runtime/` | 校验 Bundle 清单与相对路径安全，经 `job_runner` 在 `--network=none` 容器内运行阶段命令，监控取消/超时/OOM 并签发 `ExecutionReceipt` | 解析装配语义、构建数学模型、单位换算、拼接 Shell 字符串、隐式重试 |
| **`engines`（`computation`）** | `backend/iesplan/computation/` | 编排数据集 DAG 阶段准备、全周期序列物化（`MaterializedSet`）、`ResultAdapter` 极简 `spawn` 子进程工程解还原及并联 `evaluators[]` 调度 | 读写 HTTP 会话或草稿、对未改写模型或第三方求解器重验算、将局部评价失败传染至主解 |
| **`finance`** | `backend/iesplan/finance/` | 地区 `FinanceProfile`、项目 `FinanceOverrides` 与 `EffectiveFinanceConfig` 合并，全周期税后现金流、`tax_categories`、直线折旧与 NPV/IRR 评价规则 | 运行期回读全局设备库默认经济、动态继承 Profile、依设备名称猜测财税科目 |
| **`storage`** | `backend/iesplan/storage/` | 不透明 `ObjectId`/`ObjectHandle`、流式分块读写、引用清单（`object_refs`）与 `ObjectOwner` 保护、孤儿对象预览与直接清理 | 理解项目版本或数据集业务含义、向业务层或 API 暴露物理磁盘路径 |
| **`application`** | `backend/iesplan/application/` | 持有 `ActorContext` 授权检查与数据库 `commit`/`rollback` 事务边界，编排跨模块业务用例（含 `clone`、`datasets`、`packages` 及 `application.worker` 短事务命令） | 实现设备方程或财务数学计算、跨数据库与对象存储伪造单一 ACID 事务 |
| **`api`** | `backend/iesplan/api/` | 纯传输适配：FastAPI REST 路由与同进程无状态 Streamable HTTP MCP（`/api/mcp`）、独立认证依赖、Pydantic DTO 校验与语义化包装映射 | 导入或查询 ORM 模型、在路由内持有事务提交、进程内回环 HTTP 调用、返回 `{data, meta}` |
| **`worker`** | `backend/iesplan/worker/` | 内嵌于 `backend` 控制面的单进程异步调度层：领取任务并维护唯一 `TaskAttempt`，向 `job_runner` 下发 5 项固定容器操作，提交阶段检查点 | 直接挂载宿主机 Docker Socket、热加载或 `import` 用户源码、绕过 `application.worker` 改库 |
| **`persistence`** | 各领域 `persistence.py`/`tables.py` 与 `backend/iesplan/migrations/` | 领域专属 ORM 表结构、外键与唯一约束、只增不改（append-only）Repository 接口及版本化 Alembic 迁移 | 跨模块共享 ORM 模型懒加载图、在 Repository 内执行全局事务提交 |

::: tip 关于不可变结果域 `results`
除上述 14 个模块手册章节目外，`backend/iesplan/results/` 独立承担不可变证据包（`EvidencePackage`）、可重建查询投影（`evidence_projection`）、单解采纳标记以及并联财务评价/自描述评价报告的只读展示投影。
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

### 视觉单一事实源与契约驱动 UI

1. **视觉与令牌同源（`frontend/DESIGN.md` + `frontend/src/styles.css`）**：
   - 全站（含本静态文档站）统一采用 **「蓝色系工程工作台（Blue Engineering Workbench）」** 风格，所有色值、字号、圆角与间距定义于 `frontend/src/styles.css` 的 `--ies-*` CSS 变量。
   - **双主题表面**：浅色模式为冷灰底板 `#f5f7fa` + 纯白表面 `#ffffff` + 主品牌蓝 `#165dcc`；深色模式采用 3 阶中性深炭灰 `#0f141c` → `#161d27` → `#1e2734` 配稳重亮蓝 `#1a66d1`。
   - **载能色与科研图表解耦**：电（`#165dcc`）、热（`#d9481e`）、冷（`#0891b2`）、气（`#b4820b`）由 `--ies-carrier-*` 维护；科研图表使用等明度 `--ies-viz-*` 色板，数值列统一启用 `font-variant-numeric: tabular-nums` 并右对齐；每个独立页面严格保持单一 `<h1>`。
2. **动态消费后端语义与单源诊断**：
   - 表单旁字段说明与工程影响提示气泡统一消费公开端点 **`GET /api/deployment/semantics`**（单一权威源 `contracts/schemas/platform-semantics-1.0.0.json`），新建默认值读取 **`GET /api/deployment/defaults`**（源自 `backend/deploy/pies.toml`）。
   - 所有错误提示与校验诊断条统一消费 **`contracts/diagnostics/messages-1.0.0.json`**，依据服务端返回的 `code`、`message_key`、`params` 与 `fix_hint_key` 渲染双语提示，不将网络失败或授权异常伪装成“暂无数据”。
   - 表单视图与完整 YAML 编辑器双向同步操作同一后端契约，切换视图时保留合法字段、插件原始参数类型与精确十进制财务字符串原文。
3. **离线构建期帮助中心**：
   - `frontend/scripts/generate-help.mjs` 在前端构建期读取仓库 `manual/SUMMARY.md`、`manual/SUMMARY.<locale>.md` 及 `manual/{user-guide,developer-guide,changelog}/` 生成只读 `manifest.json`，并由 React 安全渲染（禁止 `dangerouslySetInnerHTML`），保证数据库或后端不可用时帮助中心仍可独立浏览。

---

## 4. Docker 优先开发与验证工作流

根据《架构宪法》第 14 条，**所有构建、测试、代码检查、数据库迁移验证及浏览器端到端验收必须在 Docker 容器中运行**，禁止在宿主机全局安装项目运行依赖。

### 为什么必须坚持 Docker 优先与环境隔离

- **环境一致性与零污染**：求解器（`HiGHS`）、`PostgreSQL 16`、`Node` 与 Playwright Chromium 均锁定在镜像内，避免宿主机 Python/C++ 依赖漂移。
- **开发库与测试库彻底隔离**：所有自动化测试脚本自动分配随机 Compose 项目名（`pies-test-*`）、临时数据目录与隔离 PostgreSQL 容器（每条测试独立 Schema），绝不触碰本地开发实例数据。
- **本地与 CI 共用入口**：本地开发与 GitHub Actions 统一调用 `.github/ci/` 下的同一套测试选择器与入口脚本（可用 `bash .github/ci/plan.sh` 按当前改动预览受影响测试分片）。

### 分层验证命令清单（仓库根目录执行）

| 验证层次 | 运行入口命令（Docker 隔离执行） | 典型覆盖目标 |
| :--- | :--- | :--- |
| **架构与协议基线门禁** | `bash .github/ci/test-backend.sh tests/test_architecture_gates.py tests/test_protocol_baseline.py` | 静态 AST 跨模块依赖检查、8 字段错误信封与响应包装键基线 |
| **后端单测、契约与 PG 事务** | `bash .github/ci/test-backend.sh tests/test_calculation_config_schema.py tests/test_tasks_api.py tests/test_task_retry_pg.py` | Schema 往返校验、权限状态码、PostgreSQL 事务与断点重试（自动拉起隔离 PG 容器） |
| **前端纯逻辑与 Mapper 测试** | `bash .github/ci/test-frontend-logic.sh` | 前端 `mappers` 单位/百分比换算、表单序列化与状态机逻辑 |
| **`job_runner` 容器隔离测试** | `bash .github/ci/test-job-runner.sh` | 5 项固定容器代理操作、断网执行、超时中止与 `cleanup_stage` 回收 |
| **官方计算套件与 Ruff 检查** | `bash .github/ci/test-plugins.sh tests/official_suite` | `ruff check` 与官方原型/生成器/HiGHS 求解/财务评价完整数值对账链 |
| **全栈冷启动与浏览器 E2E** | `bash .github/ci/test-stack.sh` 或指定用例 `bash .github/ci/test-stack.sh offline-demo-closure.spec.ts` | 空库冷启动播种、`readyz` 就绪及 Playwright 真实浏览器拖拽/连线/求解/导出验收 |
| **扩展制品与 Market 自检** | `python -m pies_market.check_pr --market-root . --docker-selftest --json` | 发布者归属、设备/插件静态 Schema 校验及 `--network=none` 容器离线 `tests/` 自检 |

::: warning 浏览器验收铁律
凡涉及画布拖放、端口连线、属性编辑、数据绑定或结果导出等用户可见 GUI 行为，合并前**必须**通过 Docker 内的 Playwright 真实浏览器验收（从页面入口用可访问语义定位器操作，禁止用状态注入跳过被测步骤），纯 HTTP 契约测试不能替代浏览器验收。
:::

---

## 5. 下一步推荐

- 查阅全部 14 份 JSON 契约清单、HTTP 错误信封、单位文法与公开文件格式规范：前往 [**公共契约与文件格式**](/zh/developer/contracts)（[EN](/en/developer/contracts)）
- 动手编写、校验并上传 `.device.yaml` 设备原型与 `.algorithm.zip` 零 SDK 插件：前往 [**设备模型及插件入门**](/zh/developer/models-and-plugins)
- 配置外部 AI 客户端通过 `/api/mcp` 协同建模与读取契约：前往 [**MCP 快速入门**](/zh/ai-mcp/mcp-quick-start)
- 核对本地 Docker 部署与备份步骤：参考 [**安装部署指南**](/zh/getting-started/installation) 与 [**中英文术语表**](/zh/reference/glossary)
