---
title: 安装部署指南
description: pIES 单机与团队部署指南：覆盖 Docker 前提、Windows/Linux/macOS 一键安装（国内腾讯云 TCR/阿里云 ACR 与国际 GHCR/Docker Hub）、首次登录、升级回滚备份以及服务器手动部署与排障。
---

# 安装部署指南

::: info 阅读说明
本指南面向**一线能源工程师**（个人电脑一条命令安装）与 **IT / 运维人员**（团队服务器手动部署）。所有运行环境与计算求解器均封装在 Docker 容器内，**本机无需安装 Python、Node.js、PostgreSQL 或求解器**。
:::

---

## 1. 安装前准备

开始前，**直接运行下方一键安装脚本即可**——脚本已内置 **Docker 与 Docker Compose v2** 环境检测与安装引导（若本机尚未安装或服务未启动，交互式终端下按提示确认即可自动调用对应工具安装或拉起；已装好环境的老用户无任何额外交互）：

- **Windows**：自动引导通过 `winget` 安装 **Docker Desktop**（支持交互式确认启动已安装但未运行的 Docker Desktop，首次安装可能需开启 WSL 2 / 虚拟化并重启一次电脑），也可参考 [Docker Desktop Windows 官方教程](https://docs.docker.com/desktop/setup/install/windows-install/)；
- **macOS**：检测到 Homebrew 时支持交互式执行 `brew install --cask docker`，也可手动下载安装包，参考 [Docker Desktop macOS 官方教程](https://docs.docker.com/desktop/setup/install/mac-install/)；
- **Linux**：国内推荐 `linuxmirrors.cn/docker.sh`，国际使用官方 `get.docker.com`，交互式终端支持确认后自动运行并提示启动服务 / 加入 `docker` 组，也可参考 [Docker Engine Linux 官方教程](https://docs.docker.com/engine/install/)；
- **中文图文参考**：[《Docker — 从入门到实践》安装教程](https://yeasy.gitbook.io/docker_practice/install)。

| 使用场景 | CPU 建议 | 内存（RAM）建议 | 可用磁盘建议 |
| :--- | :---: | :---: | :---: |
| **1 年期轻量化演示与单机入门**<br />（如 `campus-pv-gas.zip`、`campus-heat-pump.zip`） | 4 核及以上 | **8 GB 及以上** | 20 GB 及以上 |
| **10–25 年长周期规划与团队共享**<br />（如 87,648 步光储热优化） | 8 核及以上 | **16 GB 及以上** | 40 GB 及以上 SSD |

> **Windows 内存提示**：在 Windows Docker Desktop（WSL 2 后端）运行 10–25 年长周期优化时，请确保 WSL 2 内存上限足够（可在 `%UserProfile%\.wslconfig` 中调整）。

---

## 2. 一键安装（推荐）

安装脚本默认直接拉取预构建镜像（支持 `x86_64` 与 `ARM64` / Apple Silicon），无需安装 Git 也无需本地编译，通常 **30–60 秒** 即可启动就绪。

- **网络源选择**：**中国大陆**默认从腾讯云 TCR 拉取并在失败时自动回退阿里云 ACR；**国际**默认从 GitHub GHCR 拉取并自动回退 Docker Hub。两种方式接入同一社区市场。
- **自定义端口**：默认使用 `8080` 端口；若 `8080` 已被占用，在 Windows 命令前加上 `$env:PIES_PORT="8081";`，在 Linux / macOS 命令的 `bash` 前加上 `PIES_PORT=8081` 即可。

### Windows（PowerShell）

按 `Win + X` 打开 **终端 / PowerShell**，按所在网络环境粘贴运行（就绪后会自动打开浏览器）：

::: code-group
```powershell [中国大陆（腾讯云 TCR 主 / 阿里云 ACR 备）]
$env:PIES_MIRROR="cn"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [国际（GHCR 主 / Docker Hub 备）]
(irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

### Linux / macOS（终端）

打开终端，按所在网络环境粘贴运行（默认安装到当前目录下的 `./pIES`）：

::: code-group
```bash [中国大陆（腾讯云 TCR 主 / 阿里云 ACR 备）]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn bash
```

```bash [国际（GHCR 主 / Docker Hub 备）]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
```
:::

<details>
<summary>开发者选项：本地源码构建安装（需修改源码或本地编译时使用）</summary>

克隆或解压本仓库后，在仓库根目录按系统运行：

- **Windows**：双击 `scripts\install.bat`，或在 PowerShell 运行：
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1 -Source -Mirror cn
  ```
- **Linux / macOS**：
  ```bash
  bash scripts/install.sh --source --mirror cn
  ```

源码构建首次冷启动需本地编译镜像与官方插件（约 2–5 分钟），且无法使用网页端一键升级。

</details>

---

## 3. 首次登录与日常使用

### 3.1 首次登录与改密

服务就绪后，在浏览器打开 `http://localhost:8080`（或实际设置的端口）：

1. **①** 输入初始管理员用户名 **`admin`** 与初始密码 **`pies-admin-initial`**（首次登录会强制要求设置新密码，保存后用新密码重新登录）。
2. **②** 点击 **「登 录」**。
3. **③** 登录页底部可随时切换语言（`中文 / EN`）与浅/深色主题。

<figure class="pies-figure">
  <img src="/images/zh/b04-01-login-page.png" alt="pIES 登录界面：标注①用户名与密码输入框、②登 录按钮与③底部语言及深浅色主题切换开关" />
  <figcaption>图 1：pIES 登录页操作指引（① 输入默认管理员账号密码，② 点击「登 录」，③ 切换语言与主题）。</figcaption>
</figure>

登录后可在顶部 **「系统设置」** 查看界面语言、账户安全与「服务健康」运行状态，并确认顶部导航栏（**`项目工作台 / 扩展中心 / 系统设置 / 帮助中心`**，管理员另见 **`账号管理`**）及离线帮助中心（`/help/`）正常可用。

<figure class="pies-figure">
  <img src="/images/zh/b04-02-settings-health.png" alt="系统设置界面：标注①系统设置语言与账户安全配置卡片以及②顶部项目工作台、扩展中心、系统设置、帮助中心全局导航" />
  <figcaption>图 2：在「系统设置」核对界面偏好与全局导航（① 系统设置配置区，② 顶部全局导航确认就绪）。</figcaption>
</figure>

### 3.2 日常启停与迁移目录

在安装目录（`pIES` 文件夹）下运行：

- **停止服务**（项目与数据保存在 `./data` 目录，不会丢失）：`docker compose down`
- **再次启动**（数秒恢复）：`docker compose up -d`
- **查看状态与日志**：`docker compose ps`、`docker compose logs -f backend`

如需移动或重命名安装目录：先在原目录执行 `docker compose down`，再连同 `./data` 与 `.env` 一起移动文件夹；进入新目录重新运行一次安装命令（或更新 `.env` 中的路径）后执行 `docker compose up -d` 即可。

---

## 4. 升级、备份与回滚 {#backup-restore-ops}

升级前请先确认工作台没有正在运行中的计算任务（历史已封存结果只读保留，不受影响）。

### 4.1 升级到最新版本

- **方式一：网页端一键升级（推荐）**：有新版本发布时，管理员工作台顶栏会出现更新提示，前往 **「系统设置 → 系统版本与更新」** 即可一键备份并升级（异常自动回滚）。
- **方式二：命令行升级（在 `pIES` 目录执行）**：

::: code-group
```bash [Linux / macOS]
bash scripts/pies-ops.sh upgrade --tag latest --auto-rollback
```

```powershell [Windows（PowerShell）]
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 upgrade -Tag latest -AutoRollback
```
:::

> **注**：若安装时选择了开发者源码构建模式，请使用 `bash scripts/pies-ops.sh upgrade --branch master --auto-rollback`（Windows：`-Branch master -AutoRollback`）或 `git pull && docker compose up -d --build` 更新。

### 4.2 一键回滚

若升级后需要退回升级前版本与数据快照，在 `pIES` 目录执行：

::: code-group
```bash [Linux / macOS]
bash scripts/pies-ops.sh rollback
```

```powershell [Windows（PowerShell）]
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 rollback
```
:::

### 4.3 一致性备份、校验与恢复

官方内置跨平台运维脚本 `scripts/pies-ops.sh`（Linux / macOS）与 `scripts/pies-ops.ps1`（Windows），会短停写入服务以确保数据库与文件对象完全一致并打包为 `.tar.gz` 归档：

| 操作 | Linux / macOS | Windows（PowerShell） |
| :--- | :--- | :--- |
| **一致备份** | `bash scripts/pies-ops.sh backup --keep 7` | `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 backup -Keep 7` |
| **校验归档** | `bash scripts/pies-ops.sh verify backups/<文件名>.tar.gz` | `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 verify -Archive .\backups\<文件名>.tar.gz` |
| **恢复快照** | `bash scripts/pies-ops.sh restore backups/<文件名>.tar.gz` | `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 restore -Archive .\backups\<文件名>.tar.gz` |

::: warning `rollback` 与 `restore` 的区别
- **`rollback`** 用于撤销最近一次 `upgrade`，会同步切回升级前的软件镜像与数据快照；
- **`restore`** 仅还原数据库与对象文件，不会切换软件版本（如需覆盖现有 `.env`，可附加 `--restore-env` / `-RestoreEnv`）。完整版本兼容边界详见 [**公开契约兼容与数据迁移政策**](/zh/developer/compatibility-and-migration)。
:::

<details>
<summary>应急参考：无法使用 pies-ops 时的手动备份与恢复命令</summary>

在部署目录手动备份数据库、`./data` 对象文件与 `.env`：

```bash
# 手动备份
BACKUP_DIR="./backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
set -a; [ -f .env ] && . ./.env; set +a
DB_USER="${PIES_DB_USER:-pies}"
DB_NAME="${PIES_DB_NAME:-pies}"
docker compose exec -T postgres pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$BACKUP_DIR/pies-db.dump"
tar --exclude="./data/postgres" --exclude="./data/stages" --exclude="./data/redis" \
  -czf "$BACKUP_DIR/pies-data-objects.tar.gz" ./data
cp .env "$BACKUP_DIR/.env"
[ -f ./pies.toml ] && cp ./pies.toml "$BACKUP_DIR/pies.toml"
```

```bash
# 手动恢复
BACKUP_DIR="./backups/<timestamp>"
docker compose stop web backend job_runner
docker compose up -d postgres
set -a; [ -f "$BACKUP_DIR/.env" ] && cp "$BACKUP_DIR/.env" .env && . ./.env; set +a
DB_USER="${PIES_DB_USER:-pies}"
DB_NAME="${PIES_DB_NAME:-pies}"
tar -xzf "$BACKUP_DIR/pies-data-objects.tar.gz" -C .
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${DB_NAME}' AND pid <> pg_backend_pid();"
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS \"${DB_NAME}\";"
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c "CREATE DATABASE \"${DB_NAME}\" OWNER \"${DB_USER}\";"
cat "$BACKUP_DIR/pies-db.dump" | docker compose exec -T postgres pg_restore -U "$DB_USER" -d "$DB_NAME" --no-owner --no-privileges
docker compose up -d
```

</details>

---

## 5. 服务器与团队手动部署（IT / 运维参考）

如将 pIES 部署在团队服务器并配合独立域名与反向代理使用，请核对以下配置：

### 5.1 生产安全基线

1. **修改默认管理员口令**：首次登录后立即修改 `admin` 密码。
2. **使用强随机密钥**：确保 `.env` 中 `PIES_SECRET_KEY` 与 `PIES_DB_PASSWORD` 为独立强随机值，且不要公开提交 `.env`。
3. **开启 HTTPS 反向代理**：在 Nginx / Caddy / Traefik 层配置 TLS 证书，并将 `.env` 中的 `PIES_APP_URL` 设为实际对外访问地址（如 `https://pies.example.com`）。
4. **收紧内部端口**：仅对外暴露反向代理或 Web 端口（默认 `8080`），不要将 PostgreSQL（`5432`）、Redis（`6379`）等内部端口直接暴露到公网。
5. **定期备份**：配合 `pies-ops backup` 定期备份 `./data` 与 `.env`。

### 5.2 手动编辑 `.env` 与可选运行参数（`pies.toml`）

若不使用一键脚本而手动编排，可在部署目录创建 `.env`（至少填写以下必需项）：

```dotenv
PIES_PORT=8080
PIES_APP_URL=http://localhost:8080
PIES_SECRET_KEY=<64位随机十六进制密钥>
PIES_DB_NAME=pies
PIES_DB_USER=pies
PIES_DB_PASSWORD=<强随机数据库密码>
PIES_DEFAULT_ADMIN_PASSWORD=pies-admin-initial
```

如需调整求解并发槽位或超时上限，可复制仓库 `backend/deploy/pies.toml` 至宿主机并通过 `PIES_DEPLOY_CONFIG_FILE` 挂载覆盖：

| 配置节 | 参数键名 | 默认值 | 说明 |
| :--- | :--- | ---: | :--- |
| `[worker]` | `compute_slots` | `2` | 求解计算并发槽位数 |
| `[worker]` | `io_slots` | `2` | 导入导出等 IO 并发槽位数 |
| `[worker]` | `build_slots` | `1` | 插件构建并发槽位数 |
| `[session]` | `ttl_minutes` | `480` | 登录会话空闲有效期（分钟） |
| `[calculation]` | `time_limit_seconds` | `43200` | 新建计算配置默认求解时限（秒） |
| `[solver]` | `max_timeout_seconds` | `172800` | 单次求解最大超时上限（秒） |
| `[solver]` | `max_memory_mib` | `16384` | 单次求解允许申报的内存上限（MiB） |
| `[solver]` | `max_cpu_cores` | `8` | 单次求解允许申报的 CPU 核数上限 |

<details>
<summary>架构参考：单机容器拓扑与数据隔离说明</summary>

<figure class="pies-figure">
  <img src="/images/diagrams/b04-deploy-architecture-zh.svg" alt="pIES 单机 Docker Compose 部署架构与断网容器隔离边界示意图" />
  <figcaption>图 3：pIES 容器服务栈、断网计算沙箱隔离边界与备份范围。</figcaption>
</figure>

- `web`：Nginx 静态前端、离线帮助中心（`/help/`）与反向代理（对外映射 `${PIES_PORT:-8080}:80`）；
- `backend`：统一控制面与任务调度（不挂载 Docker Socket）；
- `job_runner`：容器编排代理，负责在 `--network=none` 断网临时容器内构建插件和运行求解任务；
- `postgres` / `redis`：关系数据库（`./data/postgres`，核心备份对象）与可重建缓存（`./data/redis`）。

</details>

---

## 6. 常见启动问题排查

### 6.1 `8080` 端口被占用

- **处理**：更换端口重新运行安装脚本即可——Windows 在命令前加上 `$env:PIES_PORT="8081";`，Linux / macOS 在 `bash` 前加上 `PIES_PORT=8081`；也可在 `.env` 修改 `PIES_PORT=8081` 与 `PIES_APP_URL=http://localhost:8081` 后执行 `docker compose up -d`。

### 6.2 Docker 未启动或权限不足

- **Windows / macOS**：先打开 **Docker Desktop**，等待左下角显示 **Engine running**（Windows 需处于 **Linux 容器模式**）。
- **Linux**：运行 `sudo systemctl start docker`；若提示权限不足，执行 `sudo usermod -aG docker $USER` 后重新登录终端，或使用 `sudo` 运行。

### 6.3 网页打不开或就绪检查失败

在 `pIES` 目录按顺序执行排查：

1. 查看容器状态：`docker compose ps`（确认主要容器均处于运行/健康状态）。
2. 检查就绪接口：`curl -i http://localhost:8080/api/readyz`（返回 `200` 即正常）。
3. 查看日志定位：`docker compose logs --tail=100 backend job_runner postgres`。
4. 若管理员需要为第三方插件依赖设置内网或国内 PyPI 源，可在工作台 **「扩展中心 → 源与审批」** 配置 `pip_index_url`。

---

## 下一步推荐

- 5 分钟导入免数据示范包完成首次计算与导出：[**首次计算快速入门**](/zh/getting-started/quick-start)
- 从空白工作区动手搭建 5 年期光储与差额优化项目：[**从零建立项目教程**](/zh/getting-started/build-from-scratch)
- 查看建模、数据与求解排障完整汇总：[**安装及使用常见问题 FAQ**](/zh/faq/)
- 接入外部 AI 助手或开发自定义设备与插件：[**MCP 快速入门**](/zh/ai-mcp/mcp-quick-start) · [**设备模型与插件入门**](/zh/developer/models-and-plugins)
