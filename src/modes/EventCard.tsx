import { CardBackdrop } from '../components/CardBackdrop'
import portrait from '../assets/portrait.png'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

export function EventCard({ c, w, h, animate }: { c: Content; w: number; h: number; animate: boolean }) {
  const n = c.headline.length
  const size = n > 74 ? 51 : n > 58 ? 58 : n > 42 ? 68 : n > 28 ? 77 : 85
  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h, ...themeVars(c) }}>
      <CardBackdrop w={w} h={h} animate={animate} effect={c.effect} accent={c.accent} bg={c.bg} />
      <div className="frame" />
      <i className="tick tl" /><i className="tick tr" /><i className="tick bl" /><i className="tick br" />

      <div className="card__top">
        <div className="kicker">{c.kicker || 'SPEAKING AT'}</div>
        <div className="date-pill">{c.date}</div>
      </div>

      <h1 className="headline" style={{ fontSize: size }}>{c.headline}</h1>
      <div className="sub">{c.sub}</div>

      <img className="portrait" src={portrait} alt="" />

      <div className="foot-rule" />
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
