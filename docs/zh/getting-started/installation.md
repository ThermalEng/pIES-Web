---
title: 安装部署指南（B04）
description: pIES 单机与团队内网部署指南：覆盖部署前提、容器架构、一条命令安装、手动 Docker Compose 编排、pies.toml 默认参数、首次登录改密、官方插件升级、三件套备份恢复与启动排障。
---

# 安装部署指南

<span class="pies-badge">目标发布口径 v2.0.0</span> &nbsp; <span class="pies-badge">实测基线 pIES v1.11.0（PR #156）</span>

::: info 部署目标与适用范围
本指南面向**一线能源工程师**（个人笔记本一条命令安装）与 **IT / 运维人员**（团队内网服务器手动 Docker Compose 编排）。所有容器服务与计算引擎均封装在 Docker 中，**宿主机无需安装 Python、Node.js、PostgreSQL 或数学求解器**。文中所涉命令与界面均基于 **`pIES v1.11.0`（含 PR #156）** 源码与实机核验，对外统一对应目标版本口径 **`v2.0.0`**。
:::

<!-- TODO(v2.0.0): V2-01 正式打 Tag 后将安装脚本与克隆示例切换为 v2.0.0 正式发布入口；V2-04 补齐全新清洁环境端到端实测签收记录 -->

---

## 1. 部署前提与硬件建议

开始安装前，请先确认宿主机满足以下软件与资源条件：

1. **必备容器引擎**：已安装并启动 **Docker** 与 **Docker Compose v2**（即 `docker compose` 命令）。
   - **Windows**：安装并启动 **Docker Desktop**（保持 **Linux 容器模式**），参考 [Docker Desktop Windows 官方安装教程](https://docs.docker.com/desktop/setup/install/windows-install/)；
   - **macOS**：安装并启动 **Docker Desktop**，参考 [Docker Desktop macOS 官方安装教程](https://docs.docker.com/desktop/setup/install/mac-install/)；
   - **Linux**：安装 Docker Engine 与 `docker-compose-plugin`，并将当前用户加入 `docker` 组（或使用 `sudo`），参考 [Docker Engine Linux 官方安装教程](https://docs.docker.com/engine/install/)；
   - **中文图文参考**：如需中文分步图文指引，可查阅开源指南 [《Docker — 从入门到实践》安装教程](https://yeasy.gitbook.io/docker_practice/install)。
2. **首次联网要求与耗时**：**首次冷启动必须联网**以拉取基础镜像并编译官方计算插件，典型耗时 **2–5 分钟**（安装脚本最多等待 `360 秒` 检测就绪）；此后日常启停（`docker compose up -d`）仅需**数秒**。
3. **宿主机零侵入**：所有前后端运行时、HiGHS 求解器与插件沙箱均在容器内运行，不污染宿主机环境。

| 使用场景 | CPU 建议 | 内存（RAM）建议 | 可用磁盘建议 |
| :--- | :---: | :---: | :---: |
| **1 年期轻量化演示与单机入门**<br />（如 `campus-pv-gas.zip`、`campus-heat-pump.zip`） | 4 核及以上 | **8 GB 及以上** | 20 GB 及以上 |
| **10–25 年长周期 MILP 规划与团队共享**<br />（如 87,648 步光储热优化与自定义插件构建） | 8 核及以上 | **16 GB 及以上** | 40 GB 及以上 SSD |

> **Windows 内存提示**：若在 Windows Docker Desktop（WSL 2 后端）运行 10–25 年长周期优化，请确认 WSL 2 分配的内存上限不低于任务所需容量（可在 `%UserProfile%\.wslconfig` 中调整）。

---

## 2. 部署架构一览

pIES 单机与内网部署采用**控制面与算力沙箱分离**的容器栈：统一控制面 `backend` **绝不挂载宿主机 Docker Socket**，所有建模求解与自定义插件均由受限代理 `job_runner` 按固定 5 项业务契约拉起 **`--network=none` 断网临时计算容器**运行。

<figure class="pies-figure">
  <img src="/images/diagrams/b04-deploy-architecture-zh.svg" alt="pIES 单机 Docker Compose 部署架构与断网容器隔离边界示意图：展示外部浏览器与 AI 客户端、Compose 核心服务栈、job_runner 断网计算沙箱以及备份三件套范围" />
  <figcaption>图 1：pIES 单机 Docker Compose 服务栈、断网计算沙箱隔离边界与持久化备份范围。</figcaption>
</figure>

| 容器服务名 | 镜像 / 构建源 | 角色与工程职责 | 端口与运行策略 |
| :--- | :--- | :--- | :--- |
| `web` | `./frontend/Dockerfile` | Nginx 静态前端、离线帮助中心（`/help/`）与 `/api/*`、`/api/mcp` 反向代理 | 对外映射 **`${PIES_PORT:-8080}:80`**；`unless-stopped` |
| `backend` | `./backend/Dockerfile` | 统一控制面（HTTP API、MCP 接口、鉴权、装配校验、调度器及内置官方套件）；**无 Docker 权限** | 内部 `8000`；健康检查 `/api/readyz`；`unless-stopped` |
| `job_runner` | `./job_runner` | 容器编排代理（固定 `build_plugin` / `start_stage` / `inspect_stage` / `stop_stage` / `cleanup_stage` 契约），唯一挂载 `docker.sock` | 内部 `8090`；拉起 `--network=none` 沙箱；`unless-stopped` |
| `postgres` | `postgres:16-alpine` | 权威关系数据库（项目、版本、快照、任务队列、审计日志与凭证哈希）；数据卷 `./data/postgres` | 内部 `5432`；**必须纳入备份**；`unless-stopped` |
| `redis` | `redis:7-alpine` | 可重建状态缓存；数据卷 `./data/redis` | 内部 `6379`；可重建，非权威源；`unless-stopped` |
| `plugin_base` | `./docker/Dockerfile.plugin-base` | **一次性初始化服务**：构建预装 `numpy`、`highspy==1.16.1`、`pyyaml` 的通用插件基础镜像 `pies-plugin-base:latest` | `restart: "no"`（One-shot，退出即完成） |

*(注：`docker-compose.yml` 另定义有可选的端到端验收服务 `e2e`，默认启动不会拉起。)*

---

## 3. 方式一：一条命令安装（推荐普通用户）

一条命令安装脚本会自动检查 Docker 与 Compose v2、下载源码（无 `git` 时自动下载压缩包）、生成高强度随机密钥 `.env`、识别跨平台挂载路径、构建镜像并轮询 `/api/readyz` 直至所有官方插件初始化完成。

**端口解析优先级**：**命令行参数（`--port` / `-Port`）＞ 环境变量 `PIES_PORT` ＞ 已有 `.env` 中的 `PIES_PORT` ＞ 默认 `8080`**。

**国内外双源说明**：安装脚本本身由官网 `https://pies.maopao.fun/scripts/` 直接托管（避免国内用户第一步就依赖 `raw.githubusercontent.com`）。传入 `PIES_MIRROR=cn`（或 `--mirror cn` / `-Mirror cn`）时，脚本自动写入 `.env` 并启用中国大陆构建加速源（**不修改宿主机全局 Docker 配置**，也不改变计算插件 `--network=none` 离线执行约束）：

| 资源项 | 中国大陆（`PIES_MIRROR=cn`） | 国际默认（`PIES_MIRROR=global`） | 可单独覆盖的环境变量 |
| :--- | :--- | :--- | :--- |
| 源码仓库 | Gitee（`gitee.com/ThermalEng/pIES`） | GitHub（`github.com/ThermalEng/pIES`） | `PIES_REPO_URL` / `PIES_ARCHIVE_BASE` |
| Docker 基础镜像 | `docker.m.daocloud.io/library/` | Docker Hub 官方源 | `PIES_DOCKER_REGISTRY`（如备用 `docker.1ms.run/library/`） |
| Python 软件包（含插件依赖） | 清华 TUNA PyPI 镜像 | PyPI 官方源 | `PIES_PIP_INDEX_URL` |
| Node.js 软件包 | `registry.npmmirror.com` | npm 官方源 | `PIES_NPM_REGISTRY` |
| Debian 系统包 | 清华 TUNA Debian 镜像 | `deb.debian.org` | `PIES_DEBIAN_MIRROR` |
| 社区市场与投稿接口 | 统一官方入口：`market.pies.maopao.fun` / `api.pies.maopao.fun` | 统一官方入口：`market.pies.maopao.fun` / `api.pies.maopao.fun` | 安装后在「扩展中心 → 源与审批」调整 |

### Windows（PowerShell 或双击 `.bat`）

1. **远程一条命令安装**（打开 Windows PowerShell 粘贴回车，默认使用 `8080` 端口并在就绪后自动打开浏览器）：

::: code-group
```powershell [中国大陆（推荐）]
$env:PIES_MIRROR="cn"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [国际 / GitHub 官方源]
(irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

如需在远程安装时直接指定自定义端口（例如 `8081`）：

::: code-group
```powershell [中国大陆 · 8081 端口]
$env:PIES_MIRROR="cn"; $env:PIES_PORT="8081"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [国际 · 8081 端口]
$env:PIES_PORT="8081"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

2. **已下载仓库后的本地命令行或双击运行**：
   - **图形化双击**：直接双击仓库内的 `scripts\install.bat`（自动切换 UTF-8 编码并调用 `install.ps1`，失败时暂停保留窗口便于查看提示）；
   - **PowerShell 带参数调用**（常用参数 `-Mirror cn|global`、`-Port`、`-InstallDir`、`-Tag`、`-NoBrowser`，另支持 `-NoWait`、`-Branch`、`-RepoUrl`）：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1 -Mirror cn -Port 8081 -InstallDir .\pIES -NoBrowser
```

### Linux / macOS（终端）

1. **远程一条命令安装**（默认部署到 `./pIES` 并开放 `8080` 端口）：

::: code-group
```bash [中国大陆（推荐）]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn bash
```

```bash [国际 / GitHub 官方源]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
```
:::

通过环境变量 `PIES_PORT` 指定端口（例如 `8081`）：

::: code-group
```bash [中国大陆 · 8081 端口]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn PIES_PORT=8081 bash
```

```bash [国际 · 8081 端口]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_PORT=8081 bash
```
:::

2. **已下载仓库后的本地脚本运行**（支持 `--mirror cn|global`、`--port`、`--dir`、`--tag`、`--no-wait` 等选项）：

```bash
bash scripts/install.sh --mirror cn --port 8081 --dir ./pIES --no-wait
```

> **提示**：添加 `--no-wait`（或 Windows `-NoWait`）会在提交 `docker compose up -d --build` 后立即返回终端，容器仍在后台完成冷启动与官方套件初始化，可随后通过 `curl -fsS http://localhost:8081/api/readyz` 确认就绪。

---

## 4. 方式二：手动 Docker Compose 部署（服务器 / 团队场景）

在团队内网服务器、需要固定域名反代或自定义 `pies.toml` 并发参数时，建议采用手动编排步骤：

### 4.1 获取代码与配置 `.env`

```bash
# 国际源（GitHub）
git clone https://github.com/ThermalEng/pIES.git
# 中国大陆镜像（Gitee，与 GitHub master/Tag 单向自动同步）
# git clone https://gitee.com/ThermalEng/pIES.git
cd pIES
```

在仓库根目录创建 `.env`（Linux 建议执行 `chmod 600 .env` 保护权限），填入以下配置（切勿将含真实密钥的 `.env` 提交至代码仓库）：

```dotenv
PIES_PORT=8080
PIES_APP_URL=http://localhost:8080
PIES_SECRET_KEY=<请替换为 openssl rand -hex 32 生成的 64 位随机十六进制密钥>
PIES_DB_NAME=pies
PIES_DB_USER=pies
PIES_DB_PASSWORD=<请替换为强随机数据库密码>
PIES_DEFAULT_ADMIN_PASSWORD=pies-admin-initial
```

- **外网域名或反向代理场景**：请将 `PIES_APP_URL` 设为实际对外访问地址（如 `https://pies.example.com`），以便链接与 CORS 校验正确匹配。
- **阶段暂存挂载路径**：Linux 默认使用 `${PWD}/data/stages` 传入 `PIES_JOB_RUNNER_HOST_STAGE_ROOT`；若在 Windows 手动编排，建议先运行一次 `install.ps1` 自动探测并写入 Docker Desktop 引擎侧路径。

### 4.2 可选覆盖运行参数（`backend/deploy/pies.toml`）

`backend/deploy/pies.toml`（容器内路径 `/app/deploy/pies.toml`）是所有非秘密运行参数的**唯一权威默认源**。如需调整并发槽位或求解上限，可复制该文件到宿主机（如 `./pies.toml`），再通过挂载覆盖环境变量 `PIES_DEPLOY_CONFIG_FILE`（缺文件或非法键将在启动时直接报错退出，不会回退第二套默认值）：

| 配置节 | 参数键名 | 默认值 | 工程含义 |
| :--- | :--- | ---: | :--- |
| `[worker]` | `compute_slots` | `2` | 求解计算任务最大并发槽位数 |
| `[worker]` | `io_slots` | `2` | 导入导出等 IO 任务并发槽位数（与计算共用租约槽位表） |
| `[worker]` | `build_slots` | `1` | 插件镜像后台构建并发槽位数 |
| `[session]` | `ttl_minutes` | `480` | 浏览器无操作会话空闲有效期（`480` 分钟 = 8 小时；真实操作续期，后台轮询不续期） |
| `[calculation]` | `time_limit_seconds` | `43200` | 新建计算配置表单的 `time_limit_seconds` 初值（`43200` 秒 = 12 小时） |
| `[solver]` | `max_timeout_seconds` | `172800` | 单次求解允许的最大超时策略上限（`172800` 秒 = 48 小时） |
| `[solver]` | `max_memory_mib` | `16384` | 求解命令可申报的内存批准上限（`16384` MiB = 16 GiB，非 Worker 硬性预留配额） |
| `[solver]` | `max_cpu_cores` | `8` | 求解容器允许申报的 CPU 核数上限（`8` 核） |

### 4.3 启动容器栈并核验健康探针

```bash
docker compose up -d --build
```

等待冷启动完成后（约 2–5 分钟），分别验证进程存活探针（`/api/healthz`）与全栈就绪探针（`/api/readyz`）：

```bash
curl -fsS http://localhost:8080/api/healthz
curl -fsS http://localhost:8080/api/readyz
```

当 `/api/readyz` 返回 HTTP `200` 且包含 `"status": "ok"`（以及 `db`、`storage`、`job_runner` 均为 `"ok"`）时，说明服务栈已完全就绪。

---

## 5. 首次登录、改密与健康确认

服务就绪后，在浏览器访问 `http://localhost:8080`（或实际映射的端口/域名）：

1. **①** 输入默认管理员用户名 **`admin`** 与初始密码 **`pies-admin-initial`**（若安装时自定义了 `PIES_DEFAULT_ADMIN_PASSWORD` 则填对应值；首次登录系统将强制要求修改新密码，保存后需使用新密码重新登录）。
2. **②** 点击 **「登 录」**（`Sign in`）。
3. **③** 登录页底部可随时切换界面语言（`中文 / EN`）与浅/深色主题。

<figure class="pies-figure">
  <img src="/images/zh/b04-01-login-page.png" alt="pIES 登录界面：标注①用户名与密码输入框、②登 录按钮与③底部语言及深浅色主题切换开关" />
  <figcaption>图 2：pIES 登录页操作指引（① 输入默认管理员账号密码，② 点击「登 录」，③ 切换语言与主题）。</figcaption>
</figure>

登录进入工作台并打开顶部 **「系统设置」** 确认部署就绪状态：

1. **①** 登录后在 **「系统设置」**（`Settings`）核对界面语言与修改密码设置；管理员账号在同一页面下方可进一步检查「安全设置」（登录页自助注册开关，默认关闭）以及「服务健康」中的运行状态、对象存储已用空间、对象数量与当前版本（并可切换至「审计日志」页签）。
2. **②** 核对顶部全局导航栏（**`项目工作台 / 扩展中心 / 系统设置 / 帮助中心`**，管理员另见 **`账号管理`**；英文界面对应 **`Project Workspace / Extensions / Settings / Help Center`** 与 **`Accounts`**），确保各主入口及内置离线帮助中心（`/help/`）正常加载。

<figure class="pies-figure">
  <img src="/images/zh/b04-02-settings-health.png" alt="系统设置界面：标注①系统设置语言与账户安全配置卡片以及②顶部项目工作台、扩展中心、系统设置、帮助中心全局导航" />
  <figcaption>图 3：在「系统设置」核对界面偏好与全局导航（① 系统设置配置区，② 顶部全局导航确认就绪）。</figcaption>
</figure>

---

## 6. 日常运维、迁移目录与升级官方插件

### 6.1 日常启停与查看日志

在部署根目录（含 `docker-compose.yml` 与 `.env` 的目录）执行：

- **安全停止容器**（保留 `./data` 数据库与对象存储，不丢失项目）：`docker compose down`
- **日常快速启动**（数秒恢复服务）：`docker compose up -d`
- **代码或 `Dockerfile` 更新后重建**：`docker compose up -d --build`
- **查看容器运行状态与后端日志**：`docker compose ps`、`docker compose logs -f backend job_runner`

### 6.2 移动或重命名安装目录

`docker-compose.yml` 已通过 `name: pies` 固定 Compose 项目标识，移动目录不会产生孤立项目或残留旧目录挂载。迁移路径时按以下顺序操作：

1. 在原目录执行 `docker compose down` 停稳服务；
2. 整体移动或重命名项目文件夹（务必连同 `./data` 与 `.env` 一起保留）；
3. 进入新目录，更新 `.env` 中的 `PIES_JOB_RUNNER_HOST_STAGE_ROOT` 为新路径（或直接重新运行一次 `scripts/install.sh` / `scripts/install.ps1` 自动同步 `.env`），再执行 `docker compose up -d --build`。*(若存在早期遗留 Compose 项目名，先通过 `docker compose ls -a` 检查并用 `docker compose -p <旧项目名> down --remove-orphans` 清理。)*

### 6.3 重要：已有实例升级官方插件（如 `ies.generator.highs_milp@1.3.1`）

::: warning 重建容器不会自动覆盖已有实例中的官方插件
官方基础套件仅在**全新空库首次初始化**时自动导入。对于已经初始化运行的既有实例，即使拉取新版代码并执行 `docker compose up -d --build`，系统也**不会静默覆盖**本地目录中已安装的官方插件，以免破坏团队既有配置与版本状态。
:::

升级前请先在工作台排空或等待所有 `queued` / `running` / `cancelling` 在途任务完成（历史已封存结果证据严格只读保留，绝不被改写）：

- **联网既有实例**：管理员或成员直接在 **「扩展中心 → 市场与已安装」** 中选择新版官方插件（如 `ies.generator.highs_milp@1.3.1`）执行在线升级。
- **离线既有实例（从新版镜像提取并上传）**：
  1. 完成新版容器重建（`docker compose up -d --build`）后，在部署目录从 `backend` 容器提取随新版程序打包的官方插件压缩包：
     ```bash
     docker compose cp backend:/app/official-suite/ies.generator.highs_milp-1.3.1.algorithm.zip ./
     ```
  2. 打开 **「扩展中心 → 我的创作/草稿」**，通过算法插件本地上传入口导入上述 `.algorithm.zip`（若管理员开启了「本地上传需审批」，请管理员在 **「扩展中心 → 源与审批」** 审批通过），等待容器构建与 `--network=none` 断网自检通过。
  3. 确认各成员账号已启用新版插件后，在各项目的 **「计算配置」** 中重新选中 `ies.generator.highs_milp@1.3.1` 并保存，再运行新计算任务。

---

## 7. 团队生产安全基线与备份恢复

### 7.1 生产安全基线（5 项必检）

团队内网或生产环境长期开放服务前，务必逐项核对以下 5 条安全基线：

1. **强随机 `PIES_SECRET_KEY`**：在 `.env` 中配置高强度唯一密钥（如 `openssl rand -hex 32`），严禁沿用示例默认值 `dev-only-secret-change-me`。
2. **替换全部默认口令**：首次登录立即修改 `admin` 初始密码 `pies-admin-initial`，并在 `.env` 中使用强随机 `PIES_DB_PASSWORD` 替换开发默认值。
3. **强制 HTTPS 反向代理**：在可信反向代理（Nginx / Caddy / Traefik）层终结 TLS 证书并对外提供 HTTPS 访问，同时将 `.env` 中的 `PIES_APP_URL` 设为公网/内网 HTTPS 域名。
4. **收紧内部端口暴露**：仅对外暴露反向代理或 `web`（`${PIES_PORT:-8080}`）端口，严禁将 PostgreSQL（`5432`）、Redis（`6379`）、`backend`（`8000`）、`job_runner`（`8090`）及 `/var/run/docker.sock` 暴露至外部网络。
5. **制定备份与演练机制**：明确 `./data` 磁盘容量监控、定期异地备份周期与版本升级前的恢复演练责任人。

### 7.2 手动备份与恢复（核心三件套）

::: info v2.0.0 备份与清洁环境验收口径说明
在当前实测基线中，服务端暂未内置网页端一键备份按键；有效备份必须同时覆盖 **① PostgreSQL 数据库**、**② 受管对象存储目录（`./data`）** 与 **③ 部署配置及密钥（`.env` 及自定义 `pies.toml`）**（`./data/redis` 与 `./data/stages` 属于可重建或运行期临时状态）。以下手工命令已在服务端实机验证；**`v2.0.0` 正式版本规划的单机一键一致性备份/恢复/回滚工具**及清洁机端到端签收将随后续发版补齐。
:::

<!-- TODO(v2.0.0): V2-02 补充 v2.0.0 单机一键一致性备份/恢复/回滚工具用法；V2-04 补齐全新清洁环境端到端实测签收记录 -->

以下命令均在 pIES 部署根目录（包含 `docker-compose.yml` 与 `.env` 的目录）执行：

#### 1. 执行备份（建议先停写或确认无在途计算任务）

```bash
# 1. 创建带时间戳的备份目录
BACKUP_DIR="./backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"

# 2. 读取 .env 中的数据库名与用户名（默认 pies / pies）
set -a; [ -f .env ] && . ./.env; set +a
DB_USER="${PIES_DB_USER:-pies}"
DB_NAME="${PIES_DB_NAME:-pies}"

# 3. 导出 PostgreSQL 逻辑备份（custom 格式，含完整表结构与数据）
docker compose exec -T postgres pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$BACKUP_DIR/pies-db.dump"

# 4. 归档受管对象存储目录（排除运行期临时 stages 与可重建 redis 缓存）
tar --exclude="./data/postgres" --exclude="./data/stages" --exclude="./data/redis" \
  -czf "$BACKUP_DIR/pies-data-objects.tar.gz" ./data

# 5. 备份部署配置与密钥文件（如使用自定义 pies.toml 一并备份）
cp .env "$BACKUP_DIR/.env"
[ -f ./pies.toml ] && cp ./pies.toml "$BACKUP_DIR/pies.toml"
```

> 若允许短暂停机以保证数据库与对象文件系统严格同点一致，可先执行 `docker compose stop backend job_runner web`，完成 `pg_dump` 与打包后再执行 `docker compose start`。

#### 2. 故障回滚或迁移恢复

```bash
BACKUP_DIR="./backups/<timestamp>"

# 1. 停止应用写入服务，确保仅 postgres 处于健康运行态
docker compose stop web backend job_runner
docker compose up -d postgres
set -a; [ -f "$BACKUP_DIR/.env" ] && cp "$BACKUP_DIR/.env" .env && . ./.env; set +a
DB_USER="${PIES_DB_USER:-pies}"
DB_NAME="${PIES_DB_NAME:-pies}"

# 2. 恢复受管对象存储目录（覆盖前建议先保留原 ./data 副本）
tar -xzf "$BACKUP_DIR/pies-data-objects.tar.gz" -C .

# 3. 清空并重建目标库后导入逻辑备份
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${DB_NAME}' AND pid <> pg_backend_pid();"
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS \"${DB_NAME}\";"
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c "CREATE DATABASE \"${DB_NAME}\" OWNER \"${DB_USER}\";"
cat "$BACKUP_DIR/pies-db.dump" | docker compose exec -T postgres pg_restore -U "$DB_USER" -d "$DB_NAME" --no-owner --no-privileges

# 4. 重新拉起完整容器栈并检查就绪探针
docker compose up -d
curl -fsS "http://127.0.0.1:${PIES_PORT:-8080}/api/readyz"
```

> 若恢复到了新的部署路径，请同步更新 `.env` 中的 `PIES_JOB_RUNNER_HOST_STAGE_ROOT`（或重跑一次一键安装脚本自动校正路径）。

---

## 8. 常见启动排障速查

### 8.1 端口 `8080` 冲突

- **现象**：`docker compose up` 提示端口 `8080` 已被占用（`port is already allocated`）。
- **处理**：
  - 查看占用进程：Linux / macOS 运行 `ss -tulpn | grep 8080` 或 `lsof -i :8080`；Windows 运行 `netstat -ano | findstr 8080`。
  - 更推荐的做法是为 pIES 指定其他空闲端口（如 `8081`）：重跑 `bash scripts/install.sh --port 8081`（Windows 运行 `.\scripts\install.ps1 -Port 8081`），或手动修改 `.env` 中的 `PIES_PORT=8081` 与 `PIES_APP_URL=http://localhost:8081` 后执行 `docker compose up -d`。

### 8.2 Docker 引擎未运行或权限不足

- **现象**：脚本提示 `Cannot connect to the Docker daemon` 或 `permission denied`。
- **处理**：
  - **Windows / macOS**：先启动 **Docker Desktop**，等待左下角状态显示 **Engine running**，且确认为 **Linux 容器模式**；
  - **Linux**：运行 `sudo systemctl start docker` 启动服务；若提示当前用户无权访问 Docker socket，执行 `sudo usermod -aG docker $USER` 后注销重新登录（或使用 `sudo`）。

### 8.3 内网 PyPI 下载缓慢或插件依赖构建失败

- **现象**：构建带 `requirements.txt` 的插件或安装依赖超时失败（状态标记为 `build_failed`）。
- **处理**：
  - **运行期自定义插件构建源**：管理员登录工作台进入 **「扩展中心 → 源与审批」**，填写内网或国内镜像站 **`pip_index_url`**（如企业私有 PyPI 仓库地址）；系统构建含依赖插件时将仅使用 `--index-url <pip_index_url>` 拉取包；
  - **首次镜像构建加速**：若首次 `docker compose build` 拉取基础镜像缓慢，可在 Docker Desktop / `/etc/docker/daemon.json` 配置镜像加速器或网络代理后重试。

### 8.4 `/api/readyz` 逐级定位排查梯子

当网页无法打开或就绪探针持续超时，严格按照 **「容器状态 → `healthz` → `readyz` → 模块日志」** 4 步逐级定位：

1. **查容器状态**：执行 `docker compose ps`，确认 `postgres`、`redis`、`job_runner`、`backend`、`web` 均处于 `running (healthy)`，且一次性服务 `plugin_base` 正常退出（`Exited (0)`）。
2. **查进程存活（`/api/healthz`）**：执行 `curl -i http://localhost:8080/api/healthz`，确认后端进程已监听响应。
3. **查就绪依赖（`/api/readyz`）**：执行 `curl -i http://localhost:8080/api/readyz`，若返回 `503`：
   - `API-RZ-001`（`db`）：检查 `postgres` 容器日志与 `.env` 中数据库凭证；
   - `API-RZ-003`（`storage`）：检查宿主机 `./data` 目录读写权限与剩余磁盘空间；
   - `API-RZ-004`（`job_runner`）：检查 `job_runner` 是否已启动且能正常访问宿主机 Docker socket；
   - 若处于首次安装前 2–5 分钟内，请先观察日志——`backend` 正在构建官方求解与评价套件。
4. **查运行日志**：执行 `docker compose logs --tail=100 backend job_runner postgres` 定位具体异常信息。

---

## 下一步推荐

- 5 分钟导入免数据示范包完成首次计算与导出：[**首次计算快速入门**](/zh/getting-started/quick-start)
- 从空白工作区动手搭建 5 年期光储与差额优化项目：[**从零建立项目教程**](/zh/getting-started/build-from-scratch)
- 查看安装、建模、数据与求解排障完整汇总：[**安装及使用常见问题 FAQ**](/zh/faq/)
- 接入外部 AI 助手或开发自定义设备与插件：[**MCP 快速入门**](/zh/ai-mcp/mcp-quick-start) · [**设备模型与插件入门**](/zh/developer/models-and-plugins)
- 核对公开版本待收口状态：[**v2.0.0 发布收口清单**](/zh/reference/v2-checklist)

