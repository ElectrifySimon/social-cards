import { CardBackdrop } from '../components/CardBackdrop'
import { CountUp } from '../components/CountUp'
import { Spark } from '../components/Spark'
import { parseSeries } from '../lib/format'
import { rise } from '../lib/timeline'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

export function StatCard({ c, w, h, t }: { c: Content; w: number; h: number; t: number }) {
  const decimals = Number.isInteger(c.value) ? 0 : 1
  const pts = parseSeries(c.csv)
  const first = pts[0]?.value ?? 0
  const delta = first ? Math.round(((c.value - first) / Math.abs(first)) * 100) : 0
  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h, ...themeVars(c) }}>
      <CardBackdrop w={w} h={h} seed={31} animate={false} effect={c.effect} accent={c.accent} bg={c.bg} />
      <div className="frame" />
      <div className="card__top" style={rise(t, 0, 0.18)}>
        <div className="kicker">{c.kicker || 'THE NUMBER'}</div>
        <div className="date-pill">{c.source}</div>
      </div>

      <div className="stat__value" style={rise(t, 0.06, 0.4, 22)}>
        <CountUp value={c.value} decimals={decimals} t={t} />
        <span className="stat__unit">{c.unit}</span>
      </div>

      <p className="take" style={rise(t, 0.34, 0.62)}>{c.takeaway}</p>

      {delta !== 0 && (
        <div className="delta" style={rise(t, 0.46, 0.66, 10)}>
          <span className="delta__arrow">{delta > 0 ? '▲' : '▼'}</span>
          {Math.abs(delta)}% since {pts[0]?.label}
        </div>
      )}

      <div className="spark" style={rise(t, 0.5, 0.8, 14)}>
        <Spark csv={c.csv} w={880} h={120} accent={c.accent} />
      </div>

      <div className="card__foot" style={rise(t, 0.62, 0.84)}>
        <div className="byline">
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
      </div>
      <div className="grain" />
    </div>
  )
}
