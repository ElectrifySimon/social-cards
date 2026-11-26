import portrait from '../assets/portrait.png'
import type { Content } from '../lib/types'

export function EventCard({ c, w, h }: { c: Content; w: number; h: number }) {
  const n = c.headline.length
  const size = n > 72 ? 56 : n > 56 ? 64 : n > 40 ? 74 : n > 26 ? 84 : 92
  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h }}>
      <div className="card__glow" />
      <div className="card__grid" />
      <div className="card__top">
        <div className="kicker">{c.kicker || 'SPEAKING AT'}</div>
        <div className="date">{c.date}</div>
      </div>
      <h1 className="headline" style={{ fontSize: size }}>{c.headline}</h1>
      <div className="sub">{c.sub}</div>
      <img className="portrait" src={portrait} alt="" />
      <div className="rule" />
      <div className="card__foot">
        <div className="who">{c.who}</div>
        <div className="where">{c.where}</div>
      </div>
    </div>
  )
}
