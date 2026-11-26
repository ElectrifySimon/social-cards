import { parseCallouts, parseSeries, scaleLinear } from '../lib/format'
import type { Content } from '../lib/types'

const W = 928
const H = 470
const P = { t: 26, r: 26, b: 46, l: 26 }

export function StoryChart({ c, w, h }: { c: Content; w: number; h: number }) {
  const pts = parseSeries(c.csv)
  const calls = parseCallouts(c.callouts)
  const vals = pts.map((p) => p.value)
  const min = Math.min(...vals, 0)
  const max = Math.max(...vals, 1)
  const x = scaleLinear(0, Math.max(1, pts.length - 1), P.l, W - P.r)
  const y = scaleLinear(min, max, H - P.b, P.t)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = pts.length
    ? `M${x(0)},${H - P.b} ` + pts.map((p, i) => `L${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ') + ` L${x(pts.length - 1)},${H - P.b} Z`
    : ''
  const ticks = [0, 0.5, 1]

  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h }}>
      <div className="card__glow" />
      <div className="card__grid" />
      <div className="card__top">
        <div className="kicker">{c.kicker || 'THE CHART'}</div>
        <div className="date">{c.date}</div>
      </div>
      <h1 className="chart-head">{c.headline}</h1>
      <div className="chart-sub">{c.sub}</div>
      <div className="chart-body">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={c.headline}>
          <defs>
            <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cdff4a" stopOpacity="0.30" />
              <stop offset="100%" stopColor="#cdff4a" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => {
            const gy = P.t + t * (H - P.t - P.b)
            return <line key={t} x1={P.l} x2={W - P.r} y1={gy} y2={gy} stroke="rgba(255,255,255,.09)" strokeWidth="1" />
          })}
          {area ? <path d={area} fill="url(#fill)" /> : null}
          {line ? <path d={line} fill="none" stroke="#cdff4a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" /> : null}
          {pts.map((p, i) =>
            i === pts.length - 1 ? (
              <circle key={i} cx={x(i)} cy={y(p.value)} r="7" fill="#cdff4a" stroke="#08090b" strokeWidth="3" />
            ) : null
          )}
          {calls.map((call, k) => {
            const i = Math.min(call.index, Math.max(0, pts.length - 1))
            if (!pts[i]) return null
            const cxp = x(i)
            const cyp = y(pts[i].value)
            const up = cyp > P.t + 120
            const bw = Math.min(300, 26 + call.title.length * 12)
            const bx = Math.min(Math.max(cxp - bw / 2, P.l), W - P.r - bw)
            const by = up ? cyp - 96 : cyp + 40
            return (
              <g key={k}>
                <line x1={cxp} y1={cyp} x2={cxp} y2={up ? by + 54 : by} stroke="rgba(205,255,74,.55)" strokeWidth="1.5" strokeDasharray="4 4" />
                <rect x={bx} y={by} width={bw} height="54" rx="8" fill="#0f1216" stroke="rgba(205,255,74,.35)" />
                <text x={bx + 16} y={by + 34} fill="#f2f3f5" fontSize="21" fontFamily="ui-sans-serif,system-ui,sans-serif">{call.title}</text>
                <text x={cxp} y={cyp - 14} fill="#cdff4a" fontSize="19" textAnchor="middle" fontFamily="ui-monospace,monospace">{pts[i].value}</text>
              </g>
            )
          })}
          {pts.length > 1 ? (
            <>
              <text x={P.l} y={H - 14} fill="#767c85" fontSize="19" fontFamily="ui-monospace,monospace">{pts[0].label}</text>
              <text x={W - P.r} y={H - 14} fill="#767c85" fontSize="19" textAnchor="end" fontFamily="ui-monospace,monospace">{pts[pts.length - 1].label}</text>
            </>
          ) : null}
        </svg>
        <div className="source">{c.source}</div>
        <div className="rule" />
        <div className="card__foot">
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
      </div>
    </div>
  )
}
