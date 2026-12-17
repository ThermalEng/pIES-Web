import React, { useState } from 'react'
import type { Carrier, DemoCase, DeviceNode, Locale } from '../data/cases'

interface Props {
  demoCase: DemoCase
  lang: Locale
}

const CARRIER_STROKE: Record<Carrier, string> = {
  elec: 'var(--ies-carrier-elec)',
  heat: 'var(--ies-carrier-heat)',
  gas: 'var(--ies-carrier-gas)',
  cool: 'var(--ies-carrier-cool)',
}

const CARRIER_LABEL: Record<Carrier, { zh: string; en: string }> = {
  elec: { zh: '电', en: 'Elec' },
  heat: { zh: '热', en: 'Heat' },
  gas: { zh: '气', en: 'Gas' },
  cool: { zh: '冷', en: 'Cool' },
}

export const TopologyCanvas: React.FC<Props> = ({ demoCase, lang }) => {
  const [selectedId, setSelectedId] = useState<string>(demoCase.devices[0]?.id ?? '')
  const [inspectorTab, setInspectorTab] = useState<'physical' | 'economics' | 'ports'>('physical')

  const selected: DeviceNode =
    demoCase.devices.find((d) => d.id === selectedId) ?? demoCase.devices[0]

  const nodeMap = new Map(demoCase.devices.map((d) => [d.id, d]))
  const nodeW = 166
  const nodeH = 66

  return (
    <div className="modeling-grid">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            {lang === 'zh' ? '系统拓扑画布（点击设备节点查看参数）' : 'System Topology Canvas (Click a Device to Inspect)'}
          </h3>
          <div style={{ display: 'flex', gap: 6 }}>
            {demoCase.carriers.map((c) => (
              <span key={c} className={`carrier-chip carrier-chip--${c}`}>
                {CARRIER_LABEL[c][lang]}
              </span>
            ))}
          </div>
        </div>
        <div className="card-body">
          <div className="canvas-svg-box">
            <svg viewBox="0 0 860 310" width="100%" role="img" aria-label="Energy topology canvas">
              <defs>
                {(['elec', 'heat', 'gas', 'cool'] as Carrier[]).map((c) => (
                  <marker
                    key={c}
                    id={`arrow-${c}`}
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill={CARRIER_STROKE[c]} />
                  </marker>
                ))}
                <pattern id="ies-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="var(--ies-border-strong)" opacity="0.45" />
                </pattern>
              </defs>

              <rect x="0" y="0" width="860" height="310" fill="url(#ies-grid)" rx="6" />

              {demoCase.edges.map((edge, idx) => {
                const from = nodeMap.get(edge.from)
                const to = nodeMap.get(edge.to)
                if (!from || !to) return null
                const x1 = from.x + nodeW / 2
                const y1 = from.y + nodeH / 2
                const x2 = to.x + nodeW / 2
                const y2 = to.y + nodeH / 2
                const dx = x2 - x1
                const dy = y2 - y1
                const len = Math.hypot(dx, dy) || 1
                const ux = dx / len
                const uy = dy / len
                const sx = x1 + ux * (nodeW * 0.48)
                const sy = y1 + uy * (nodeH * 0.48)
                const ex = x2 - ux * (nodeW * 0.5)
                const ey = y2 - uy * (nodeH * 0.5)
                const mx = (sx + ex) / 2
                const my = (sy + ey) / 2 + (idx % 2 === 0 ? -14 : 18)
                const stroke = CARRIER_STROKE[edge.carrier]
                const isConnected = selected?.id === edge.from || selected?.id === edge.to

                return (
                  <g key={edge.id}>
                    <path
                      d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isConnected ? 2.5 : 1.75}
                      strokeDasharray={edge.bidirectional ? '6 3' : undefined}
                      opacity={isConnected ? 1 : 0.72}
                      markerEnd={`url(#arrow-${edge.carrier})`}
                      markerStart={edge.bidirectional ? `url(#arrow-${edge.carrier})` : undefined}
                    />
                    <rect
                      x={mx - 58}
                      y={my - 11}
                      width={116}
                      height={19}
                      rx={4}
                      fill="var(--ies-surface)"
                      stroke="var(--ies-border)"
                      strokeWidth={1}
                    />
                    <text
                      x={mx}
                      y={my + 2}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill="var(--ies-text-secondary)"
                    >
                      {edge.label[lang]}
                    </text>
                  </g>
                )
              })}

              {demoCase.devices.map((dev) => {
                const isSel = selected?.id === dev.id
                const stroke = isSel ? 'var(--ies-primary-text)' : CARRIER_STROKE[dev.carrier]
                return (
                  <g
                    key={dev.id}
                    transform={`translate(${dev.x}, ${dev.y})`}
                    onClick={() => setSelectedId(dev.id)}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelectedId(dev.id)
                    }}
                  >
                    <rect
                      x={0}
                      y={0}
                      width={nodeW}
                      height={nodeH}
                      rx={8}
                      fill="var(--ies-surface)"
                      stroke={stroke}
                      strokeWidth={isSel ? 2.4 : 1.3}
                    />
                    <rect
                      x={0}
                      y={0}
                      width={5}
                      height={nodeH}
                      rx={3}
                      fill={CARRIER_STROKE[dev.carrier]}
                    />
                    <text x={14} y={24} fontSize="12.5" fontWeight="600" fill="var(--ies-text)">
                      {dev.name[lang].length > 19 ? dev.name[lang].slice(0, 18) + '…' : dev.name[lang]}
                    </text>
                    <text x={14} y={42} fontSize="10.5" fill="var(--ies-text-muted)" className="mono">
                      {dev.prototype.slice(0, 22)}
                    </text>
                    <rect
                      x={14}
                      y={48}
                      width={dev.origin === 'new' ? 42 : 48}
                      height={13}
                      rx={3}
                      fill={dev.origin === 'new' ? 'var(--ies-primary-subtle)' : 'var(--ies-neutral-bg)'}
                    />
                    <text
                      x={18}
                      y={57.5}
                      fontSize="9.5"
                      fontWeight="600"
                      fill={dev.origin === 'new' ? 'var(--ies-primary-text)' : 'var(--ies-text-secondary)'}
                    >
                      {dev.origin === 'new'
                        ? lang === 'zh' ? '新增设备' : 'NEW'
                        : lang === 'zh' ? '存量设备' : 'EXISTING'}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 12, color: 'var(--ies-text-muted)' }}>
            {lang === 'zh'
              ? '提示：pIES 采用自包含设备节点（Copy-on-Drop）与设备内聚经济，点击画布中任意设备即可在右侧检视其物理参数、经济参数与端口方程。'
              : 'Tip: pIES uses self-contained device nodes (Copy-on-Drop) and device-bound economics. Click any node above to inspect physical, economic, and equation definitions.'}
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">{selected.name[lang]}</h3>
            <div className="mono" style={{ fontSize: 11.5, color: 'var(--ies-text-muted)', marginTop: 2 }}>
              {selected.prototype}
            </div>
          </div>
          <span className={`demo-badge ${selected.origin === 'new' ? '' : 'demo-badge--neutral'}`}>
            {selected.origin === 'new'
              ? lang === 'zh' ? '新增 (new)' : 'New Asset'
              : lang === 'zh' ? '存量 (existing)' : 'Existing Asset'}
          </span>
        </div>

        <div className="inspector-tabs">
          <button
            className={`inspector-tab ${inspectorTab === 'physical' ? 'inspector-tab--active' : ''}`}
            onClick={() => setInspectorTab('physical')}
          >
            {lang === 'zh' ? '物理参数' : 'Physical'}
          </button>
          <button
            className={`inspector-tab ${inspectorTab === 'economics' ? 'inspector-tab--active' : ''}`}
            onClick={() => setInspectorTab('economics')}
          >
            {lang === 'zh' ? '经济参数' : 'Economics'}
          </button>
          <button
            className={`inspector-tab ${inspectorTab === 'ports' ? 'inspector-tab--active' : ''}`}
            onClick={() => setInspectorTab('ports')}
          >
            {lang === 'zh' ? '端口与方程' : 'Ports & Eqs'}
          </button>
        </div>

        <div className="card-body">
          {inspectorTab === 'physical' && (
            <div className="kv-list">
              {selected.physical.map((row, idx) => (
                <div className="kv-row" key={idx}>
                  <span className="kv-row-k">{row.label[lang]}</span>
                  <span className="kv-row-v num">{row.value}</span>
                </div>
              ))}
            </div>
          )}

          {inspectorTab === 'economics' && (
            <div className="kv-list">
              {selected.economics.map((row, idx) => (
                <div className="kv-row" key={idx}>
                  <span className="kv-row-k">{row.label[lang]}</span>
                  <span className="kv-row-v num">{row.value}</span>
                </div>
              ))}
            </div>
          )}

          {inspectorTab === 'ports' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--ies-text-secondary)' }}>
                  {lang === 'zh' ? '物理接口端口' : 'Physical Ports'}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selected.ports.map((p) => (
                    <span key={p.port} className={`carrier-chip carrier-chip--${p.carrier} mono`}>
                      {p.port} ({p.dir})
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--ies-text-secondary)' }}>
                  {lang === 'zh' ? '声明式物理约束方程' : 'Declarative Physics Equations'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selected.equations.map((eq, idx) => (
                    <code
                      key={idx}
                      className="mono"
                      style={{
                        display: 'block',
                        padding: '7px 10px',
                        borderRadius: 6,
                        fontSize: 12,
                        background: 'var(--ies-surface-2)',
                        border: '1px solid var(--ies-border)',
                        overflowX: 'auto',
                      }}
                    >
                      {eq}
                    </code>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
