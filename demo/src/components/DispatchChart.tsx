import React, { useMemo, useState } from 'react'
import type { DispatchSeries, Locale } from '../data/cases'

interface Props {
  title: string
  subtitle: string
  series: DispatchSeries[]
  leftUnit: string
  rightUnit?: string
  stepLabel: (idx: number, lang: Locale) => string
  lang: Locale
}

export const DispatchChart: React.FC<Props> = ({
  title,
  subtitle,
  series,
  leftUnit,
  rightUnit,
  stepLabel,
  lang,
}) => {
  const totalLen = series[0]?.values.length ?? 0
  const [windowSize, setWindowSize] = useState<number>(Math.min(72, totalLen))
  const [offset, setOffset] = useState<number>(0)
  const [hidden, setHidden] = useState<Record<string, boolean>>({})
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const effectiveSize = Math.min(windowSize, totalLen)
  const clampedOffset = Math.min(offset, Math.max(0, totalLen - effectiveSize))

  const visibleSeries = useMemo(
    () => series.filter((s) => !hidden[s.key]),
    [series, hidden],
  )

  const leftSeries = visibleSeries.filter((s) => s.axis !== 'right')
  const rightSeries = visibleSeries.filter((s) => s.axis === 'right')

  const [leftMin, leftMax] = useMemo(() => {
    let mn = 0
    let mx = 10
    for (const s of leftSeries) {
      for (let i = clampedOffset; i < clampedOffset + effectiveSize; i++) {
        const v = s.values[i]
        if (v < mn) mn = v
        if (v > mx) mx = v
      }
    }
    const pad = (mx - mn) * 0.1 || 5
    return [mn < 0 ? mn - pad : 0, mx + pad]
  }, [leftSeries, clampedOffset, effectiveSize])

  const [rightMin, rightMax] = useMemo(() => {
    if (rightSeries.length === 0) return [0, 100]
    let mn = 0
    let mx = rightUnit === 'SOC %' ? 100 : 2
    for (const s of rightSeries) {
      for (let i = clampedOffset; i < clampedOffset + effectiveSize; i++) {
        const v = s.values[i]
        if (v < mn) mn = v
        if (v > mx) mx = v
      }
    }
    return [mn, rightUnit === 'SOC %' ? 100 : mx * 1.15]
  }, [rightSeries, clampedOffset, effectiveSize, rightUnit])

  const W = 880
  const H = 310
  const padL = 56
  const padR = rightUnit ? 52 : 20
  const padT = 18
  const padB = 34
  const plotW = W - padL - padR
  const plotH = H - padT - padB

  const xOf = (localIdx: number) =>
    padL + (effectiveSize <= 1 ? 0 : (localIdx / (effectiveSize - 1)) * plotW)

  const yLeft = (v: number) =>
    padT + plotH - ((v - leftMin) / (leftMax - leftMin || 1)) * plotH

  const yRight = (v: number) =>
    padT + plotH - ((v - rightMin) / (rightMax - rightMin || 1)) * plotH

  const toggleSeries = (key: string) => {
    setHidden((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const activeGlobalIdx = hoverIdx !== null ? clampedOffset + hoverIdx : clampedOffset + Math.floor(effectiveSize / 2)

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          <div style={{ fontSize: 12, color: 'var(--ies-text-secondary)', marginTop: 2 }}>
            {subtitle}
          </div>
        </div>
        <div className="chart-toolbar">
          {totalLen > 24 && (
            <>
              <button
                className="btn btn--sm"
                disabled={clampedOffset <= 0}
                onClick={() => setOffset(Math.max(0, clampedOffset - 24))}
              >
                {lang === 'zh' ? '上一窗口' : 'Prev'}
              </button>
              <button
                className="btn btn--sm"
                disabled={clampedOffset + effectiveSize >= totalLen}
                onClick={() => setOffset(Math.min(totalLen - effectiveSize, clampedOffset + 24))}
              >
                {lang === 'zh' ? '下一窗口' : 'Next'}
              </button>
              <select
                className="demo-case-select"
                style={{ height: 28, fontSize: 12 }}
                value={effectiveSize}
                onChange={(e) => {
                  const next = Number(e.target.value)
                  setWindowSize(next)
                  setOffset(0)
                }}
              >
                {[24, 72, 168]
                  .filter((n) => n <= totalLen)
                  .map((n) => (
                    <option key={n} value={n}>
                      {lang === 'zh' ? `查看窗口 ${n} 步` : `Window ${n}h`}
                    </option>
                  ))}
              </select>
            </>
          )}
        </div>
      </div>

      <div className="card-body">
        <div className="chart-readout">
          <strong className="mono">{stepLabel(activeGlobalIdx, lang)}</strong>
          {series.map((s) => (
            <span key={s.key} style={{ opacity: hidden[s.key] ? 0.4 : 1 }}>
              <span
                className="legend-dot"
                style={{ background: s.colorVar, marginRight: 5, verticalAlign: 'middle' }}
              />
              {s.label[lang]}:{' '}
              <strong className="mono">
                {s.values[activeGlobalIdx]?.toFixed(s.unit === 'm³/h' ? 3 : 1)} {s.unit}
              </strong>
            </span>
          ))}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          style={{ display: 'block', userSelect: 'none' }}
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const relX = ((e.clientX - rect.left) / rect.width) * W - padL
            const frac = Math.max(0, Math.min(1, relX / plotW))
            setHoverIdx(Math.round(frac * (effectiveSize - 1)))
          }}
        >
          {/* Grid lines & left Y ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = leftMin + (leftMax - leftMin) * t
            const y = yLeft(val)
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="var(--ies-border)"
                  strokeDasharray={t === 0 ? undefined : '3 3'}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--ies-text-muted)"
                  className="mono"
                >
                  {Math.round(val)}
                </text>
              </g>
            )
          })}

          {/* Zero line if negative values exist */}
          {leftMin < 0 && (
            <line
              x1={padL}
              y1={yLeft(0)}
              x2={W - padR}
              y2={yLeft(0)}
              stroke="var(--ies-border-strong)"
              strokeWidth={1.2}
            />
          )}

          {/* Right Y axis ticks */}
          {rightUnit &&
            [0, 0.5, 1].map((t) => {
              const val = rightMin + (rightMax - rightMin) * t
              const y = yRight(val)
              return (
                <text
                  key={t}
                  x={W - padR + 8}
                  y={y + 4}
                  textAnchor="start"
                  fontSize="11"
                  fill="var(--ies-text-muted)"
                  className="mono"
                >
                  {rightUnit === 'SOC %' ? `${Math.round(val)}%` : val.toFixed(1)}
                </text>
              )
            })}

          {/* Unit captions */}
          <text x={padL} y={12} fontSize="10.5" fill="var(--ies-text-muted)">
            {leftUnit}
          </text>
          {rightUnit && (
            <text x={W - padR} y={12} textAnchor="end" fontSize="10.5" fill="var(--ies-text-muted)">
              {rightUnit}
            </text>
          )}

          {/* X ticks */}
          {Array.from({ length: 7 }, (_, i) => Math.round((i / 6) * (effectiveSize - 1))).map(
            (localIdx, k) => (
              <text
                key={k}
                x={xOf(localIdx)}
                y={H - 10}
                textAnchor="middle"
                fontSize="10.5"
                fill="var(--ies-text-muted)"
                className="mono"
              >
                {stepLabel(clampedOffset + localIdx, lang)}
              </text>
            ),
          )}

          {/* Series polylines */}
          {visibleSeries.map((s) => {
            const pts = Array.from({ length: effectiveSize }, (_, localIdx) => {
              const v = s.values[clampedOffset + localIdx]
              const y = s.axis === 'right' ? yRight(v) : yLeft(v)
              return `${xOf(localIdx).toFixed(1)},${y.toFixed(1)}`
            }).join(' ')
            return (
              <polyline
                key={s.key}
                fill="none"
                stroke={s.colorVar}
                strokeWidth={s.dashed ? 1.8 : 2.1}
                strokeDasharray={s.dashed ? '5 4' : undefined}
                points={pts}
              />
            )
          })}

          {/* Hover crosshair */}
          {hoverIdx !== null && (
            <line
              x1={xOf(hoverIdx)}
              y1={padT}
              x2={xOf(hoverIdx)}
              y2={padT + plotH}
              stroke="var(--ies-primary-text)"
              strokeWidth={1.1}
              strokeDasharray="3 3"
            />
          )}
        </svg>

        <div className="legend-row">
          {series.map((s) => (
            <button
              key={s.key}
              className={`legend-btn ${hidden[s.key] ? 'legend-btn--off' : ''}`}
              onClick={() => toggleSeries(s.key)}
            >
              <span className="legend-dot" style={{ background: s.colorVar }} />
              {s.label[lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
