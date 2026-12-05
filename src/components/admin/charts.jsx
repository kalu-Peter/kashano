import { useEffect, useRef, useState } from 'react'

// Small SVG/HTML chart pieces for the admin overview.
// Colours: validated categorical slots (see .viz tokens in index.css), text always in text tokens.

/** Round an axis maximum up to a clean value split into 4 steps. */
function niceScale(max) {
  if (max <= 0) return { top: 4, step: 1 }
  const raw = max / 4
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw)
  return { top: step * 4, step }
}

function useWidth(fallback = 640) {
  const ref = useRef(null)
  const [width, setWidth] = useState(fallback)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width]
}

/** Stat tile: label, value, optional change vs the previous period. Up is good for every metric here. */
export function StatTile({ label, value, previous, format, hero, deltaLabel }) {
  let delta = null
  if (previous != null && previous > 0) {
    const pct = Math.round(((value - previous) / previous) * 100)
    delta = { pct, dir: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat' }
  }
  return (
    <div className={`tile${hero ? ' tile-hero' : ''}`}>
      <span className="tile-label">{label}</span>
      <span className="tile-value">{format(value)}</span>
      {delta && (
        <span className={`tile-delta ${delta.dir}`}>
          <span aria-hidden="true">{delta.dir === 'up' ? '▲' : delta.dir === 'down' ? '▼' : '■'}</span>{' '}
          {delta.pct > 0 ? '+' : ''}{delta.pct}% <span className="tile-vs">{deltaLabel}</span>
        </span>
      )}
    </div>
  )
}

/** Single-series line chart over days, with crosshair tooltip (mouse, touch and arrow keys). */
export function LineChart({ points, ariaLabel, formatX, formatY, valueName }) {
  const [wrapRef, width] = useWidth()
  const [hover, setHover] = useState(null)
  const H = 230
  const pad = { l: 44, r: 48, t: 14, b: 30 }
  const innerW = width - pad.l - pad.r
  const innerH = H - pad.t - pad.b
  const n = points.length
  const { top, step } = niceScale(Math.max(0, ...points.map((p) => p.y)))
  const x = (i) => pad.l + (n > 1 ? (i * innerW) / (n - 1) : innerW / 2)
  const y = (v) => pad.t + innerH * (1 - v / top)

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join('')
  const area = n ? `${line}L${x(n - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z` : ''
  const ticks = Array.from({ length: 5 }, (_, i) => i * step)
  const xTickCount = Math.min(n, width < 520 ? 4 : 6)
  const xTicks = n ? [...new Set(Array.from({ length: xTickCount }, (_, i) => Math.round((i * (n - 1)) / Math.max(1, xTickCount - 1))))] : []

  function pick(clientX) {
    const rect = wrapRef.current.getBoundingClientRect()
    const rel = ((clientX - rect.left) * (width / rect.width) - pad.l) / (innerW || 1)
    setHover(Math.max(0, Math.min(n - 1, Math.round(rel * (n - 1)))))
  }

  function onKey(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    setHover((h) => {
      const start = h ?? n - 1
      return Math.max(0, Math.min(n - 1, start + (e.key === 'ArrowRight' ? 1 : -1)))
    })
  }

  const last = points[n - 1]
  const hp = hover != null ? points[hover] : null

  return (
    <div
      className="viz-line"
      ref={wrapRef}
      tabIndex={0}
      role="img"
      aria-label={ariaLabel}
      onPointerMove={(e) => pick(e.clientX)}
      onPointerDown={(e) => pick(e.clientX)}
      onPointerLeave={() => setHover(null)}
      onKeyDown={onKey}
      onBlur={() => setHover(null)}
    >
      <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} aria-hidden="true">
        {ticks.map((v) => (
          <g key={v}>
            <line className={v === 0 ? 'viz-axis' : 'viz-grid'} x1={pad.l} x2={width - pad.r} y1={y(v)} y2={y(v)} />
            <text className="viz-tick" x={pad.l - 8} y={y(v)} dy="0.32em" textAnchor="end">{formatY(v)}</text>
          </g>
        ))}
        {xTicks.map((i) => (
          <text key={i} className="viz-tick" x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>
            {formatX(points[i].x)}
          </text>
        ))}
        <path className="viz-area s1" d={area} />
        <path className="viz-stroke s1" d={line} />
        {hp && <line className="viz-cross" x1={x(hover)} x2={x(hover)} y1={pad.t} y2={y(0)} />}
        {last && (
          <>
            <circle className="viz-dot s1" cx={x(n - 1)} cy={y(last.y)} r="4.5" />
            <text className="viz-end" x={x(n - 1) + 9} y={y(last.y)} dy="0.32em">{formatY(last.y)}</text>
          </>
        )}
        {hp && hover !== n - 1 && <circle className="viz-dot s1" cx={x(hover)} cy={y(hp.y)} r="4.5" />}
      </svg>
      {hp && (
        <div
          className="viz-tip"
          style={{ left: `${(x(hover) / width) * 100}%`, transform: `translateX(${hover > n / 2 ? 'calc(-100% - 10px)' : '10px'})` }}
        >
          <span className="viz-tip-date">{formatX(hp.x, true)}</span>
          <span className="viz-tip-row"><i className="key s1" /><b>{formatY(hp.y)}</b> {valueName}</span>
        </div>
      )}
    </div>
  )
}

/** Horizontal bars, one series, value printed at the bar tip. */
export function BarList({ rows, format, ariaLabel }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="viz-bars" aria-label={ariaLabel}>
      {rows.map((r) => (
        <li key={r.label}>
          <span className="viz-bar-label">{r.label}</span>
          <span className="viz-bar-track">
            <span className="viz-bar s1" style={{ width: `calc((100% - 56px) * ${r.value / max})` }} />
            <span className="viz-bar-value">{format(r.value)}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Tall segmented bar: one whole split into parts. Each part keeps a fixed colour slot
 * (colour follows the entity). Hover or focus a part to read its name, count and share.
 */
export function SegmentedBar({ parts, format, unit, ariaLabel }) {
  const [active, setActive] = useState(null)
  const total = parts.reduce((s, p) => s + p.value, 0)
  const shown = parts.filter((p) => p.value > 0)
  const share = (v) => (total ? Math.round((v / total) * 100) : 0)
  const a = shown.find((p) => p.key === active)

  if (!total) return null

  return (
    <div className="viz-seg-wrap">
      <div className="viz-seg" role="group" aria-label={ariaLabel}>
        {shown.map((p) => (
          <span
            key={p.key}
            className={`viz-seg-part s${p.slot}`}
            style={{ flexGrow: p.value }}
            tabIndex={0}
            aria-label={`${p.label}: ${format(p.value)} ${unit} (${share(p.value)}%)`}
            onPointerEnter={() => setActive(p.key)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(p.key)}
            onBlur={() => setActive(null)}
          >
            {p.value / total >= 0.12 && `${share(p.value)}%`}
          </span>
        ))}
      </div>
      <ul className="viz-legend">
        {shown.map((p) => (
          <li key={p.key} className={active && active !== p.key ? 'dim' : ''}>
            <i className={`swatch s${p.slot}`} />
            {p.label} <span>{format(p.value)}{a?.key === p.key && ` · ${share(p.value)}%`}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Collapsible table view so every value is reachable without hovering. */
export function TableView({ summary, head, rows }) {
  return (
    <details className="viz-table">
      <summary>{summary}</summary>
      <div className="viz-table-scroll">
        <table>
          <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
