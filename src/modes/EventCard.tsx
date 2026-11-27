import { CardBackdrop } from '../components/CardBackdrop'
import portrait from '../assets/portrait.png'
import { rise } from '../lib/timeline'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

export function EventCard({ c, w, h, t }: { c: Content; w: number; h: number; t: number }) {
  const n = c.headline.length
  const shrink = c.portraitPos === 'left' ? 0.76 : 1
  const size = Math.round((n > 74 ? 51 : n > 58 ? 58 : n > 42 ? 68 : n > 28 ? 77 : 85) * shrink)
  return (
    <div
      className={'card' + (h < w * 1.1 ? ' is-square' : '') + (c.portraitPos === 'left' ? ' p-left' : '')}
      style={{ width: w, height: h, ...themeVars(c), ['--portrait-w' as string]: String(c.portraitScale) } as React.CSSProperties}
    >
      <CardBackdrop w={w} h={h} animate={false} effect={c.effect} accent={c.accent} bg={c.bg} />
      <div className="frame" />
      <i className="tick tl" /><i className="tick tr" /><i className="tick bl" /><i className="tick br" />

      <div className="card__top" style={rise(t, 0, 0.18)}>
        <div className="kicker">{c.kicker || 'SPEAKING AT'}</div>
        <div className="date-pill">{c.date}</div>
      </div>

      <h1 className="headline" style={{ fontSize: size, ...rise(t, 0.06, 0.42) }}>{c.headline}</h1>
      <div className="sub" style={rise(t, 0.24, 0.52)}>{c.sub}</div>

      {c.portraitPos !== 'none' && (
        <div
          className={'portrait-wrap ' + c.portraitPos}
          style={{ width: `${c.portraitScale}%`, ...rise(t, 0.28, 0.86, 30, 0.04) }}
        >
          <img className="portrait" src={portrait} alt="" />
        </div>
      )}

      <div className="foot-rule" style={rise(t, 0.46, 0.62, 10)} />
      <div className="card__foot" style={rise(t, 0.5, 0.72)}>
        <div className="byline">
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
      </div>
      <div className="grain" />
    </div>
  )
}
