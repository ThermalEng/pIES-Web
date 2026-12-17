import React, { useEffect, useState } from 'react'
import { B06_RAW_SERIES, DEMO_CASES, type DemoCase, type Locale } from './data/cases'
import { TopologyCanvas } from './components/TopologyCanvas'
import { DispatchChart } from './components/DispatchChart'
import { CashflowChart } from './components/CashflowChart'

type TabId = 'modeling' | 'data' | 'planning' | 'results' | 'finance' | 'curves'

const fmtCny = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function App() {
  const [lang, setLang] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('pies-demo-lang')
      if (saved === 'zh' || saved === 'en') return saved
      return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
    }
    return 'zh'
  })

  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('pies-demo-theme') === 'dark'
    }
    return false
  })

  const [caseId, setCaseId] = useState<string>(DEMO_CASES[0].id)
  const [tab, setTab] = useState<TabId>('modeling')
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    DEMO_CASES[0].datasets[0]?.id ?? '',
  )
  const [replaying, setReplaying] = useState<boolean>(false)
  const [replayStage, setReplayStage] = useState<number>(0)

  const currentCase: DemoCase = DEMO_CASES.find((c) => c.id === caseId) ?? DEMO_CASES[0]

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    window.localStorage.setItem('pies-demo-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en-US'
    window.localStorage.setItem('pies-demo-lang', lang)
  }, [lang])

  useEffect(() => {
    setSelectedDatasetId(currentCase.datasets[0]?.id ?? '')
  }, [currentCase.id])

  const triggerReplay = () => {
    setReplaying(true)
    setReplayStage(0)
    const timers = [260, 560, 900, 1220].map((ms, idx) =>
      window.setTimeout(() => setReplayStage(idx + 1), ms),
    )
    const doneTimer = window.setTimeout(() => {
      setReplaying(false)
      setTab('results')
    }, 1520)
    return () => {
      timers.forEach(clearTimeout)
      clearTimeout(doneTimer)
    }
  }

  const navGroups: { title: { zh: string; en: string }; items: { id: TabId; label: { zh: string; en: string } }[] }[] = [
    {
      title: { zh: '建模与输入', en: 'Modeling & Input' },
      items: [
        { id: 'modeling', label: { zh: '系统建模', en: 'System Modeling' } },
        { id: 'data', label: { zh: '数据管理', en: 'Data Management' } },
        { id: 'planning', label: { zh: '规划与财税配置', en: 'Planning & Finance' } },
      ],
    },
    {
      title: { zh: '封存结果分析', en: 'Sealed Results' },
      items: [
        { id: 'results', label: { zh: '结果总览与容量解', en: 'Overview & Sizing' } },
        { id: 'finance', label: { zh: '财务与现金流', en: 'Finance & Cash Flow' } },
        { id: 'curves', label: { zh: '工程与运行曲线', en: 'Dispatch Curves' } },
      ],
    },
  ]

  const docsInstallUrl =
    lang === 'zh'
      ? 'https://pies.maopao.fun/zh/getting-started/installation'
      : 'https://pies.maopao.fun/en/getting-started/installation'
  const docsHomeUrl = lang === 'zh' ? 'https://pies.maopao.fun/zh/' : 'https://pies.maopao.fun/en/'

  const activeDataset =
    currentCase.datasets.find((d) => d.id === selectedDatasetId) ?? currentCase.datasets[0]

  return (
    <div>
      <header className="demo-header">
        <div className="demo-header-left">
          <a className="demo-brand" href={docsHomeUrl}>
            <img src={dark ? '/brand/logo-mark-white.svg' : '/brand/logo-mark-color.svg'} alt="pIES" />
            <span>pIES</span>
          </a>
          <span className="demo-badge demo-badge--warn">
            {lang === 'zh' ? '在线交互演示 · 纯前端预计算' : 'Interactive Demo · Precomputed'}
          </span>
          <select
            aria-label={lang === 'zh' ? '切换演示算例' : 'Switch demo case'}
            className="demo-case-select"
            value={caseId}
            onChange={(e) => setCaseId(e.target.value)}
          >
            {DEMO_CASES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="demo-header-right">
          <button className="btn btn--sm" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>
            {lang === 'zh' ? 'EN' : '中文'}
          </button>
          <button className="btn btn--sm" onClick={() => setDark(!dark)}>
            {dark ? (lang === 'zh' ? '浅色' : 'Light') : lang === 'zh' ? '深色' : 'Dark'}
          </button>
          <a className="btn btn--sm" href="https://market.pies.maopao.fun/" target="_blank" rel="noreferrer">
            {lang === 'zh' ? '社区市场' : 'Market'}
          </a>
          <a className="btn btn--sm" href={docsHomeUrl}>
            {lang === 'zh' ? '官网文档' : 'Docs'}
          </a>
          <a className="btn btn--primary btn--sm" href={docsInstallUrl}>
            {lang === 'zh' ? '本地一键安装' : 'Install Locally'}
          </a>
        </div>
      </header>

      <div className="demo-shell">
        <aside className="demo-sidebar">
          {navGroups.map((g) => (
            <div key={g.title.en}>
              <div className="sidebar-group-title">{g.title[lang]}</div>
              <nav className="sidebar-nav">
                {g.items.map((item) => (
                  <button
                    key={item.id}
                    className={`sidebar-item ${tab === item.id ? 'sidebar-item--active' : ''}`}
                    onClick={() => setTab(item.id)}
                  >
                    {item.label[lang]}
                  </button>
                ))}
              </nav>
            </div>
          ))}

          <div className="sidebar-baseline">
            <h4>{lang === 'zh' ? '四字段锁定基线' : 'Locked 4-Field Baseline'}</h4>
            <div className="baseline-kv">
              <span className="baseline-k">{lang === 'zh' ? '分辨率' : 'Resolution'}</span>
              <span className="baseline-v">{currentCase.baseline.resolution}</span>
            </div>
            <div className="baseline-kv">
              <span className="baseline-k">{lang === 'zh' ? '起始年' : 'Start Year'}</span>
              <span className="baseline-v">{currentCase.baseline.startYear}</span>
            </div>
            <div className="baseline-kv">
              <span className="baseline-k">{lang === 'zh' ? '运营年限' : 'Horizon'}</span>
              <span className="baseline-v">{currentCase.baseline.operationYears} yr</span>
            </div>
            <div className="baseline-kv">
              <span className="baseline-k">{lang === 'zh' ? '总步数' : 'Total Steps'}</span>
              <span className="baseline-v">{currentCase.baseline.steps}</span>
            </div>
            <div className="baseline-kv">
              <span className="baseline-k">{lang === 'zh' ? '结算币种' : 'Currency'}</span>
              <span className="baseline-v">{currentCase.baseline.currency}</span>
            </div>
          </div>
        </aside>

        <main className="demo-main">
          <div className="demo-banner">
            <span>
              <strong>{lang === 'zh' ? '只读静态演示说明：' : 'Static Read-Only Demo: '}</strong>
              {lang === 'zh'
                ? '本页面不连接在线求解后端，全部结果来自 pIES v1.11.0 真实脱敏算例的预计算封存数据。如需自由建模、导入自定义数据或接入 AI（MCP），请按文档本地一键安装。'
                : 'Zero backend solver runs here—all figures come from precomputed anonymized pIES v1.11.0 sealed results. Install pIES locally to edit models, upload datasets, or connect AI via MCP.'}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <a className="btn btn--sm" href={currentCase.docUrl[lang]} target="_blank" rel="noreferrer">
                {lang === 'zh' ? '查看本案例完整教程' : 'Read Full Tutorial'}
              </a>
              {currentCase.downloadZip && (
                <a className="btn btn--sm" href={currentCase.downloadZip.url}>
                  {lang === 'zh' ? `下载 ${currentCase.downloadZip.label}` : `Download ${currentCase.downloadZip.label}`}
                </a>
              )}
            </div>
          </div>

          <div className="page-head">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h1>{currentCase.title[lang]}</h1>
                <span className="demo-badge demo-badge--success">{currentCase.tag[lang]}</span>
              </div>
              <p>{currentCase.subtitle[lang]}</p>
            </div>
            <button className="btn btn--primary" onClick={triggerReplay}>
              {lang === 'zh' ? '模拟运行预计算优化' : 'Replay Precomputed Optimization'}
            </button>
          </div>

          {tab === 'modeling' && <TopologyCanvas key={currentCase.id} demoCase={currentCase} lang={lang} />}

          {tab === 'data' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    {lang === 'zh' ? '输入数据集与数据生成器 DAG' : 'Input Datasets & Data Generator DAG'}
                  </h3>
                  <span className="demo-badge demo-badge--success">
                    {lang === 'zh' ? '全部校验通过 · 质量良好' : 'All Validated · Good Quality'}
                  </span>
                </div>
                <div className="table-wrap">
                  <table className="ies-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>{lang === 'zh' ? '数据集名称' : 'Dataset Name'}</th>
                        <th>{lang === 'zh' ? '来源方式' : 'Source'}</th>
                        <th>Schema</th>
                        <th>{lang === 'zh' ? '分辨率 / 行数' : 'Resolution / Rows'}</th>
                        <th>{lang === 'zh' ? '数据摘要' : 'Summary'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentCase.datasets.map((ds) => (
                        <tr
                          key={ds.id}
                          onClick={() => setSelectedDatasetId(ds.id)}
                          style={{
                            cursor: 'pointer',
                            background: selectedDatasetId === ds.id ? 'var(--ies-primary-subtle)' : undefined,
                          }}
                        >
                          <td className="mono">{ds.id}</td>
                          <td><strong>{ds.name[lang]}</strong></td>
                          <td>
                            <span className="demo-badge demo-badge--neutral">
                              {ds.source === 'generator'
                                ? lang === 'zh' ? '已同步 (生成器)' : 'Synced (Generator)'
                                : ds.source === 'csv'
                                  ? lang === 'zh' ? '源数据 (CSV)' : 'Source (CSV)'
                                  : lang === 'zh' ? '常值输入' : 'Constant'}
                            </span>
                          </td>
                          <td className="mono">{ds.schema}</td>
                          <td className="mono">{ds.resolution} · {ds.rows}</td>
                          <td>{ds.summary[lang]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {currentCase.id === 'b06-office-pv-storage' && activeDataset?.previewSeriesKey && (
                <DispatchChart
                  key={activeDataset.id}
                  title={
                    lang === 'zh'
                      ? `数据序列预览：${activeDataset.name.zh}`
                      : `Dataset Preview: ${activeDataset.name.en}`
                  }
                  subtitle={activeDataset.summary[lang]}
                  leftUnit={activeDataset.previewUnit ?? ''}
                  stepLabel={currentCase.dispatch.stepLabel}
                  lang={lang}
                  series={[
                    {
                      key: activeDataset.previewSeriesKey,
                      label: activeDataset.name,
                      unit: activeDataset.previewUnit ?? '',
                      colorVar: 'var(--ies-primary-text)',
                      values: B06_RAW_SERIES[activeDataset.previewSeriesKey],
                    },
                  ]}
                />
              )}
            </div>
          )}

          {tab === 'planning' && (
            <div className="two-col">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    {lang === 'zh' ? '规划目标、变量边界与约束' : 'Objective, Decision Variables & Constraints'}
                  </h3>
                  <span className="demo-badge">
                    {currentCase.objective.direction === 'maximize'
                      ? lang === 'zh' ? '最大化 (maximize)' : 'Maximize'
                      : lang === 'zh' ? '最小化 (minimize)' : 'Minimize'}
                  </span>
                </div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--ies-text-muted)', marginBottom: 4 }}>
                      {lang === 'zh' ? '声明式目标表达式' : 'Declarative Objective Expression'}
                    </div>
                    <code
                      className="mono"
                      style={{
                        display: 'block',
                        padding: '8px 10px',
                        borderRadius: 6,
                        background: 'var(--ies-surface-2)',
                        border: '1px solid var(--ies-border)',
                        fontWeight: 600,
                      }}
                    >
                      {currentCase.objective.direction} {currentCase.objective.expression}
                    </code>
                    <p style={{ margin: '6px 0 0', fontSize: 12.5, color: 'var(--ies-text-secondary)' }}>
                      {currentCase.objective.note[lang]}
                    </p>
                  </div>

                  <div className="table-wrap">
                    <table className="ies-table">
                      <thead>
                        <tr>
                          <th>{lang === 'zh' ? '变量名' : 'Variable'}</th>
                          <th>{lang === 'zh' ? '绑定设备参数' : 'Device Parameter'}</th>
                          <th className="num">{lang === 'zh' ? '寻优边界' : 'Bounds'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentCase.decisionVars.map((v) => (
                          <tr key={v.name}>
                            <td className="mono"><strong>{v.name}</strong></td>
                            <td className="mono">{v.device}.{v.param}</td>
                            <td className="num mono">[{v.lower}, {v.upper}] {v.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {currentCase.constraints.length > 0 && (
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--ies-text-muted)', marginBottom: 6 }}>
                        {lang === 'zh' ? '命名规划约束' : 'Named Planning Constraints'}
                      </div>
                      {currentCase.constraints.map((c) => (
                        <div
                          key={c.name}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 6,
                            background: 'var(--ies-surface-2)',
                            border: '1px solid var(--ies-border)',
                          }}
                        >
                          <div className="mono" style={{ fontSize: 12.5, fontWeight: 600 }}>
                            {c.name}: {c.expr}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--ies-text-secondary)', marginTop: 2 }}>
                            {c.desc[lang]}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    {lang === 'zh' ? '地区财税预设与计算插件配置' : 'Regional Tax Preset & Compute Plugins'}
                  </h3>
                  <span className="demo-badge demo-badge--neutral mono">{currentCase.taxPreset.id}</span>
                </div>
                <div className="card-body">
                  <div className="kv-list">
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '适用地区' : 'Region'}</span>
                      <span className="kv-row-v mono">{currentCase.taxPreset.region}</span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '计价口径' : 'Price Basis'}</span>
                      <span className="kv-row-v">{currentCase.taxPreset.priceBasis[lang]}</span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '企业所得税' : 'Income Tax'}</span>
                      <span className="kv-row-v">{currentCase.taxPreset.incomeTax[lang]}</span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '折旧与残值' : 'Depreciation'}</span>
                      <span className="kv-row-v">{currentCase.taxPreset.depreciation[lang]}</span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '评价折现率 / 模式' : 'Discount / Mode'}</span>
                      <span className="kv-row-v">
                        {currentCase.taxPreset.discountRate} · {currentCase.baseline.evalMode[lang]}
                      </span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '矩阵生成器插件' : 'Generator Plugin'}</span>
                      <span className="kv-row-v mono">{currentCase.solver.generator}</span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '求解器插件' : 'Solver Plugin'}</span>
                      <span className="kv-row-v mono">{currentCase.solver.solver}</span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-row-k">{lang === 'zh' ? '财务评价器插件' : 'Evaluator Plugin'}</span>
                      <span className="kv-row-v mono">{currentCase.solver.evaluator}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'results' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="kpi-strip">
                {currentCase.kpis.map((k, idx) => (
                  <div className="kpi-cell" key={idx}>
                    <div className="kpi-label">{k.label[lang]}</div>
                    <div
                      className={`kpi-val ${k.tone === 'pos' ? 'kpi-val--pos' : k.tone === 'neg' ? 'kpi-val--neg' : ''}`}
                    >
                      {k.value}
                    </div>
                    <div className="kpi-sub">{k.sub[lang]}</div>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">{lang === 'zh' ? '求解状态（封存证据）' : 'Sealed Solver Status'}</h3>
                  <span className="demo-badge demo-badge--success">{currentCase.solver.status[lang]}</span>
                </div>
                <div className="card-body">
                  <div className="two-col">
                    <div className="kv-list">
                      <div className="kv-row">
                        <span className="kv-row-k">{lang === 'zh' ? '对偶间隙 (MIP Gap)' : 'Optimality Gap'}</span>
                        <span className="kv-row-v mono">{currentCase.solver.gap}</span>
                      </div>
                      <div className="kv-row">
                        <span className="kv-row-k">{lang === 'zh' ? '实测求解耗时' : 'Measured Solve Time'}</span>
                        <span className="kv-row-v mono">{currentCase.solver.solveTime}</span>
                      </div>
                    </div>
                    <div className="kv-list">
                      <div className="kv-row">
                        <span className="kv-row-k">{lang === 'zh' ? '容器峰值内存' : 'Container Peak RAM'}</span>
                        <span className="kv-row-v mono">{currentCase.solver.memoryPeak}</span>
                      </div>
                      <div className="kv-row">
                        <span className="kv-row-k">{lang === 'zh' ? '计算沙箱隔离' : 'Sandbox Isolation'}</span>
                        <span className="kv-row-v mono">--network=none</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    {lang === 'zh' ? '最优装机容量规划解（Planning Solution）' : 'Optimal Capacity Sizing Solution'}
                  </h3>
                </div>
                <div className="table-wrap">
                  <table className="ies-table">
                    <thead>
                      <tr>
                        <th>{lang === 'zh' ? '决策变量' : 'Variable'}</th>
                        <th>{lang === 'zh' ? '设备.参数' : 'Device.Param'}</th>
                        <th className="num">{lang === 'zh' ? '下界' : 'Lower'}</th>
                        <th className="num">{lang === 'zh' ? '最优解' : 'Optimal'}</th>
                        <th className="num">{lang === 'zh' ? '上界' : 'Upper'}</th>
                        <th>{lang === 'zh' ? '区间落点' : 'Position in Bounds'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentCase.decisionVars.map((v) => {
                        const pct =
                          v.upper > v.lower
                            ? Math.max(4, Math.min(100, ((v.optimal - v.lower) / (v.upper - v.lower)) * 100))
                            : 100
                        return (
                          <tr key={v.name}>
                            <td className="mono"><strong>{v.name}</strong></td>
                            <td className="mono">{v.device}.{v.param}</td>
                            <td className="num mono">{v.lower} {v.unit}</td>
                            <td className="num mono" style={{ color: 'var(--ies-primary-text)', fontWeight: 700 }}>
                              {v.optimal.toLocaleString('en-US')} {v.unit}
                            </td>
                            <td className="num mono">{v.upper.toLocaleString('en-US')} {v.unit}</td>
                            <td>
                              <div className="range-track">
                                <div className="range-fill" style={{ width: `${pct}%` }} />
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'finance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <CashflowChart key={currentCase.id} rows={currentCase.cashflows} lang={lang} />

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    {lang === 'zh' ? '逐年税后净现金流对账表（CNY）' : 'Annual After-Tax Cash Flow Table (CNY)'}
                  </h3>
                  <span className="demo-badge demo-badge--neutral">{currentCase.baseline.evalMode[lang]}</span>
                </div>
                <div className="table-wrap">
                  <table className="ies-table">
                    <thead>
                      <tr>
                        <th>{lang === 'zh' ? '评价年' : 'Year'}</th>
                        {currentCase.cashflows.some((r) => r.baseline !== null) && (
                          <th className="num">{lang === 'zh' ? '基准方案 (CNY)' : 'Baseline (CNY)'}</th>
                        )}
                        <th className="num">{lang === 'zh' ? '候选方案 (CNY)' : 'Candidate (CNY)'}</th>
                        <th className="num">{lang === 'zh' ? '净现金流 (CNY)' : 'Net CF (CNY)'}</th>
                        <th className="num">{lang === 'zh' ? '折现现金流 (CNY)' : 'Discounted (CNY)'}</th>
                        <th className="num">{lang === 'zh' ? '累计折现 NPV (CNY)' : 'Cumulative NPV (CNY)'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentCase.cashflows.map((r) => (
                        <tr key={r.year}>
                          <td><strong>{r.label[lang]}</strong></td>
                          {currentCase.cashflows.some((row) => row.baseline !== null) && (
                            <td className="num mono">{r.baseline === null ? '—' : fmtCny(r.baseline)}</td>
                          )}
                          <td className="num mono">{fmtCny(r.candidate)}</td>
                          <td
                            className="num mono"
                            style={{
                              fontWeight: 600,
                              color: r.incremental >= 0 ? 'var(--ies-viz-pos)' : 'var(--ies-viz-neg)',
                            }}
                          >
                            {r.incremental > 0 ? `+${fmtCny(r.incremental)}` : fmtCny(r.incremental)}
                          </td>
                          <td className="num mono">{fmtCny(r.discounted)}</td>
                          <td
                            className="num mono"
                            style={{
                              fontWeight: 600,
                              color: r.cumDiscounted >= 0 ? 'var(--ies-viz-pos)' : 'var(--ies-viz-neg)',
                            }}
                          >
                            {r.cumDiscounted > 0 ? `+${fmtCny(r.cumDiscounted)}` : fmtCny(r.cumDiscounted)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {currentCase.cashflowNote && (
                  <div
                    style={{
                      padding: '10px 16px',
                      borderTop: '1px solid var(--ies-border)',
                      background: 'var(--ies-surface-2)',
                      fontSize: 12.5,
                      color: 'var(--ies-text-secondary)',
                    }}
                  >
                    {currentCase.cashflowNote[lang]}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'curves' && (
            <DispatchChart
              key={currentCase.id}
              title={currentCase.dispatch.title[lang]}
              subtitle={currentCase.dispatch.subtitle[lang]}
              series={currentCase.dispatch.series}
              leftUnit={currentCase.dispatch.leftUnit}
              rightUnit={currentCase.dispatch.rightUnit}
              stepLabel={currentCase.dispatch.stepLabel}
              lang={lang}
            />
          )}
        </main>
      </div>

      {replaying && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>
              {lang === 'zh' ? '正在回放预计算优化流程…' : 'Replaying Precomputed Optimization…'}
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--ies-text-secondary)' }}>
              {lang === 'zh'
                ? '纯前端演示模式（不调用在线求解后端），展示真实 pIES 断网沙箱的 4 阶段计算链路：'
                : 'Pure-frontend demo (zero backend solver), replaying the 4 isolated sandbox stages:'}
            </p>
            {[
              { zh: '1. 全项目装配与物理单位前置校验（0 诊断）', en: '1. Pre-flight assembly & unit validation (0 diagnostics)' },
              { zh: `2. ${currentCase.solver.generator} 矩阵构模`, en: `2. Matrix generation via ${currentCase.solver.generator}` },
              { zh: `3. ${currentCase.solver.solver} --network=none 求解（Gap ${currentCase.solver.gap}）`, en: `3. ${currentCase.solver.solver} --network=none solve (Gap ${currentCase.solver.gap})` },
              { zh: `4. ${currentCase.solver.evaluator} 财税评价与结果封存`, en: `4. ${currentCase.solver.evaluator} audit & immutable evidence seal` },
            ].map((s, idx) => (
              <div className="step-row" key={idx}>
                <span>{s[lang]}</span>
                <span className={`demo-badge ${replayStage > idx ? 'demo-badge--success' : 'demo-badge--neutral'}`}>
                  {replayStage > idx
                    ? lang === 'zh' ? '完成' : 'Done'
                    : replayStage === idx
                      ? lang === 'zh' ? '执行中' : 'Running'
                      : lang === 'zh' ? '等待' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
