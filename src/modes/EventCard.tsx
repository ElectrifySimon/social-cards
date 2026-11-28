import { CardBackdrop } from '../components/CardBackdrop'
import { DEFAULT_PORTRAIT, presetIdFor } from '../lib/portraits'
import { rise } from '../lib/timeline'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

export function EventCard({ c, w, h, t }: { c: Content; w: number; h: number; t: number }) {
  const n = c.headline.length
  const ladder = n > 74 ? 50 : n > 58 ? 57 : n > 42 ? 66 : n > 28 ? 75 : 84
  // a left portrait eats the reading column, so the type has to be fitted to the
  // width it actually gets, not just to the character count
  // on the left the copy sits above the figure, in a column of 44% to 92%
  const gutters = h < w * 1.1 ? 26 + 72 : 34 + 86
  const room = c.portraitPos === 'left' ? w * 0.44 : w * 0.62
  const fit = Math.min(1, Math.max(0.55, room / (w * 0.40)))
  const size = Math.round(ladder * (c.portraitPos === 'left' ? fit : 1))
  const portrait = c.portraitSrc || DEFAULT_PORTRAIT
  const portraitId = presetIdFor(c.portraitSrc)
  return (
    <div
      className={'card ev' + (h < w * 1.1 ? ' is-square' : '') + (c.portraitPos === 'left' ? ' p-left' : '')}
      data-qr={c.qrSrc ? 'on' : 'off'}
      data-portrait={portraitId}
      style={{ width: w, height: h, ...themeVars(c), ['--portrait-w' as string]: String(c.portraitScale) } as React.CSSProperties}
    >
      <CardBackdrop w={w} h={h} effect={c.effect} accent={c.accent} bg={c.bg} t={t} />

      <div className="ev-side" style={rise(t, 0.04, 0.3)}>
        <span>{c.kicker || 'EVENT'}</span>
      </div>

      <header className="card__top ev-meta" style={rise(t, 0, 0.2)}>
        <span className="ev-meta__type">{c.kicker || 'SPEAKING AT'}</span>
        <span className="ev-meta__date">{c.date}</span>
      </header>

      {c.qrSrc ? (
        <div className="ev-qr" style={rise(t, 0.42, 0.68, 14)}>
          <img src={c.qrSrc} alt="" />
        </div>
      ) : null}

      <div className="ev-copy">
        <h1 className="headline" style={{ fontSize: size, ...rise(t, 0.08, 0.44) }}>{c.headline}</h1>
        <p className="sub" style={rise(t, 0.26, 0.54)}>{c.sub}</p>
      </div>

      <div className="foot-rule" style={rise(t, 0.44, 0.6, 8)} />

      {c.portraitPos !== 'none' && (
        <>
          {/* the vertical rule between copy and portrait read as a seam: removed */}

          <div
            className={'portrait-wrap ' + c.portraitPos}
            style={{ width: `${c.portraitScale}%`, ...rise(t, 0.3, 0.88, 30, 0.03) }}
          >
            <img className="portrait" src={portrait} alt="" />
          </div>
        </>
      )}

      <footer className="card__foot" style={rise(t, 0.52, 0.74)}>
        <div className="byline">
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
      </footer>

      <div className="grain" />
    </div>
  )
}
