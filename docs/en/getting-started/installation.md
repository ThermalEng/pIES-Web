---
title: Installation & Deployment Guide
description: Practical single-host and team deployment guide for pIES v2.0.0—covering prerequisites, container architecture, one-command installers, manual Docker Compose setup, pies.toml defaults, pies-ops consistent backup/restore/upgrade/rollback, and troubleshooting.
---

# Installation & Deployment Guide

::: info Deployment Scope
This guide serves both **frontline energy engineers** (one-command local workstation setup) and **IT / DevOps deployers** (team intranet Docker Compose deployment). Every runtime, solver, and plugin sandbox runs inside containers—**no host Python, Node.js, PostgreSQL, or solver license installation is required**.
:::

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

---

## 3. Method 1: One-Command Install (Recommended)

On a fresh download, the one-command installers **prompt you interactively to choose which version to install**:
- **`[1]` Stable (recommended, default on Enter)**: Dynamically resolves the latest official Release tag (queries GitHub `/releases/latest` first in `global` mode or Gitee API first in `cn` mode, with automatic cross-host failover and offline fallback to `v2.0.0`).
- **`[2]` Latest**: Pulls the latest source code directly from the `master` branch.

You can also preselect non-interactively via `PIES_CHANNEL=stable|latest` or `--channel stable|latest` (`-Channel stable|latest` on Windows), or pin any specific version/branch via `--tag <ver>` / `--branch <name>` (`-Tag <ver>` / `-Branch <name>` on Windows). Running inside an already extracted/cloned pIES folder reuses the local directory without re-downloading, and non-interactive sessions (CI, redirected stdout) default safely to Stable. The installer then verifies Docker & Compose v2, clones or downloads the archive (even if `git` is absent), generates strong random secrets in `.env`, probes host mount paths, builds containers, and polls `/api/readyz` until official plugins finish bootstrapping.

**Version precedence**: **`--tag` / `-Tag` &gt; `--branch` / `-Branch` &gt; `PIES_TAG` / `PIES_REF` &gt; `PIES_BRANCH` &gt; `--channel` / `-Channel` / `PIES_CHANNEL` &gt; interactive prompt (defaults to Stable latest release when non-interactive)**.

**Port precedence**: **CLI flag (`--port` / `-Port`) &gt; `PIES_PORT` env var &gt; existing `.env` `PIES_PORT` &gt; default `8080`**.

**Regional mirror selection**: Users in China Mainland can pass `PIES_MIRROR=cn` (or `--mirror cn` / `-Mirror cn`) to configure domestic repository and package mirrors in `.env` **without modifying host-global Docker settings** or altering `--network=none` plugin sandbox isolation. Both profiles share the same official community market:

| Resource | International (`PIES_MIRROR=global`, default) | China Mainland (`PIES_MIRROR=cn`) | Override Env Var |
| :--- | :--- | :--- | :--- |
| Source repository | GitHub (`github.com/ThermalEng/pIES`) | Gitee (`gitee.com/ThermalEng/pIES`) | `PIES_REPO_URL` / `PIES_ARCHIVE_BASE` |
| Docker base images | Docker Hub official | `docker.m.daocloud.io/library/` | `PIES_DOCKER_REGISTRY` (fallback: `docker.1ms.run/library/`) |
| Python packages (incl. plugin deps) | PyPI official | Tsinghua TUNA PyPI mirror | `PIES_PIP_INDEX_URL` |
| Node.js packages | npm official | `registry.npmmirror.com` | `PIES_NPM_REGISTRY` |
| Debian packages | `deb.debian.org` | Tsinghua TUNA Debian mirror | `PIES_DEBIAN_MIRROR` |
| Community market & submission API | Unified: `market.pies.maopao.fun` / `api.pies.maopao.fun` | Unified: `market.pies.maopao.fun` / `api.pies.maopao.fun` | Configurable in **Extensions → Sources & Approval** |

::: tip Automatic Mirror Failover
Unless you explicitly override `PIES_REPO_URL` or `PIES_DOCKER_REGISTRY`, the installer includes two built-in failover layers: if the primary source clone/archive fails, it automatically retries the opposite host (GitHub ↔ Gitee); before `docker compose up --build`, it probes the Docker base registry via a lightweight pull and automatically falls back across `docker.m.daocloud.io/library/`, `docker.1ms.run/library/`, and Docker Hub official (and automatically enables CN PyPI / npm / Debian mirrors if `global` mode had to fall back to a China Docker mirror), persisting the working selection into `.env`.
:::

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
   - **PowerShell with flags** (supports `-Mirror cn|global`, `-Channel stable|latest`, `-Port`, `-InstallDir`, `-Tag`, `-Branch`, `-NoBrowser`, `-NoWait`, `-RepoUrl`):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1 -Channel stable -Port 8081 -InstallDir .\pIES -NoBrowser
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

2. **Local repository execution** (supports `--mirror cn|global`, `--channel stable|latest`, `--port`, `--dir`, `--tag`, `--branch`, `--no-wait`, `--repo`):

```bash
bash scripts/install.sh --channel stable --port 8081 --dir ./pIES --no-wait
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

`backend/deploy/pies.toml` (mounted inside `backend` at `/app/deploy/pies.toml`) holds the **default runtime settings** for non-secret application parameters. To override slots or solver limits, mount a copy and point `PIES_DEPLOY_CONFIG_FILE` to it (missing files or invalid keys fail fast on startup):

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
  <img src="/images/en-v2/b04-01-login-page.png" alt="pIES Sign in screen showing callout 1 on Username and Password inputs, callout 2 on Sign in button, and callout 3 on language and theme switchers" />
  <figcaption>Figure 2: Signing in to pIES (① default admin credentials, ② Sign in button, ③ language and theme switchers).</figcaption>
</figure>

After signing in, open **Settings** from the top bar to confirm instance readiness:

1. **①** Review interface language and password settings in **Settings** (administrator accounts also see **Security settings** for self-registration, **Service health** showing status, object storage used, object count, and version, plus the **Audit Log** tab).
2. **②** Confirm the global top navigation bar (**Project Workspace / Extensions / Settings / Help Center**, plus **Accounts** for admins) loads cleanly and the built-in offline **Help Center** (`/help/`) is accessible.

<figure class="pies-figure">
  <img src="/images/en-v2/b04-02-settings-health.png" alt="Settings screen showing callout 1 on Settings preference card and callout 2 on global navigation Project Workspace, Extensions, Settings, Help Center" />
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

### 6.3 Upgrading Official Plugins & `v2.0.0` Startup Incremental Convergence

::: info Incremental Official Suite Convergence in `v2.0.0`
Starting with `v2.0.0`, when upgrading and restarting the backend container, startup automatically compares declared `(version/revision, compatibility.pies)` metadata in `/app/official-suite/manifest.json`—installing newly added official artifacts and refreshing changed active built-in artifacts while enforcing three invariants: it **never resurrects** admin-disabled official artifacts, **never overwrites** non-built-in local/market replacements, and **preserves per-user** enablement preferences. Administrators can inspect sync status read-only under `official_suite` on `GET /api/admin/health` (see [Chapter 7](/en/user-guide/administration-and-troubleshooting)).
:::

Drain all `queued` / `running` / `cancelling` tasks before upgrading (sealed historical evidence remains strictly read-only):

- **Recommended one-command upgrade**: Run `bash scripts/pies-ops.sh upgrade --tag v2.0.0 --auto-rollback` (or `pies-ops.ps1 upgrade -Tag v2.0.0 -AutoRollback` on Windows); see [Section 7.2](#backup-restore-ops) below.
- **Online existing instance**: Upgrade directly inside **Extensions → Market & Installed** (e.g., to `ies.generator.highs_milp@1.3.1`).
- **Offline manual upload fallback (extract & upload)**:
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

### 7.2 Consistent One-Command Backup, Verify, Restore, Upgrade & Rollback (`pies-ops`) {#backup-restore-ops}

`v2.0.0` ships a cross-platform single-node operations CLI: **`scripts/pies-ops.sh`** (Linux / macOS, compatible with macOS default Bash 3.2) and **`scripts/pies-ops.ps1`** (Windows PowerShell 5.1 / 7+). It requires **zero host Python or `psql` binaries**—only Docker, Docker Compose v2, and built-in `tar`.

Both platforms produce **100% interoperable `ies.ops-backup@1.0.0` archives** containing `manifest.json`, PostgreSQL custom dump `db.dump` (`pg_dump -Fc`), managed object archive `objects.tar.gz`, `.env` (plus optional `--deploy-config` / `-DeployConfig` custom `pies.toml`), and a companion `.sha256` checksum file (automatically excluding rebuildable `./data/stages` and `./data/redis`).

#### Subcommands & Operational Boundaries

| Subcommand | Core Action | Consistency &amp; Safety Guarantee |
| :--- | :--- | :--- |
| **`backup`** | Pauses `web` + `backend` writers, exports a consistent archive, restarts services, and verifies `/api/readyz` | Supports `--keep N` / `-Keep N` retention rotation |
| **`verify`** | Read-only check of outer `.sha256`, `manifest.json` contract, `objects.tar.gz`, and `pg_restore --list` | Zero downtime and zero mutation |
| **`restore`** | Verifies archive, restores `.env` if needed, captures a `pre-restore` safety backup, and restores DB + objects | Wraps DB reset and `pg_restore` in a **single PostgreSQL transaction (`--single-transaction`)**; failures roll back intact |
| **`upgrade`** | Tags current app + ready plugin images (`pies-rollback-*`), runs a paused backup, pulls target tag/branch, rebuilds, and checks `/api/readyz` | Keeps writers paused across cutover; optional `--auto-rollback` / `-AutoRollback` |
| **`rollback`** | Reads the latest `upgrade` record, switches back to the prior commit, reuses `pies-rollback-*` app + plugin images, and restores the pre-upgrade archive | Prevents `FutureMigrationError` from rolling back images alone against a migrated DB |

::: warning Rollback vs. Standalone Restore Boundary
- **`pies-ops rollback`** undoes the most recent `pies-ops upgrade` by switching back matched application and ready plugin images (`pies-rollback-*` tags) while keeping existing `.env` intact by default;
- **`pies-ops restore`** restores only the database, `/data/objects`, and optional config (overwriting `.env` only when `--restore-env` / `-RestoreEnv` is passed)—it **does not switch application or plugin images**. When running standalone `restore` across versions, switch back to matching application and plugin images separately first.
:::

#### Linux / macOS (`scripts/pies-ops.sh`)

```bash
# 1. Consistent backup (keep latest 7 archives)
bash scripts/pies-ops.sh backup --keep 7

# 2. Read-only integrity verification
bash scripts/pies-ops.sh verify backups/pies-backup-<timestamp>-<version>.tar.gz

# 3. Consistent restore (add --restore-env to overwrite .env; --deploy-config for custom pies.toml)
bash scripts/pies-ops.sh restore backups/pies-backup-<timestamp>-<version>.tar.gz

# 4. Upgrade to a release tag (e.g., v2.0.0) and one-command rollback
bash scripts/pies-ops.sh upgrade --tag v2.0.0 --auto-rollback
bash scripts/pies-ops.sh rollback --yes
```

#### Windows (`scripts/pies-ops.ps1`)

```powershell
# 1. Consistent backup (keep latest 7 archives)
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 backup -Keep 7

# 2. Read-only integrity verification
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 verify -Archive .\backups\pies-backup-<timestamp>-<version>.tar.gz

# 3. Consistent restore (add -RestoreEnv to overwrite .env; -DeployConfig for custom pies.toml)
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 restore -Archive .\backups\pies-backup-<timestamp>-<version>.tar.gz

# 4. Upgrade to a release tag (e.g., v2.0.0) and one-command rollback
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 upgrade -Tag v2.0.0 -AutoRollback
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 rollback -Yes
```

> If restoring to a different directory path, update `PIES_JOB_RUNNER_HOST_STAGE_ROOT` in `.env` (or re-run the one-command installer to sync it). See [**Public Contract Compatibility &amp; Data Migration Policy**](/en/developer/compatibility-and-migration) for downgrade guards and migration retirement rules.

<details>
<summary>Secondary Fallback: Manual 3-Piece Backup &amp; Restore Commands</summary>

When `pies-ops` cannot be used in an emergency environment, back up all three authoritative items manually from the deployment root: **① PostgreSQL (`pg_dump`)**, **② `./data` managed objects (excluding `postgres`, `stages`, `redis`)**, and **③ `.env` plus any custom `pies.toml`**:

```bash
# Manual backup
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
# Manual restore (stop writers and keep a copy of existing ./data first)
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
curl -fsS "http://127.0.0.1:${PIES_PORT:-8080}/api/readyz"
```

</details>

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

