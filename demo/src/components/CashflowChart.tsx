import React, { useState } from 'react'
import type { CashflowRow, Locale } from '../data/cases'

interface Props {
  rows: CashflowRow[]
  lang: Locale
}

const fmtM = (n: number) => {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `${(n / 1_000).toFixed(0)}k`
  return String(Math.round(n))
}

export const CashflowChart: React.FC<Props> = ({ rows, lang }) => {
  const [active, setActive] = useState<number>(rows.length - 1)
  const vals = rows.flatMap((r) => [r.incremental, r.cumDiscounted])
  const minV = Math.min(0, ...vals) * 1.12
  const maxV = Math.max(0, ...vals) * 1.12 || 100

  const W = 860
  const H = 250
  const padL = 68
  const padR = 24
  const padT = 18
  const padB = 34
  const plotW = W - padL - padR
  const plotH = H - padT - padB

  const yOf = (v: number) => padT + plotH - ((v - minV) / (maxV - minV || 1)) * plotH
  const zeroY = yOf(0)
  const stepW = plotW / Math.max(1, rows.length)
  const barW = Math.min(44, stepW * 0.45)

  const cur = rows[active] ?? rows[0]

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          {lang === 'zh' ? '年度净现金流与累计折现净现值曲线' : 'Annual Net Cash Flow & Cumulative Discounted NPV'}
        </h3>
        <div style={{ fontSize: 12, color: 'var(--ies-text-secondary)' }}>
          <span className="legend-dot" style={{ background: 'var(--ies-viz-pos)', marginRight: 5 }} />
          {lang === 'zh' ? '正净现金流' : 'Positive CF'}
          <span className="legend-dot" style={{ background: 'var(--ies-viz-neg)', margin: '0 5px 0 12px' }} />
          {lang === 'zh' ? '负净现金流' : 'Negative CF'}
          <span className="legend-dot" style={{ background: 'var(--ies-primary-text)', margin: '0 5px 0 12px' }} />
          {lang === 'zh' ? '累计折现 NPV' : 'Cumulative NPV'}
        </div>
      </div>
      <div className="card-body">
        <div className="chart-readout">
          <strong>{cur.label[lang]}</strong>
          <span>
            {lang === 'zh' ? '当期净现金流：' : 'Annual CF: '}
            <strong className="mono">{cur.incremental.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CNY</strong>
          </span>
          <span>
            {lang === 'zh' ? '累计折现 NPV：' : 'Cumulative NPV: '}
            <strong className="mono" style={{ color: cur.cumDiscounted >= 0 ? 'var(--ies-viz-pos)' : 'var(--ies-viz-neg)' }}>
              {cur.cumDiscounted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CNY
            </strong>
          </span>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const v = minV + (maxV - minV) * t
            const y = yOf(v)
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--ies-border)" strokeDasharray="3 3" />
                <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--ies-text-muted)" className="mono">
                  {fmtM(v)}
                </text>
              </g>
            )
          })}
          <line x1={padL} y1={zeroY} x2={W - padR} y2={zeroY} stroke="var(--ies-border-strong)" strokeWidth={1.3} />

          {rows.map((r, i) => {
            const cx = padL + stepW * (i + 0.5)
            const yVal = yOf(r.incremental)
            const top = Math.min(zeroY, yVal)
            const height = Math.max(2, Math.abs(yVal - zeroY))
            return (
              <g key={r.year} onMouseEnter={() => setActive(i)} style={{ cursor: 'pointer' }}>
                <rect
                  x={cx - barW / 2}
                  y={top}
                  width={barW}
                  height={height}
                  rx={3}
                  fill={r.incremental >= 0 ? 'var(--ies-viz-pos)' : 'var(--ies-viz-neg)'}
                  opacity={active === i ? 1 : 0.78}
                />
                <text x={cx} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--ies-text-muted)" className="mono">
                  Y{r.year}
                </text>
              </g>
            )
          })}

          <polyline
            fill="none"
            stroke="var(--ies-primary-text)"
            strokeWidth={2.4}
            points={rows
              .map((r, i) => `${(padL + stepW * (i + 0.5)).toFixed(1)},${yOf(r.cumDiscounted).toFixed(1)}`)
              .join(' ')}
          />
          {rows.map((r, i) => {
            const cx = padL + stepW * (i + 0.5)
            const cy = yOf(r.cumDiscounted)
            return (
              <circle
                key={r.year}
                cx={cx}
                cy={cy}
                r={active === i ? 5 : 3.5}
                fill="var(--ies-surface)"
                stroke="var(--ies-primary-text)"
                strokeWidth={2}
                onMouseEnter={() => setActive(i)}
                style={{ cursor: 'pointer' }}
              />
            )
          })}
        </svg>
      </div>
    </div>
  )
}
