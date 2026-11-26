import { CountUp } from '../components/CountUp'
import type { Content } from '../lib/types'

export function StatCard({ c, w, h, play }: { c: Content; w: number; h: number; play: boolean }) {
  const decimals = Number.isInteger(c.value) ? 0 : 1
  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h }}>
      <div className="card__glow" />
      <div className="card__grid" />
      <div className="card__top stat__kicker">
        <div className="kicker">{c.kicker || 'THE NUMBER'}</div>
        <div className="date">{c.source}</div>
      </div>
      <div className="stat__value">
        <CountUp value={c.value} decimals={decimals} play={play} />
        <span className="stat__unit">{c.unit}</span>
      </div>
      <p className="take">{c.takeaway}</p>
      <div className="spark">
        <div className="rule" />
        <div className="card__foot">
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
      </div>
    </div>
  )
}
