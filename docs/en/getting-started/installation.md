---
title: Installation & Deployment Guide (B04)
description: Practical single-host and team deployment guide for pIES—covering prerequisites, container architecture, one-command installers, manual Docker Compose setup, pies.toml defaults, official plugin upgrades, backups, and troubleshooting.
---

# Installation & Deployment Guide

<span class="pies-badge">Target Release Baseline v2.0.0</span> &nbsp; <span class="pies-badge">Verified Against pIES v1.11.0 (PR #156)</span>

::: info Deployment Scope & Verification Baseline
This guide serves both **frontline energy engineers** (one-command local workstation setup) and **IT / DevOps deployers** (team intranet Docker Compose deployment). Every runtime, solver, and plugin sandbox runs inside containers—**no host Python, Node.js, PostgreSQL, or solver license installation is required**. All commands and screenshots are verified against **`pIES v1.11.0` (PR #156)** and aligned with the **`v2.0.0`** public release baseline.
:::

<!-- TODO(v2.0.0): Update installer branch/tag URLs upon v2.0.0 tag cut (V2-01) and add final clean-room sign-off record (V2-04) -->

---

## 1. Prerequisites & Hardware Recommendations

Before installing pIES, verify that your host meets these requirements:

1. **Docker &amp; Docker Compose v2**: Ensure **Docker** and the **Docker Compose v2** plugin (`docker compose`) are installed and running.
   - **Windows**: Install and launch **Docker Desktop** in **Linux container mode** — see [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/).
   - **macOS**: Install and launch **Docker Desktop** — see [Install Docker Desktop on macOS](https://docs.docker.com/desktop/setup/install/mac-install/).
   - **Linux**: Install Docker Engine and `docker-compose-plugin`, and add your user to the `docker` group (or run with `sudo`) — see [Install Docker Engine on Linux](https://docs.docker.com/engine/install/).
   - **All Platforms Overview**: [Get Docker (Official Guide)](https://docs.docker.com/get-started/get-docker/).
2. **First-Run Network & Timing**: **Internet access is required on first install** to pull base images and build the bundled official solver/evaluator plugins (**2–5 minutes** cold build; the installer waits up to `360 s` for `/api/readyz`). Subsequent restarts via `docker compose up -d` complete in **seconds**.
3. **Zero Host Pollution**: Frontend, API, database, HiGHS MILP solver, and ephemeral computation sandboxes run strictly inside containers.

| Workload Profile | Recommended CPU | Recommended RAM | Available Disk |
| :--- | :---: | :---: | :---: |
| **1-Year Demos & Quick Evaluation**<br />(e.g., `campus-pv-gas.zip`, `campus-heat-pump.zip`) | 4+ cores | **8 GB+** | 20 GB+ |
| **10–25 Year MILP Planning & Team Sharing**<br />(e.g., 87,648-step co-optimization & plugin builds) | 8+ cores | **16 GB+** | 40 GB+ SSD |

> **Windows Memory Note**: On Windows Docker Desktop (WSL 2 backend), ensure your WSL 2 memory limit in `%UserProfile%\.wslconfig` provides at least 8 GB (or 16 GB+ for multi-decade MILP runs).

---

## 2. Deployment Architecture Overview

pIES enforces strict separation between the web control plane and compute execution: `backend` **never mounts the host Docker socket**, and all modeling/plugin jobs are launched by `job_runner` via a fixed 5-operation contract inside **`--network=none` ephemeral containers**.

<figure class="pies-figure">
  <img src="/images/diagrams/b04-deploy-architecture-en.svg" alt="pIES single-host Docker Compose deployment architecture showing external browser and AI clients, core Compose stack, job_runner network-isolated sandboxes, and mandatory backup triplet" />
  <figcaption>Figure 1: pIES Docker Compose stack, network-isolated compute sandbox boundary, and authoritative backup scope.</figcaption>
</figure>

| Service | Image / Build Source | Role & Responsibility | Ports & Restart Policy |
| :--- | :--- | :--- | :--- |
| `web` | `./frontend/Dockerfile` | Nginx static SPA, offline **Help Center** (`/help/`), and reverse proxy for `/api/*` & `/api/mcp` | Exposes **`${PIES_PORT:-8080}:80`**; `unless-stopped` |
| `backend` | `./backend/Dockerfile` | Unified control plane (HTTP API, `/api/mcp`, auth, validation, scheduler, bundled official suite); **no Docker socket** | Internal `8000`; health check `/api/readyz`; `unless-stopped` |
| `job_runner` | `./job_runner` | 5-op container broker (`build_plugin`, `start_stage`, `inspect_stage`, `stop_stage`, `cleanup_stage`); sole service mounting `docker.sock` | Internal `8090`; spawns `--network=none` stages; `unless-stopped` |
| `postgres` | `postgres:16-alpine` | Authoritative relational DB (projects, versions, snapshots, task queue, audit log, token hashes); volume `./data/postgres` | Internal `5432`; **must be backed up**; `unless-stopped` |
| `redis` | `redis:7-alpine` | Rebuildable state cache; volume `./data/redis` | Internal `6379`; rebuildable; `unless-stopped` |
| `plugin_base` | `./docker/Dockerfile.plugin-base` | **One-shot init service**: builds `pies-plugin-base:latest` (`numpy`, `highspy==1.16.1`, `pyyaml`, zero private SDK) | `restart: "no"` (exits after build) |

*(Note: `docker-compose.yml` also defines an optional `e2e` profile service that is not started by default.)*

---

## 3. Method 1: One-Command Install (Recommended)

The one-command installers verify Docker & Compose v2, clone or download the repository (even if `git` is absent), generate strong random secrets in `.env`, probe host mount paths, build containers, and poll `/api/readyz` until official plugins finish bootstrapping.

**Port precedence**: **CLI flag (`--port` / `-Port`) &gt; `PIES_PORT` env var &gt; existing `.env` `PIES_PORT` &gt; default `8080`**.

**Dual-source acceleration**: Installer scripts are served directly from `https://pies.maopao.fun/scripts/` so users in China Mainland do not need `raw.githubusercontent.com` on step 1. Passing `PIES_MIRROR=cn` (or `--mirror cn` / `-Mirror cn`) persists domestic build mirrors in `.env` **without modifying host-global Docker settings** and without altering `--network=none` plugin sandbox isolation:

| Resource | International (`PIES_MIRROR=global`, default) | China Mainland (`PIES_MIRROR=cn`) | Override Env Var |
| :--- | :--- | :--- | :--- |
| Source repository | GitHub (`github.com/ThermalEng/pIES`) | Gitee (`gitee.com/ThermalEng/pIES`) | `PIES_REPO_URL` / `PIES_ARCHIVE_BASE` |
| Docker base images | Docker Hub official | `docker.m.daocloud.io/library/` | `PIES_DOCKER_REGISTRY` (fallback: `docker.1ms.run/library/`) |
| Python packages (incl. plugin deps) | PyPI official | Tsinghua TUNA PyPI mirror | `PIES_PIP_INDEX_URL` |
| Node.js packages | npm official | `registry.npmmirror.com` | `PIES_NPM_REGISTRY` |
| Debian packages | `deb.debian.org` | Tsinghua TUNA Debian mirror | `PIES_DEBIAN_MIRROR` |
| Community market & submission API | Unified: `market.pies.maopao.fun` / `api.pies.maopao.fun` | Unified: `market.pies.maopao.fun` / `api.pies.maopao.fun` | Configurable in **Extensions → Sources & Approval** |

### Windows (PowerShell or Double-Click `.bat`)

1. **Remote one-liner** (paste into PowerShell; defaults to port `8080` and opens your browser automatically once ready):

::: code-group
```powershell [International (GitHub)]
(irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [China Mainland (Gitee & CN Mirrors)]
$env:PIES_MIRROR="cn"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

To bind a custom port during remote install (e.g., `8081`):

::: code-group
```powershell [International · Port 8081]
$env:PIES_PORT="8081"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [China Mainland · Port 8081]
$env:PIES_MIRROR="cn"; $env:PIES_PORT="8081"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

2. **From a downloaded/cloned repository**:
   - **Double-click**: Double-click `scripts\install.bat` in File Explorer (configures UTF-8 codepage, invokes `install.ps1`, and pauses on failure so errors stay readable).
   - **PowerShell with flags** (supports `-Mirror cn|global`, `-Port`, `-InstallDir`, `-Tag`, `-NoBrowser`, `-NoWait`, `-Branch`, `-RepoUrl`):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1 -Port 8081 -InstallDir .\pIES -NoBrowser
```

### Linux / macOS (Terminal)

1. **Remote one-liner** (installs into `./pIES` on port `8080`):

::: code-group
```bash [International (GitHub)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
```

```bash [China Mainland (Gitee & CN Mirrors)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn bash
```
:::

With a custom port via `PIES_PORT` (e.g., `8081`):

::: code-group
```bash [International · Port 8081]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_PORT=8081 bash
```

```bash [China Mainland · Port 8081]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn PIES_PORT=8081 bash
```
:::

2. **Local repository execution** (supports `--mirror cn|global`, `--port`, `--dir`, `--tag`, `--no-wait`, `--branch`, `--repo`):

```bash
bash scripts/install.sh --port 8081 --dir ./pIES --no-wait
```

> **Tip**: Passing `--no-wait` (or `-NoWait` on Windows) returns immediately after launching containers in the background. Poll `curl -fsS http://localhost:8081/api/readyz` to confirm initialization completes.

---

## 4. Method 2: Manual Docker Compose Deployment (Server / Team)

For intranet servers, reverse-proxied domains, or custom `pies.toml` concurrency tuning, deploy manually:

### 4.1 Clone Repository & Configure `.env`

```bash
# International (GitHub)
git clone https://github.com/ThermalEng/pIES.git
# China Mainland mirror (Gitee, auto-synced one-way from GitHub)
# git clone https://gitee.com/ThermalEng/pIES.git
cd pIES
```

Create `.env` in the repository root (`chmod 600 .env` on Linux) and never commit real secrets to version control:

```dotenv
PIES_PORT=8080
PIES_APP_URL=http://localhost:8080
PIES_SECRET_KEY=<replace-with-64-hex-chars-from-openssl-rand-hex-32>
PIES_DB_NAME=pies
PIES_DB_USER=pies
PIES_DB_PASSWORD=<replace-with-strong-random-db-password>
PIES_DEFAULT_ADMIN_PASSWORD=pies-admin-initial
```

- **Reverse proxy / domain**: Set `PIES_APP_URL` to your external URL (e.g., `https://pies.example.com`) so CORS and generated links match.
- **Stage host path**: Linux defaults `PIES_JOB_RUNNER_HOST_STAGE_ROOT` to `${PWD}/data/stages`. On Windows Docker Desktop, run `install.ps1` once so it probes and writes the exact Linux-engine bind path automatically.

### 4.2 Optional Runtime Overrides (`backend/deploy/pies.toml`)

`backend/deploy/pies.toml` (mounted inside `backend` at `/app/deploy/pies.toml`) is the **sole authoritative source** of non-secret application defaults. To override slots or solver limits, mount a copy and point `PIES_DEPLOY_CONFIG_FILE` to it (missing files or invalid keys fail fast on startup with no silent fallback):

| Section | Key | Default | Engineering Meaning |
| :--- | :--- | ---: | :--- |
| `[worker]` | `compute_slots` | `2` | Max concurrent solver calculation slots |
| `[worker]` | `io_slots` | `2` | Max concurrent dataset/package IO slots (shared lease table) |
| `[worker]` | `build_slots` | `1` | Max concurrent background plugin image builds |
| `[session]` | `ttl_minutes` | `480` | Idle browser session lifetime (`480` min = 8 h; real actions renew, polling does not) |
| `[calculation]` | `time_limit_seconds` | `43200` | Initial `time_limit_seconds` default on new **Calc Config** forms (`43,200` s = 12 h) |
| `[solver]` | `max_timeout_seconds` | `172800` | Hard ceiling for single-solve timeout policies (`172,800` s = 48 h) |
| `[solver]` | `max_memory_mib` | `16384` | Approved memory declaration cap (`16,384` MiB = 16 GiB; not a hard worker reservation) |
| `[solver]` | `max_cpu_cores` | `8` | Max CPU cores a solver command may request (`8` cores) |

### 4.3 Build, Start & Verify Probes

```bash
docker compose up -d --build
```

After cold startup completes (2–5 min), verify liveness (`/api/healthz`) and full readiness (`/api/readyz`):

```bash
curl -fsS http://localhost:8080/api/healthz
curl -fsS http://localhost:8080/api/readyz
```

HTTP `200` with `"status": "ok"` (`db`, `storage`, and `job_runner` all `"ok"`) confirms the stack is ready.

---

## 5. First Sign-In, Password Change & Health Check

Open `http://localhost:8080` (or your configured port/domain) in a browser:

1. **①** Enter default administrator username **`admin`** and initial password **`pies-admin-initial`** (or your custom `PIES_DEFAULT_ADMIN_PASSWORD`; on first sign-in, pIES forces a password change and then requires signing in with the new password).
2. **②** Click **Sign in**.
3. **③** Use the footer controls to switch interface language (`中文 / EN`) or toggle light/dark mode at any time.

<figure class="pies-figure">
  <img src="/images/en/b04-01-login-page.png" alt="pIES Sign in screen showing callout 1 on Username and Password inputs, callout 2 on Sign in button, and callout 3 on language and theme switchers" />
  <figcaption>Figure 2: Signing in to pIES (① default admin credentials, ② Sign in button, ③ language and theme switchers).</figcaption>
</figure>

After signing in, open **Settings** from the top bar to confirm instance readiness:

1. **①** Review interface language and password settings in **Settings** (administrator accounts also see **Security settings** for self-registration, **Service health** showing status, object storage used, object count, and version, plus the **Audit Log** tab).
2. **②** Confirm the global top navigation bar (**Project Workspace / Extensions / Settings / Help Center**, plus **Accounts** for admins) loads cleanly and the built-in offline **Help Center** (`/help/`) is accessible.

<figure class="pies-figure">
  <img src="/images/en/b04-02-settings-health.png" alt="Settings screen showing callout 1 on Settings preference card and callout 2 on global navigation Project Workspace, Extensions, Settings, Help Center" />
  <figcaption>Figure 3: Verifying preferences and global navigation in Settings (① Settings panel, ② top navigation bar).</figcaption>
</figure>

---

## 6. Daily Operations, Moving Directories & Upgrading Official Plugins

### 6.1 Start, Stop & Logs

Run inside your deployment root (containing `docker-compose.yml` and `.env`):

- **Stop safely** (`./data` database & objects preserved): `docker compose down`
- **Fast restart** (seconds): `docker compose up -d`
- **Rebuild after code or `Dockerfile` changes**: `docker compose up -d --build`
- **Inspect status & logs**: `docker compose ps`, `docker compose logs -f backend job_runner`

### 6.2 Moving or Renaming the Installation Directory

`docker-compose.yml` pins `name: pies` so relocating the directory will not orphan containers or recreate bind mounts at old paths:

1. Stop containers in the current directory: `docker compose down`
2. Move or rename the repository folder (preserving `./data` and `.env`).
3. Update `PIES_JOB_RUNNER_HOST_STAGE_ROOT` in `.env` to the new path (or re-run `scripts/install.sh` / `scripts/install.ps1` to auto-sync `.env`), then run `docker compose up -d --build`. *(If legacy Compose project names exist, run `docker compose ls -a` and clean them up via `docker compose -p <old_name> down --remove-orphans`.)*

### 6.3 Important: Upgrading Official Plugins on Existing Instances

::: warning Rebuilding containers does NOT automatically overwrite installed official plugins
Official suite bootstrap runs once on initial deployment. Rebuilding images (`docker compose up -d --build`) on an already-initialized instance **never silently overwrites** existing official plugins in the local catalog, protecting existing member configurations.
:::

Drain all `queued` / `running` / `cancelling` tasks before upgrading (sealed historical evidence remains strictly read-only):

- **Online existing instance**: Upgrade directly inside **Extensions → Market & Installed** (e.g., to `ies.generator.highs_milp@1.3.1`).
- **Offline existing instance (extract & upload)**:
  1. Rebuild and start the new containers (`docker compose up -d --build`), then extract the bundled official plugin archive from `backend`:
     ```bash
     docker compose cp backend:/app/official-suite/ies.generator.highs_milp-1.3.1.algorithm.zip ./
     ```
  2. Upload the ZIP under **Extensions → My Creations / Drafts** (approve under **Extensions → Sources & Approval** if `local_upload_requires_approval` is enabled), and wait for the controlled build and `--network=none` self-test to pass.
  3. Confirm enabled status, then re-select `ies.generator.highs_milp@1.3.1` in each project's **Calc Config** and save before submitting new runs.

---

## 7. Team Security Baseline & Backup / Restore

### 7.1 5-Point Production Security Checklist

1. **Strong `PIES_SECRET_KEY`**: Set a unique high-entropy key (e.g., `openssl rand -hex 32`) in `.env`; never leave `dev-only-secret-change-me`.
2. **Replace all default passwords**: Change `pies-admin-initial` on first login and replace default DB credentials via `PIES_DB_PASSWORD` in `.env`.
3. **Terminate HTTPS via reverse proxy**: Place Nginx / Caddy / Traefik in front of `web` with TLS enabled and set `PIES_APP_URL` to your `https://` origin.
4. **Restrict internal ports**: Expose only the proxy or `web` (`${PIES_PORT:-8080}`); block external access to PostgreSQL (`5432`), Redis (`6379`), `backend` (`8000`), `job_runner` (`8090`), and `/var/run/docker.sock`.
5. **Schedule backups & test restores**: Monitor `./data` disk headroom and rehearse full restores prior to major upgrades.

### 7.2 Manual 3-Piece Backup & Restore Commands

::: info Upcoming v2.0.0 Backup Tool & Clean-Room Verification
The current UI does not expose a web backup button. A valid backup must capture all three authoritative assets: **① PostgreSQL database (`postgres`)**, **② managed object storage (`./data` excluding `postgres`, `stages`, and `redis`)**, and **③ `.env` plus any custom `pies.toml`**. The **`v2.0.0` roadmap** adds a single-host consistent backup, restore, and rollback CLI tool alongside final clean-room installation sign-off.
:::

<!-- TODO(v2.0.0): Add v2.0.0 single-host consistent backup/restore/rollback CLI instructions (V2-02) and clean-room fresh-install verification sign-off (V2-04) -->

Run all commands below from your pIES deployment root (where `docker-compose.yml` and `.env` live):

#### Backup (Stop writes or confirm no active tasks are running)

```bash
# 1. Create a timestamped backup directory
BACKUP_DIR="./backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"

# 2. Load database name and user from .env (defaults: pies / pies)
set -a; [ -f .env ] && . ./.env; set +a
DB_USER="${PIES_DB_USER:-pies}"
DB_NAME="${PIES_DB_NAME:-pies}"

# 3. Dump PostgreSQL in custom archive format
docker compose exec -T postgres pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$BACKUP_DIR/pies-db.dump"

# 4. Archive managed object storage (exclude ephemeral stages and rebuildable redis cache)
tar --exclude="./data/postgres" --exclude="./data/stages" --exclude="./data/redis" \
  -czf "$BACKUP_DIR/pies-data-objects.tar.gz" ./data

# 5. Copy .env and optional custom pies.toml
cp .env "$BACKUP_DIR/.env"
[ -f ./pies.toml ] && cp ./pies.toml "$BACKUP_DIR/pies.toml"
```

> For strict cold consistency, run `docker compose stop backend job_runner web` before dumping/archiving, then `docker compose start`.

#### Restore (Host migration or rollback)

```bash
BACKUP_DIR="./backups/<timestamp>"

# 1. Stop writers and ensure only postgres is running
docker compose stop web backend job_runner
docker compose up -d postgres
set -a; [ -f "$BACKUP_DIR/.env" ] && cp "$BACKUP_DIR/.env" .env && . ./.env; set +a
DB_USER="${PIES_DB_USER:-pies}"
DB_NAME="${PIES_DB_NAME:-pies}"

# 2. Restore managed object storage (keep a backup copy of current ./data first)
tar -xzf "$BACKUP_DIR/pies-data-objects.tar.gz" -C .

# 3. Recreate database and restore logical dump
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${DB_NAME}' AND pid <> pg_backend_pid();"
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS \"${DB_NAME}\";"
docker compose exec -T postgres psql -U "$DB_USER" -d postgres -c "CREATE DATABASE \"${DB_NAME}\" OWNER \"${DB_USER}\";"
cat "$BACKUP_DIR/pies-db.dump" | docker compose exec -T postgres pg_restore -U "$DB_USER" -d "$DB_NAME" --no-owner --no-privileges

# 4. Restart full stack and check readiness
docker compose up -d
curl -fsS "http://127.0.0.1:${PIES_PORT:-8080}/api/readyz"
```

> If restoring to a different directory path, update `PIES_JOB_RUNNER_HOST_STAGE_ROOT` in `.env` (or re-run the one-command installer to sync it).

---

## 8. Startup & Deployment Troubleshooting

### 8.1 Port `8080` Already in Use

- **Symptom**: `docker compose up` fails with `port is already allocated` on `8080`.
- **Fix**: Check occupying processes (`ss -tulpn | grep 8080` / `lsof -i :8080` on Linux/macOS; `netstat -ano | findstr 8080` on Windows) or switch pIES to another port such as `8081` via `--port 8081` / `-Port 8081`, or update `PIES_PORT=8081` and `PIES_APP_URL=http://localhost:8081` in `.env` and run `docker compose up -d`.

### 8.2 Docker Daemon Not Running or Permission Denied

- **Symptom**: `Cannot connect to the Docker daemon` or socket permission error.
- **Fix**: On Windows/macOS, launch **Docker Desktop** until **Engine running** appears (in Linux container mode). On Linux, run `sudo systemctl start docker`, and add your account to the `docker` group (`sudo usermod -aG docker $USER`, then sign out/in) or run with `sudo`.

### 8.3 Slow PyPI / Plugin Dependency Build Timeouts

- **Symptom**: Building plugins with `requirements.txt` stalls or ends in `build_failed`.
- **Fix**:
  - **Runtime plugin builds**: Open **Extensions → Sources & Approval** (admin only) and configure **`pip_index_url`** to point to a regional or private PyPI mirror (passed strictly via `--index-url <pip_index_url>`).
  - **Host image builds**: Configure a Docker registry mirror or HTTP proxy in Docker Desktop / `/etc/docker/daemon.json` before re-running `docker compose up -d --build`.

### 8.4 `/api/readyz` Troubleshooting Ladder (`Containers → healthz → readyz → Logs`)

1. **Container state**: `docker compose ps` — verify `postgres`, `redis`, `job_runner`, `backend`, and `web` are `healthy` and `plugin_base` exited `0`.
2. **Process liveness (`/api/healthz`)**: `curl -i http://localhost:8080/api/healthz` — confirms the API process is serving.
3. **Readiness probe (`/api/readyz`)**: `curl -i http://localhost:8080/api/readyz` — HTTP `503` pinpoints missing dependencies (`API-RZ-001` DB, `API-RZ-003` storage, `API-RZ-004` `job_runner`). During the first 2–5 minutes of cold start, `backend` is still building official suite plugins.
4. **Logs**: `docker compose logs --tail=100 backend job_runner postgres` — inspect exact startup diagnostics.

---

## Next Steps

- Complete a 5-minute starter calculation and Excel export: [**Quick Start: Your First Calculation**](/en/getting-started/quick-start)
- Build a 5-year PV + battery project from scratch: [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
- Look up setup, modeling, data, solver, and MCP solutions: [**Installation & Usage FAQ**](/en/faq/)
- Connect external AI assistants or author custom models/plugins: [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start) · [**Device Models & Plugins**](/en/developer/models-and-plugins)
- Review release sign-off gates: [**v2.0.0 Release Checklist**](/en/reference/v2-checklist)

