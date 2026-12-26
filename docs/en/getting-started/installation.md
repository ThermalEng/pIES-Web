---
title: Installation & Deployment Guide
description: Practical pIES installation and operations guide covering one-command prebuilt image setup with built-in Docker guidance (GHCR/Docker Hub and China TCR/ACR), hardware sizing, first sign-in, upgrades, backup/rollback, and server deployment.
---

# Installation & Deployment Guide

::: info Reading Guide
This guide is structured for both **frontline energy engineers** (one-command local install) and **IT / DevOps operators** (shared B/S team server deployment). pIES supports single-machine local deployment and is recommended for team users as a shared browser-based (B/S) deployment on your own server. All runtimes, databases, and solvers run inside Docker—**no host Python, Node.js, PostgreSQL, or solver setup is required**.
:::

---

## 1. One-Command Install (Recommended)

**Ready out of the box**: The one-click installer includes built-in **Docker (with Compose v2)** detection and guided setup—if Docker is missing or stopped, confirm the interactive prompt to install or launch it automatically; existing Docker environments proceed immediately with zero extra prompts. By default, pIES pulls prebuilt multi-arch images (`linux/amd64` / `linux/arm64`) with zero local compilation and no `git` required—typically ready in **30–60 seconds**.

- **Registry mirrors**: **International** pulls from GitHub GHCR with automatic Docker Hub fallback; **China Mainland** pulls from Tencent Cloud TCR with automatic Alibaba Cloud ACR fallback. Both connect to the same community market.
- **Custom port**: Defaults to `8080`. To use another port (e.g., `8081`), prepend `$env:PIES_PORT="8081";` on Windows or `PIES_PORT=8081` before `bash` on Linux / macOS.

### Windows (PowerShell)

Open **PowerShell** (`Win + X`) and run the command for your region (your browser opens automatically once ready):

::: code-group
```powershell [International (GHCR primary / Docker Hub fallback)]
(irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```

```powershell [China Mainland (Tencent TCR primary / Alibaba ACR fallback)]
$env:PIES_MIRROR="cn"; (irm https://pies.maopao.fun/scripts/install.ps1).TrimStart([char]0xFEFF) | iex
```
:::

### Linux / macOS (Terminal)

Open a terminal and run (installs into `./pIES` by default):

::: code-group
```bash [International (GHCR primary / Docker Hub fallback)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | bash
```

```bash [China Mainland (Tencent TCR primary / Alibaba ACR fallback)]
curl -fsSL https://pies.maopao.fun/scripts/install.sh | PIES_MIRROR=cn bash
```
:::

<details>
<summary>Developer Option: Local Source Build (for code contributors)</summary>

Clone or unzip this repository first, then run from the repository root:

- **Windows**: Double-click `scripts\install.bat`, or run in PowerShell:
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1 -Source
  ```
- **Linux / macOS**:
  ```bash
  bash scripts/install.sh --source
  ```

Source builds compile images and official plugins locally on first launch (~2–5 minutes) and cannot use in-app one-click upgrades.

</details>

<details>
<summary>Need to Install Docker Manually? (Only if automatic setup is restricted)</summary>

The one-click installer automatically detects and guides Docker setup (`winget` on Windows, Homebrew on macOS, `get.docker.com` or `linuxmirrors.cn/docker.sh` on Linux). If corporate policy or an offline environment requires manual installation, refer to the official guides:

- **Windows**: [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/) (first-time setup may require WSL 2 / virtualization and a reboot)
- **macOS**: [Install Docker Desktop on macOS](https://docs.docker.com/desktop/setup/install/mac-install/)
- **Linux**: [Install Docker Engine on Linux](https://docs.docker.com/engine/install/)

</details>

---

## 2. Hardware Recommendations

| Workload Profile | Recommended CPU | Recommended RAM | Available Disk |
| :--- | :---: | :---: | :---: |
| **1-Year Demos & Quick Evaluation**<br />(e.g., `campus-pv-gas.zip`, `campus-heat-pump.zip`) | 4+ cores | **8 GB+** | 20 GB+ |
| **10–25 Year Planning & Team Sharing**<br />(e.g., 87,648-step co-optimization) | 8+ cores | **16 GB+** | 40 GB+ SSD |

> **Windows Memory Note**: On Windows Docker Desktop (WSL 2 backend), make sure `%UserProfile%\.wslconfig` grants enough RAM for large multi-year runs.

---

## 3. First Sign-In & Daily Commands

### 3.1 First Sign-In & Password Change

Once ready, open `http://localhost:8080` (or your custom port):

1. **①** Sign in with default username **`admin`** and initial password **`pies-admin-initial`** (you will be prompted to set a new password and sign in again).
2. **②** Click **Sign in**.
3. **③** Use the footer controls to switch language (`中文 / EN`) or light/dark theme anytime.

<figure class="pies-figure">
  <img src="/images/en-v2/b04-01-login-page.png" alt="pIES Sign in screen showing callout 1 on Username and Password inputs, callout 2 on Sign in button, and callout 3 on language and theme switchers" />
  <figcaption>Figure 1: Signing in to pIES (① default admin credentials, ② Sign in button, ③ language and theme switchers).</figcaption>
</figure>

After signing in, check **Settings** in the top bar for language, security settings, and **Service health**, and confirm the global navigation (**Project Workspace / Extensions / Settings / Help Center**, plus **Accounts** for admins) and offline **Help Center** (`/help/`) load cleanly.

<figure class="pies-figure">
  <img src="/images/en-v2/b04-02-settings-health.png" alt="Settings screen showing callout 1 on Settings preference card and callout 2 on global navigation Project Workspace, Extensions, Settings, Help Center" />
  <figcaption>Figure 2: Verifying preferences and global navigation in Settings (① Settings panel, ② top navigation bar).</figcaption>
</figure>

### 3.2 Daily Stop / Start & Moving Folders

Run inside your `pIES` installation folder:

- **Stop safely** (projects and data stay intact in `./data`): `docker compose down`
- **Start again** (takes seconds): `docker compose up -d`
- **Inspect status & logs**: `docker compose ps`, `docker compose logs -f backend`

To move or rename the installation folder: run `docker compose down` first, move the folder along with `./data` and `.env`, re-run the install command in the new folder (or update the path in `.env`), then run `docker compose up -d`.

---

## 4. Upgrade, Backup & Rollback {#backup-restore-ops}

Before upgrading, ensure no calculation tasks are actively running (historical sealed evidence remains strictly read-only).

### 4.1 Upgrade to the Latest Release

- **Option 1 — In-app one-click upgrade (recommended)**: When a new release is available, administrators see a top-bar notification and can upgrade under **Settings → System Version & Updates** (with automatic backup and rollback on failure).
- **Option 2 — CLI upgrade (run inside `pIES`)**:

::: code-group
```bash [Linux / macOS]
bash scripts/pies-ops.sh upgrade --tag latest --auto-rollback
```

```powershell [Windows (PowerShell)]
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 upgrade -Tag latest -AutoRollback
```
:::

> **Note**: For developer source builds, run `bash scripts/pies-ops.sh upgrade --branch master --auto-rollback` (`-Branch master -AutoRollback` on Windows) or `git pull && docker compose up -d --build`.

### 4.2 Rollback

To restore the previous software version and pre-upgrade snapshot, run inside `pIES`:

::: code-group
```bash [Linux / macOS]
bash scripts/pies-ops.sh rollback
```

```powershell [Windows (PowerShell)]
powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 rollback
```
:::

### 4.3 Consistent Backup, Verify & Restore

`scripts/pies-ops.sh` (Linux / macOS) and `scripts/pies-ops.ps1` (Windows) briefly pause write services so PostgreSQL and object storage are captured in sync as portable `.tar.gz` archives:

| Action | Linux / macOS | Windows (PowerShell) |
| :--- | :--- | :--- |
| **Backup** | `bash scripts/pies-ops.sh backup --keep 7` | `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 backup -Keep 7` |
| **Verify** | `bash scripts/pies-ops.sh verify backups/<archive>.tar.gz` | `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 verify -Archive .\backups\<archive>.tar.gz` |
| **Restore** | `bash scripts/pies-ops.sh restore backups/<archive>.tar.gz` | `powershell -ExecutionPolicy Bypass -File .\scripts\pies-ops.ps1 restore -Archive .\backups\<archive>.tar.gz` |

::: warning `rollback` vs. `restore`
- **`rollback`** undoes the most recent `upgrade`, switching back both the container images and the pre-upgrade data snapshot.
- **`restore`** restores only the database and object storage without switching software versions (add `--restore-env` / `-RestoreEnv` to also overwrite `.env`). See [**Public Contract Compatibility &amp; Data Migration Policy**](/en/developer/compatibility-and-migration) for full compatibility rules.
:::

<details>
<summary>Emergency Fallback: Manual Backup &amp; Restore Commands</summary>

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
# Manual restore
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

## 5. Server & Team Manual Deployment (IT / Ops)

When hosting pIES on a shared server behind a domain and reverse proxy, check the following:

### 5.1 Production Security Baseline

1. **Change default admin password**: Rotate `admin`'s initial password immediately upon first sign-in.
2. **Use strong secrets**: Ensure `PIES_SECRET_KEY` and `PIES_DB_PASSWORD` in `.env` are unique strong random values and never commit `.env`.
3. **Enable HTTPS via reverse proxy**: Terminate TLS at Nginx / Caddy / Traefik and set `PIES_APP_URL` in `.env` to your public URL (e.g., `https://pies.example.com`).
4. **Restrict internal ports**: Expose only your reverse proxy or web port (default `8080`); block external access to PostgreSQL (`5432`) and Redis (`6379`).
5. **Schedule backups**: Run `pies-ops backup` regularly for `./data` and `.env`.

### 5.2 Manual `.env` & Optional Runtime Settings (`pies.toml`)

Minimum `.env` template when configuring manually:

```dotenv
PIES_PORT=8080
PIES_APP_URL=http://localhost:8080
PIES_SECRET_KEY=<64-char-hex-secret>
PIES_DB_NAME=pies
PIES_DB_USER=pies
PIES_DB_PASSWORD=<strong-db-password>
PIES_DEFAULT_ADMIN_PASSWORD=pies-admin-initial
```

To customize solver slots or limits, mount a copy of `backend/deploy/pies.toml` via `PIES_DEPLOY_CONFIG_FILE`:

| Section | Key | Default | Meaning |
| :--- | :--- | ---: | :--- |
| `[worker]` | `compute_slots` | `2` | Max concurrent solver tasks |
| `[worker]` | `io_slots` | `2` | Max concurrent import/export IO tasks |
| `[worker]` | `build_slots` | `1` | Max concurrent plugin image builds |
| `[session]` | `ttl_minutes` | `480` | Idle browser session lifetime (minutes) |
| `[calculation]` | `time_limit_seconds` | `43200` | Default solver time limit on new configs (seconds) |
| `[solver]` | `max_timeout_seconds` | `172800` | Maximum allowed solve timeout (seconds) |
| `[solver]` | `max_memory_mib` | `16384` | Max declared memory cap per solve (MiB) |
| `[solver]` | `max_cpu_cores` | `8` | Max declared CPU cores per solve |

<details>
<summary>Architecture Reference: Single-Host Container Topology</summary>

<figure class="pies-figure">
  <img src="/images/diagrams/b04-deploy-architecture-en.svg" alt="pIES single-host Docker Compose deployment architecture" />
  <figcaption>Figure 3: pIES container stack, network-isolated compute sandboxes, and backup scope.</figcaption>
</figure>

- `web`: Nginx static UI, offline Help Center (`/help/`), and reverse proxy (`${PIES_PORT:-8080}:80`);
- `backend`: Control plane API and task scheduler (no Docker socket access);
- `job_runner`: Container broker launching `--network=none` ephemeral containers for plugin builds and solver runs;
- `postgres` / `redis`: Authoritative database (`./data/postgres`, must back up) and rebuildable cache (`./data/redis`).

</details>

---

## 6. Startup Troubleshooting

### 6.1 Port `8080` Already in Use

Re-run the installer with another port (`$env:PIES_PORT="8081";` on Windows or `PIES_PORT=8081` before `bash` on Linux/macOS), or update `PIES_PORT=8081` and `PIES_APP_URL=http://localhost:8081` in `.env` and run `docker compose up -d`.

### 6.2 Docker Not Running or Permission Denied

- **Windows / macOS**: Start **Docker Desktop** and wait for **Engine running** (keep **Linux container mode** on Windows).
- **Linux**: Run `sudo systemctl start docker`; if permission is denied, add your account to the `docker` group (`sudo usermod -aG docker $USER`, then re-login) or run with `sudo`.

### 6.3 Web UI Unreachable or Readiness Check Failing

Inside your `pIES` folder, check step by step:

1. Container status: `docker compose ps`
2. Readiness probe: `curl -i http://localhost:8080/api/readyz` (`200` means ready)
3. Logs: `docker compose logs --tail=100 backend job_runner postgres`
4. To configure a custom or private PyPI mirror for third-party plugin dependencies, set `pip_index_url` under **Extensions → Sources &amp; Approval**.

---

## Next Steps

- Complete a 5-minute starter calculation and Excel export: [**Quick Start: Your First Calculation**](/en/getting-started/quick-start)
- Build a 5-year PV + battery project from scratch: [**Build a Project from Scratch**](/en/getting-started/build-from-scratch)
- Browse modeling, data, and solver solutions: [**Installation &amp; Usage FAQ**](/en/faq/)
- Connect external AI assistants or author custom models/plugins: [**MCP Quick Start**](/en/ai-mcp/mcp-quick-start) · [**Device Models &amp; Plugins**](/en/developer/models-and-plugins)
