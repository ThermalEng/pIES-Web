/**
 * Pure-frontend Demo API interceptor for demo.pies.maopao.fun.
 *
 * Intercepts all `/api/*` requests made by the authentic pIES frontend and serves
 * precomputed, anonymized fixtures bundled under `/demo-fixtures/`.
 * Zero live backend calls, zero real solver execution.
 */

const DEMO_USER = 'demo'
const DEMO_PASS = 'pies-demo-2026'
const DEMO_AUTH_KEY = 'pies.demo.authed'

interface DemoExcelEntry {
  object_id: number
  file_name: string
  url: string
  task_id?: number
}

interface DemoProjectFixture {
  detail: unknown
  versions: { versions: Record<string, unknown>[] }
  datasets: unknown
  datasetDetails: Record<string, unknown>
  datasetProfiles: Record<string, unknown>
  datasetRegeneration: unknown
  financeProfile: unknown
  financeOverrides: unknown
  effectiveFinance: unknown
  planningConfig: unknown
  config: unknown
  validation: unknown
  tasks: { items: Record<string, unknown>[]; next_cursor: string | null }
  taskDetails: Record<string, unknown>
  taskInputs: Record<string, unknown>
  taskResults: Record<string, unknown>
  excelFiles?: Record<string, DemoExcelEntry>
  pluginCompatibility?: unknown
}

interface DemoBundle {
  user: Record<string, unknown>
  deploymentDefaults: unknown
  deploymentSemantics: unknown
  financeProfiles: unknown
  ecosystemSettings: unknown
  stageCatalog: unknown
  artifacts: { items: Record<string, unknown>[] }
  artifactDetails: Record<string, unknown>
  marketIndex?: {
    items: Record<string, unknown>[]
    generated_at: string
    market_index_url: string
  }
  datasetTemplates?: Record<string, string>
  projectsResponse: { projects: Record<string, unknown>[] }
  projects: Record<string, DemoProjectFixture>
}

interface HourlyFixture {
  rows: number
  series: Record<string, number[]>
}

let bundlePromise: Promise<DemoBundle> | null = null
const hourlyCache = new Map<string, Promise<HourlyFixture | null>>()

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

function errorEnvelope(status: number, code: string, messageKey: string): Response {
  return jsonRes(
    {
      error: {
        code,
        message_key: messageKey,
        severity: 'error',
        blocking: true,
        params: {},
        location: null,
        fix_hint_key: null,
        ref_ids: [],
      },
    },
    status,
  )
}

function isAuthed(): boolean {
  try {
    return window.localStorage.getItem(DEMO_AUTH_KEY) === '1'
  } catch {
    return false
  }
}

function setAuthed(val: boolean): void {
  try {
    if (val) {
      window.localStorage.setItem(DEMO_AUTH_KEY, '1')
      window.localStorage.setItem('pies.session', '1')
    } else {
      window.localStorage.removeItem(DEMO_AUTH_KEY)
      window.localStorage.removeItem('pies.session')
    }
  } catch {
    // ignore storage errors in restricted browsing modes
  }
}

export function installDemoFetch(): void {
  const realFetch = window.fetch.bind(window)

  const loadBundle = (): Promise<DemoBundle> => {
    if (!bundlePromise) {
      bundlePromise = realFetch('/demo-fixtures/bundle-v2.0.0-r4.json').then((r) => {
        if (!r.ok) throw new Error('Failed to load demo bundle')
        return r.json() as Promise<DemoBundle>
      })
    }
    return bundlePromise
  }

  const loadHourly = (pid: string, tid: string): Promise<HourlyFixture | null> => {
    const key = `${pid}_${tid}`
    let p = hourlyCache.get(key)
    if (!p) {
      p = realFetch(`/demo-fixtures/hourly/${key}.json`)
        .then((r) => (r.ok ? (r.json() as Promise<HourlyFixture>) : null))
        .catch(() => null)
      hourlyCache.set(key, p)
    }
    return p
  }

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url
    const urlObj = new URL(rawUrl, window.location.origin)
    if (!urlObj.pathname.startsWith('/api/')) {
      return realFetch(input, init)
    }

    const path = urlObj.pathname.slice(4) // strip '/api'
    const method = (
      init?.method ||
      (typeof input !== 'string' && !(input instanceof URL) ? input.method : 'GET') ||
      'GET'
    ).toUpperCase()
    const params = urlObj.searchParams

    // ── Public endpoints ────────────────────────────────────────────────
    if (path === '/healthz') {
      return jsonRes({ status: 'ok', service: 'pies-demo', version: '2.0.0-demo' })
    }
    if (path === '/auth/public-settings') {
      return jsonRes({ registration_enabled: false })
    }
    if (path === '/auth/login' && method === 'POST') {
      let body: { username?: string; password?: string } = {}
      try {
        body = JSON.parse(String(init?.body ?? '{}'))
      } catch {
        body = {}
      }
      if ((body.username || '').trim() === DEMO_USER && body.password === DEMO_PASS) {
        setAuthed(true)
        const bundle = await loadBundle()
        return jsonRes({
          token: 'demo-session-token',
          token_type: 'bearer',
          user: bundle.user,
        })
      }
      return errorEnvelope(401, 'AUTH-INVALID', 'ies.diag.auth.invalid_credentials')
    }
    if (path === '/auth/logout' && method === 'POST') {
      setAuthed(false)
      return jsonRes({ ok: true })
    }

    // ── Auth gate ───────────────────────────────────────────────────────
    if (!isAuthed()) {
      return errorEnvelope(401, 'AUTH-REQUIRED', 'ies.diag.auth.required')
    }

    const bundle = await loadBundle()

    if (path === '/auth/me' && method === 'GET') {
      return jsonRes(bundle.user)
    }
    if (path === '/auth/refresh' && method === 'POST') {
      return jsonRes({ ok: true, expires_at: new Date(Date.now() + 8 * 3600_000).toISOString() })
    }
    if (path === '/auth/mcp-tokens' && method === 'GET') {
      return jsonRes({ items: [], total: 0 })
    }
    if (path === '/admin/system/update-status' && method === 'GET') {
      return jsonRes({
        current_version: '2.0.0-demo',
        latest_version: null,
        latest_tag: null,
        update_available: false,
        release_created_at: null,
        changelog_url: 'https://github.com/ThermalEng/pIES/releases',
        mirror: 'intl',
        image_prefix: '',
        infra_prefix: '',
        available_registries: [],
        deployment_mode: 'image',
        auto_upgrade_enabled: false,
        can_auto_upgrade: false,
        compose_schema_compatible: true,
        local_compose_schema: 1,
        target_compose_schema: 1,
        min_upgrade_from: '2.0.0',
        min_upgrade_satisfied: true,
        active_tasks_count: 0,
        registry_reachable: false,
        registry_error: null,
        checked_at: new Date().toISOString(),
        upgrade_job: { status: 'idle' },
      })
    }

    // ── Dataset templates ───────────────────────────────────────────────
    if (path === '/datasets/template' && method === 'GET') {
      const kind = params.get('kind') || 'device'
      const resKey = `${params.get('resolution') || '1h'}_${kind}`
      const csv =
        bundle.datasetTemplates?.[resKey] ??
        bundle.datasetTemplates?.[`1h_${kind}`] ??
        'step,value\n0,0\n'
      return new Response(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="pies_template_${kind}.csv"`,
        },
      })
    }

    // ── Deployment & global catalogs ────────────────────────────────────
    if (path === '/deployment/defaults' && method === 'GET') {
      return jsonRes(bundle.deploymentDefaults)
    }
    if (path === '/deployment/semantics' && method === 'GET') {
      return jsonRes(bundle.deploymentSemantics)
    }
    if (path === '/finance-profiles' && method === 'GET') {
      return jsonRes(bundle.financeProfiles)
    }
    if (path === '/ecosystem/settings' && method === 'GET') {
      return jsonRes(bundle.ecosystemSettings)
    }
    if (path === '/ecosystem/stage-catalog' && method === 'GET') {
      return jsonRes(bundle.stageCatalog)
    }
    if (path === '/ecosystem/artifacts' && method === 'GET') {
      let items = [...(bundle.artifacts?.items ?? [])]
      const kind = params.get('kind')
      const q = (params.get('q') || '').trim().toLowerCase()
      const inPalette = params.get('in_palette')
      const pinned = params.get('pinned')
      const carrier = params.get('carrier')
      const category = params.get('category')
      const tier = params.get('tier')
      const assetOrigin = params.get('asset_origin')
      const hasEconomics = params.get('has_economics')
      if (kind) items = items.filter((a) => a.kind === kind)
      if (inPalette === 'true') items = items.filter((a) => a.in_palette === true)
      if (pinned === 'true') items = items.filter((a) => a.pinned === true)
      if (carrier) {
        items = items.filter((a) => {
          const meta = (a.metadata ?? {}) as Record<string, unknown>
          const summary = (meta.device_summary ?? {}) as Record<string, unknown>
          const carriers = ((summary.carriers ?? meta.carriers ?? []) as string[])
          return carriers.includes(carrier)
        })
      }
      if (category) {
        items = items.filter((a) => {
          const meta = (a.metadata ?? {}) as Record<string, unknown>
          const summary = (meta.device_summary ?? {}) as Record<string, unknown>
          return (meta.category ?? summary.category) === category
        })
      }
      if (tier) {
        items = items.filter((a) => {
          const meta = (a.metadata ?? {}) as Record<string, unknown>
          const summary = (meta.device_summary ?? {}) as Record<string, unknown>
          return (meta.tier ?? summary.tier) === tier
        })
      }
      if (assetOrigin) {
        items = items.filter((a) => {
          const meta = (a.metadata ?? {}) as Record<string, unknown>
          const summary = (meta.device_summary ?? {}) as Record<string, unknown>
          return (meta.asset_origin ?? summary.asset_origin) === assetOrigin
        })
      }
      if (hasEconomics === 'true' || hasEconomics === 'false') {
        const want = hasEconomics === 'true'
        items = items.filter((a) => {
          const meta = (a.metadata ?? {}) as Record<string, unknown>
          const summary = (meta.device_summary ?? {}) as Record<string, unknown>
          return Boolean(meta.has_economics ?? summary.has_economics) === want
        })
      }
      if (q) {
        items = items.filter((a) => JSON.stringify(a).toLowerCase().includes(q))
      }
      return jsonRes({ items })
    }
    const artDetailMatch = /^\/ecosystem\/artifacts\/(\d+)\/detail$/.exec(path)
    if (artDetailMatch && method === 'GET') {
      const detail = bundle.artifactDetails[artDetailMatch[1]]
      return detail ? jsonRes(detail) : errorEnvelope(404, 'ECO-NF', 'ies.error.route_not_found')
    }
    if (path === '/ecosystem/market/index' && method === 'GET') {
      return jsonRes(
        bundle.marketIndex ?? {
          items: [],
          generated_at: new Date().toISOString(),
          market_index_url: 'https://market.pies.maopao.fun/index.json',
        },
      )
    }
    if (path === '/ecosystem/market/detail' && method === 'GET') {
      const kind = params.get('kind')
      const aid = params.get('artifact_id')
      const item = (bundle.marketIndex?.items ?? []).find(
        (it) => it.id === aid && (!kind || it.kind === kind),
      )
      if (!item) {
        return errorEnvelope(404, 'ECO-NF', 'ies.error.route_not_found')
      }
      const localArt =
        (bundle.artifacts?.items ?? []).find(
          (a) => a.stable_id === item.id && a.kind === item.kind,
        ) ?? null
      const localDetail =
        localArt && typeof localArt.id === 'number'
          ? (bundle.artifactDetails[String(localArt.id)] as Record<string, unknown> | undefined)
          : undefined
      return jsonRes({
        source: 'market',
        item: {
          id: item.id,
          kind: item.kind,
          version: item.version ?? '1.0.0',
          revision: item.revision ?? null,
          name: item.name ?? { zh_cn: item.id, en_us: item.id },
          description: item.description ?? '',
          publisher: item.publisher ?? 'pIES Official',
          maintainer_email: null,
          license: item.license ?? 'MIT',
          compatibility: item.compatibility ?? {},
          consumes: item.consumes ?? [],
          produces: item.produces ?? [],
          indicators: item.indicators ?? [],
          sha256: item.sha256 ?? '',
          size_bytes: item.size_bytes ?? 0,
        },
        local_artifact: localArt,
        docs: (localDetail?.docs as Record<string, unknown>) ?? {},
        media: (localDetail?.media as unknown[]) ?? (item.media as unknown[]) ?? [],
        specs: (localDetail?.specs as Record<string, unknown>) ?? {
          device_summary: item.device_summary ?? undefined,
          indicators: item.indicators ?? undefined,
        },
      })
    }

    // ── Projects list ───────────────────────────────────────────────────
    if (path === '/projects' && method === 'GET') {
      let projects = [...(bundle.projectsResponse?.projects ?? [])]
      const status = params.get('status')
      const search = (params.get('search') || params.get('q') || '').trim().toLowerCase()
      if (status && status !== 'all') {
        projects = projects.filter((p) => p.status === status)
      }
      if (search) {
        projects = projects.filter(
          (p) =>
            String(p.name || '')
              .toLowerCase()
              .includes(search) ||
            String(p.description || '')
              .toLowerCase()
              .includes(search),
        )
      }
      return jsonRes({ projects })
    }

    // ── Project-scoped routes ───────────────────────────────────────────
    const projMatch = /^\/projects\/(\d+)(\/.*)?$/.exec(path)
    if (projMatch) {
      const pid = projMatch[1]
      const sub = projMatch[2] || ''
      const proj = bundle.projects[pid]
      if (!proj) {
        return errorEnvelope(404, 'PROJ-NF', 'ies.error.route_not_found')
      }

      if (sub === '' && method === 'GET') return jsonRes(proj.detail)
      if (sub === '/versions' && method === 'GET') return jsonRes(proj.versions)
      const verMatch = /^\/versions\/(\d+)$/.exec(sub)
      if (verMatch && method === 'GET') {
        const vid = Number(verMatch[1])
        const found = (proj.versions?.versions ?? []).find((v) => v.id === vid)
        return found ? jsonRes({ version: found }) : errorEnvelope(404, 'VER-NF', 'ies.error.route_not_found')
      }
      if (sub === '/datasets' && method === 'GET') return jsonRes(proj.datasets)
      if (sub === '/datasets/regeneration' && method === 'GET') return jsonRes(proj.datasetRegeneration)
      if (sub === '/finance-profile' && method === 'GET') return jsonRes(proj.financeProfile)
      if (sub === '/finance-overrides' && method === 'GET') return jsonRes(proj.financeOverrides)
      if (sub === '/effective-finance' && method === 'GET') return jsonRes(proj.effectiveFinance)
      if (sub === '/planning-config' && method === 'GET') return jsonRes(proj.planningConfig)
      if (sub === '/config' && method === 'GET') return jsonRes(proj.config)
      if (sub === '/plugin-compatibility' && method === 'GET') {
        return jsonRes(
          proj.pluginCompatibility ?? {
            project_id: Number(pid),
            compatible: true,
            upgradeable_count: 0,
            incompatible_count: 0,
            items: [],
          },
        )
      }
      if (sub === '/validation/run' && method === 'POST') return jsonRes(proj.validation)

      const dsDetail = /^\/datasets\/(\d+)$/.exec(sub)
      if (dsDetail && method === 'GET') {
        const d = proj.datasetDetails[dsDetail[1]]
        return d ? jsonRes(d) : errorEnvelope(404, 'DS-NF', 'ies.error.route_not_found')
      }

      const dsProfile = /^\/datasets\/(\d+)\/versions\/(\d+)\/profile$/.exec(sub)
      if (dsProfile && method === 'GET') {
        const did = dsProfile[1]
        const vno = dsProfile[2]
        const col = params.get('column') || ''
        const win = params.get('window') || 'first_week'
        const prof =
          (col ? proj.datasetProfiles[`${did}_${vno}_${col}_${win}`] : undefined) ??
          proj.datasetProfiles[`${did}_${vno}__${win}`] ??
          (col ? proj.datasetProfiles[`${did}_${vno}_${col}_first_week`] : undefined) ??
          proj.datasetProfiles[`${did}_${vno}__first_week`] ??
          { columns: [], profile: null }
        return jsonRes(prof)
      }

      if (sub === '/tasks' && method === 'GET') {
        let items = [...(proj.tasks?.items ?? [])]
        const taskType = params.get('type') || params.get('task_type')
        const status = params.get('status')
        if (taskType) items = items.filter((t) => t.type === taskType)
        if (status) items = items.filter((t) => t.status === status)
        return jsonRes({ items, next_cursor: null })
      }

      if (sub === '/tasks' && method === 'POST') {
        return errorEnvelope(403, 'DEMO-NO-COMPUTE', 'ies.demo.compute_disabled')
      }

      const taskMatch = /^\/tasks\/(\d+)(\/.*)?$/.exec(sub)
      if (taskMatch) {
        const tid = taskMatch[1]
        const tsub = taskMatch[2] || ''
        if (tsub === '' && method === 'GET') {
          const td = proj.taskDetails[tid]
          return td ? jsonRes(td) : errorEnvelope(404, 'TASK-NF', 'ies.error.route_not_found')
        }
        if (tsub === '/inputs' && method === 'GET') {
          const ti = proj.taskInputs[tid]
          return ti ? jsonRes(ti) : errorEnvelope(404, 'TASK-NF', 'ies.error.route_not_found')
        }
        if (tsub === '/result' && method === 'GET') {
          const tr = proj.taskResults[tid]
          return tr ? jsonRes(tr) : errorEnvelope(404, 'RES-NF', 'ies.error.route_not_found')
        }
        if (tsub === '/result/hourly' && method === 'GET') {
          const fixture = await loadHourly(pid, tid)
          if (!fixture) {
            return jsonRes({ series: {}, next_start: null })
          }
          const fields = params.getAll('fields')
          const start = Math.max(0, Number(params.get('start') ?? 0))
          const limit = Math.max(1, Number(params.get('limit') ?? 168))
          const reqEnd = params.get('end') !== null ? Number(params.get('end')) : start + limit
          const end = Math.min(fixture.rows, Math.min(reqEnd, start + limit))
          const outSeries: Record<string, { values: number[] }> = {}
          const reqFields = fields.length > 0 ? fields : Object.keys(fixture.series)
          for (const f of reqFields) {
            const arr = fixture.series[f] ?? []
            const slice: number[] = []
            for (let i = start; i < end; i++) {
              slice.push(arr.length > 0 ? arr[i % arr.length] : 0)
            }
            outSeries[f] = { values: slice }
          }
          return jsonRes({ series: outSeries, next_start: null })
        }
      }

      // Excel export support (serves real pre-exported sealed xlsx if bundled)
      if (sub === '/exports/excel' && method === 'POST') {
        let body: { evidence_package_id?: number; lang?: string } = {}
        try {
          body = JSON.parse(String(init?.body ?? '{}'))
        } catch {
          body = {}
        }
        const evKey = String(body.evidence_package_id ?? '')
        const entry = proj.excelFiles?.[evKey]
        if (entry) {
          return jsonRes({ object_id: entry.object_id, file_name: entry.file_name })
        }
        return errorEnvelope(403, 'DEMO-READONLY', 'ies.demo.readonly_blocked')
      }
      const dlMatch = /^\/exports\/excel\/(\d+)\/download$/.exec(sub)
      if (dlMatch && method === 'GET') {
        const objId = Number(dlMatch[1])
        const entry = Object.values(proj.excelFiles ?? {}).find((e) => e.object_id === objId)
        if (entry) {
          return realFetch(entry.url)
        }
        return errorEnvelope(404, 'EXP-NF', 'ies.error.route_not_found')
      }
    }

    // ── Block all other write/compute operations cleanly ────────────────
    if (method !== 'GET') {
      const isCompute =
        path.includes('/tasks') ||
        path.includes('/retry') ||
        path.includes('/regenerate') ||
        path.includes('/install')
      return errorEnvelope(
        403,
        isCompute ? 'DEMO-NO-COMPUTE' : 'DEMO-READONLY',
        isCompute ? 'ies.demo.compute_disabled' : 'ies.demo.readonly_blocked',
      )
    }

    return errorEnvelope(404, 'DEMO-NF', 'ies.error.route_not_found')
  }
}
