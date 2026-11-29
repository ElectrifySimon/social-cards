import { PORTRAITS, presetIdFor } from '../lib/portraits'
import { toWhiteQr } from '../lib/qr'
import { ACCENTS, EFFECTS, FONTS, GROUNDS, PALETTES, type Content, type Effect, type FontId, type Format } from '../lib/types'

type Props = {
  c: Content
  set: (patch: Partial<Content>) => void
  onCopy: () => void
  onDownload: () => void
  onGif: () => void
  onReplay: () => void
  busy: boolean
  toast: string
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}

const FORMATS: { id: Format; label: string }[] = [
  { id: '4:5', label: '4:5' },
  { id: '1:1', label: '1:1' },
]

function Field(props: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      {props.rows ? (
        <textarea rows={props.rows} value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      ) : (
        <input value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      )}
    </label>
  )
}

function Swatches(props: { values: string[]; current: string; onPick: (v: string) => void }) {
  return (
    <div className="swatches">
      {props.values.map((v) => (
        <button
          key={v}
          className={'swatch' + (v.toLowerCase() === props.current.toLowerCase() ? ' on' : '')}
          style={{ background: v }}
          onClick={() => props.onPick(v)}
          aria-label={v}
        />
      ))}
    </div>
  )
}

export function ControlRail({ c, set, onCopy, onDownload, onGif, onReplay, busy, toast, theme, onToggleTheme }: Props) {
  return (
    <aside className="rail">
      <div className="brandrow">
        <div className="brand">
          Event card
          <small>Speaker card for a session, panel or talk. Saved at exact size.</small>
        </div>
        <button
          className="ui-toggle"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch the interface to light' : 'Switch the interface to dark'}
          title={theme === 'dark' ? 'Light interface' : 'Dark interface'}
        >
          {theme === 'dark' ? '\u2600' : '\u263E'}
        </button>
      </div>

      <div className="seg">
        {FORMATS.map((f) => (
          <button key={f.id} aria-pressed={c.format === f.id} onClick={() => set({ format: f.id })}>{f.label}</button>
        ))}
      </div>

      <div className="group">
        <h2>Style</h2>
        <label className="field">
          <span>Colours</span>
          <select
            value={PALETTES.find((p) => p.accent.toLowerCase() === c.accent.toLowerCase())?.id ?? 'custom'}
            onChange={(e) => {
              const p = PALETTES.find((x) => x.id === e.target.value)
              if (p) set({ accent: p.accent, bg: p.bg })
            }}
          >
            {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            <option value="custom">Custom</option>
          </select>
        </label>

        <label className="field">
          <span>Font</span>
          <select value={c.font} onChange={(e) => set({ font: e.target.value as FontId })}>
            {FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </label>

        
        <label className="field">
          <span>Photo position</span>
          <select value={c.portraitPos} onChange={(e) => set({ portraitPos: e.target.value as Content['portraitPos'] })}>
            <option value="right">Right</option>
            <option value="left">Left</option>
            <option value="none">None</option>
          </select>
        </label>

        <label className="field">
          <span>Photo</span>
          <select
            value={presetIdFor(c.portraitSrc)}
            onChange={(e) => {
              const next = PORTRAITS.find((p) => p.id === e.target.value)
              if (next) set({ portraitSrc: next.src })
            }}
          >
            {PORTRAITS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            {presetIdFor(c.portraitSrc) === 'custom' && <option value="custom">Uploaded photo</option>}
          </select>
        </label>

        <div className="field upload">
          <span>Upload a photo</span>
          <div className="upload__row">
            <input
              type="file"
              accept="image/png,image/webp,image/avif"
              onChange={(e) => {
                const file = e.target.files && e.target.files[0]
                if (!file) return
                const reader = new FileReader()
                reader.onload = () => set({ portraitSrc: String(reader.result || '') })
                reader.readAsDataURL(file)
              }}
            />
            {c.portraitSrc ? (
              <button className="upload__clear" type="button" onClick={() => set({ portraitSrc: '' })}>Start over</button>
            ) : null}
          </div>
          <div className="hint">PNG or WebP with a transparent background. Stays on your device, never uploaded.</div>
        </div>

        <div className="field upload">
          <span>QR code</span>
          <div className="upload__row">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) => {
                const file = e.target.files && e.target.files[0]
                if (!file) return
                const reader = new FileReader()
                reader.onload = async () => {
                  const raw = String(reader.result || '')
                  set({ qrSrc: await toWhiteQr(raw) })
                }
                reader.readAsDataURL(file)
              }}
            />
            {c.qrSrc ? (
              <button className="upload__clear" type="button" onClick={() => set({ qrSrc: '' })}>Start over</button>
            ) : null}
          </div>
          <div className="hint">Shown under the date on event cards, on a white plate so it scans.</div>
        </div>

        {c.portraitPos !== 'none' && (
          <label className="field">
            <span>Photo size {c.portraitScale}%</span>
            <input
              type="range" min={38} max={c.portraitPos === 'left' ? 56 : 92} step={1}
              value={c.portraitScale}
              onChange={(e) => set({ portraitScale: Number(e.target.value) })}
            />
          </label>
        )}

        <label className="field">
          <span>Backdrop</span>
          <select value={c.effect} onChange={(e) => set({ effect: e.target.value as Effect })}>
            {EFFECTS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </label>

        <div className="field">
          <span>Accent colour</span>
          <div className="picker">
            <input type="color" value={c.accent} onChange={(e) => set({ accent: e.target.value })} />
            <Swatches values={ACCENTS} current={c.accent} onPick={(v) => set({ accent: v })} />
          </div>
        </div>

        <div className="field">
          <span>Background colour</span>
          <div className="picker">
            <input type="color" value={c.bg} onChange={(e) => set({ bg: e.target.value })} />
            <Swatches values={GROUNDS} current={c.bg} onPick={(v) => set({ bg: v })} />
          </div>
        </div>
        <div className="hint">Dark and light grounds both work: the type and the line colours switch automatically.</div>
      </div>

      <div className="group">
        <h2>Text</h2>
        <Field label="Small label" value={c.kicker} onChange={(v) => set({ kicker: v })} />
        <Field label="Headline" value={c.headline} rows={2} onChange={(v) => set({ headline: v })} />
        {c.mode === 'event' && (
          <>
            <Field label="Supporting line" value={c.sub} onChange={(v) => set({ sub: v })} />
            <Field label="Date" value={c.date} onChange={(v) => set({ date: v })} />
          </>
        )}
                      </div>

      <div className="group">
        <h2>Footer</h2>
        <Field label="Name" value={c.who} onChange={(v) => set({ who: v })} />
        <Field label="Affiliation" value={c.where} onChange={(v) => set({ where: v })} />
      </div>

      <div className="actions">
        <button className="btn primary" onClick={onCopy} disabled={busy}>Copy image</button>
        <button className="btn" onClick={onDownload} disabled={busy}>Download image</button>
        <button className="btn" onClick={onGif} disabled={busy}>Save as GIF</button>
        <button className="btn ghost" onClick={onReplay} disabled={busy}>Play again</button>
      </div>
      <div className="toast">{toast}</div>
      <div className="hint">
        Count-ups and the typed headline are preview only. Export freezes every value at its final state.
      </div>
    </aside>
  )
}
