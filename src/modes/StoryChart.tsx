import { CardBackdrop } from '../components/CardBackdrop'
import { parseCallouts, parseSeries, scaleLinear } from '../lib/format'
import type { Content } from '../lib/types'

const W = 928
const H = 430
const P = { t: 20, r: 96, b: 44, l: 16 }

export function StoryChart({ c, w, h, animate }: { c: Content; w: number; h: number; animate: boolean }) {
  const pts = parseSeries(c.csv)
  const calls = parseCallouts(c.callouts)
  const vals = pts.map((p) => p.value)
  const min = Math.min(...vals, 0)
  const max = Math.max(...vals, 1)
  const x = scaleLinear(0, Math.max(1, pts.length - 1), P.l, W - P.r)
  const y = scaleLinear(min, max * 1.08, H - P.b, P.t)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = pts.length
    ? `M${x(0)},${H - P.b} ` + pts.map((p, i) => `L${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ') + ` L${x(pts.length - 1)},${H - P.b} Z`
    : ''

  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h }}>
      <CardBackdrop w={w} h={h} seed={53} animate={animate} />
      <div className="frame" />
      <div className="card__top">
        <div className="kicker">{c.kicker || 'THE CHART'}</div>
        <div className="date-pill">{c.date}</div>
      </div>

      <h1 className="chart-head">{c.headline}</h1>
      <div className="chart-sub">{c.sub}</div>

      <div className="chart-body">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={c.headline}>
          <defs>
            <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cdff4a" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#cdff4a" stopOpacity="0" />
            </linearGradient>
            <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="10" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {[0, 0.5, 1].map((t) => {
            const gy = P.t + t * (H - P.t - P.b)
            const gv = Math.round(max * 1.08 - t * (max * 1.08 - min))
            return (
              <g key={t}>
                <line x1={P.l} x2={W - P.r} y1={gy} y2={gy} stroke="rgba(255,255,255,.10)" strokeWidth="1" />
                <text x={W - P.r + 14} y={gy + 6} fill="#767c85" fontSize="18" fontFamily="ui-monospace,monospace">{gv}</text>
              </g>
            )
          })}

          {area ? <path d={area} fill="url(#fill)" /> : null}
          {line ? <path d={line} fill="none" stroke="#cdff4a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" /> : null}

          {pts.map((p, i) =>
            i === pts.length - 1 ? (
              <g key={i}>
                <circle cx={x(i)} cy={y(p.value)} r="16" fill="#cdff4a" opacity="0.20" />
                <circle cx={x(i)} cy={y(p.value)} r="7" fill="#cdff4a" stroke="#07080a" strokeWidth="3" />
              </g>
            ) : null
          )}

          {calls.map((call, k) => {
            const i = Math.min(call.index, Math.max(0, pts.length - 1))
            if (!pts[i]) return null
            const cxp = x(i)
            const cyp = y(pts[i].value)
            const up = cyp > P.t + 130
            const bw = Math.min(290, 34 + call.title.length * 11)
            const bx = Math.min(Math.max(cxp - bw / 2, P.l), W - P.r - bw)
            const by = up ? cyp - 100 : cyp + 44
            return (
              <g key={k}>
                <line x1={cxp} y1={cyp} x2={cxp} y2={up ? by + 56 : by} stroke="rgba(205,255,74,.5)" strokeWidth="1.5" strokeDasharray="4 4" />
                <rect x={bx} y={by} width={bw} height="56" rx="9" fill="#0d1014" stroke="rgba(205,255,74,.32)" />
                <rect x={bx} y={by} width="4" height="56" rx="2" fill="#cdff4a" />
                <text x={bx + 18} y={by + 36} fill="#f2f3f5" fontSize="20" fontFamily="ui-sans-serif,system-ui,sans-serif">{call.title}</text>
              </g>
            )
          })}

          {pts.length > 1 ? (
            <>
              <text x={P.l} y={H - 12} fill="#767c85" fontSize="18" fontFamily="ui-monospace,monospace">{pts[0].label}</text>
              <text x={W - P.r} y={H - 12} fill="#767c85" fontSize="18" textAnchor="end" fontFamily="ui-monospace,monospace">{pts[pts.length - 1].label}</text>
            </>
          ) : null}
        </svg>

        <div className="source">{c.source}</div>
        <div className="card__foot">
          <div className="mono-badge">SB</div>
          <div className="byline">
            <div className="who">{c.who}</div>
            <div className="where">{c.where}</div>
          </div>
        </div>
      </div>
      <div className="grain" />
    </div>
  )
}
