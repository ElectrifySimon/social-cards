import { CardBackdrop } from '../components/CardBackdrop'
import { CountUp } from '../components/CountUp'
import { Spark } from '../components/Spark'
import { parseSeries } from '../lib/format'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

export function StatCard({ c, w, h, play }: { c: Content; w: number; h: number; play: boolean }) {
  const decimals = Number.isInteger(c.value) ? 0 : 1
  const pts = parseSeries(c.csv)
  const first = pts[0]?.value ?? 0
  const delta = first ? Math.round(((c.value - first) / Math.abs(first)) * 100) : 0
  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h, ...themeVars(c) }}>
      <CardBackdrop w={w} h={h} seed={31} animate={play} effect={c.effect} accent={c.accent} bg={c.bg} />
      <div className="frame" />
      <div className="card__top">
        <div className="kicker">{c.kicker || 'THE NUMBER'}</div>
        <div className="date-pill">{c.source}</div>
      </div>

      <div className="stat__value">
        <span className="ghost" aria-hidden="true"><CountUp value={c.value} decimals={decimals} play={play} /></span>
        <CountUp value={c.value} decimals={decimals} play={play} />
        <span className="stat__unit">{c.unit}</span>
      </div>

      <p className="take">{c.takeaway}</p>

      {delta !== 0 && (
        <div className="delta">
          <span className="delta__arrow">{delta > 0 ? '▲' : '▼'}</span>
          {Math.abs(delta)}% since {pts[0]?.label}
        </div>
      )}

      <div className="spark">
        <Spark csv={c.csv} w={880} h={120} accent={c.accent} />
      </div>

      <div className="card__foot">
        <div className="byline">
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
      </div>
      <div className="grain" />
    </div>
  )
}
