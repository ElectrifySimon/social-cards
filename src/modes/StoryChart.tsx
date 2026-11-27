import { useState } from 'react'
import { CardBackdrop } from '../components/CardBackdrop'
import { EChart, type Anchor } from '../components/EChart'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

export function StoryChart({ c, w, h, animate }: { c: Content; w: number; h: number; animate: boolean }) {
  const [anchors, setAnchors] = useState<Anchor[]>([])
  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h, ...themeVars(c) }}>
      <CardBackdrop w={w} h={h} seed={53} animate={animate} effect={c.effect} accent={c.accent} bg={c.bg} />
      <div className="frame" />
      <div className="card__top">
        <div className="kicker">{c.kicker || 'THE CHART'}</div>
        <div className="date-pill">{c.date}</div>
      </div>

      <h1 className="chart-head">{c.headline}</h1>
      <div className="chart-sub">{c.sub}</div>

      <div className="chart-body">
        <div className="chart-wrap">
          <EChart c={c} w={912} h={470} onAnchors={setAnchors} />
          {anchors.map((a, i) => (
            <div key={i} className={'anno' + (a.up ? ' up' : ' down')} style={{ left: a.x, top: a.y }}>
              <span className="anno__dot" />
              <span className="anno__line" />
              <span className="anno__text">{a.title}</span>
            </div>
          ))}
        </div>
        <div className="source">{c.source}</div>
        <div className="card__foot">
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
