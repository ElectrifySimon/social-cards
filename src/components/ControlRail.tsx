import type { Content, Format, Mode } from '../lib/types'

type Props = {
  c: Content
  set: (patch: Partial<Content>) => void
  onCopy: () => void
  onDownload: () => void
  busy: boolean
  toast: string
}

const MODES: { id: Mode; label: string }[] = [
  { id: 'event', label: 'Event' },
  { id: 'stat', label: 'Number' },
  { id: 'chart', label: 'Chart' },
]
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

export function ControlRail({ c, set, onCopy, onDownload, busy, toast }: Props) {
  return (
    <aside className="rail">
      <div className="brand">
        Social cards
        <small>Event, number and story-chart cards. Exported at exact pixels.</small>
      </div>

      <div className="seg">
        {MODES.map((m) => (
          <button key={m.id} aria-pressed={c.mode === m.id} onClick={() => set({ mode: m.id })}>{m.label}</button>
        ))}
      </div>
      <div className="seg">
        {FORMATS.map((f) => (
          <button key={f.id} aria-pressed={c.format === f.id} onClick={() => set({ format: f.id })}>{f.label}</button>
        ))}
      </div>

      <div className="group">
        <h2>Card</h2>
        <Field label="Kicker" value={c.kicker} onChange={(v) => set({ kicker: v })} />
        <Field label="Headline" value={c.headline} rows={2} onChange={(v) => set({ headline: v })} />
        {c.mode === 'event' && (
          <>
            <Field label="Subline" value={c.sub} onChange={(v) => set({ sub: v })} />
            <Field label="Date" value={c.date} onChange={(v) => set({ date: v })} />
          </>
        )}
        {c.mode === 'stat' && (
          <>
            <Field label="Value" value={String(c.value)} onChange={(v) => set({ value: Number(v.replace(/[^0-9.-]/g, '')) || 0 })} />
            <Field label="Unit" value={c.unit} onChange={(v) => set({ unit: v })} />
            <Field label="Takeaway" value={c.takeaway} rows={3} onChange={(v) => set({ takeaway: v })} />
            <Field label="Source" value={c.source} onChange={(v) => set({ source: v })} />
          </>
        )}
        {c.mode === 'chart' && (
          <>
            <Field label="Subline" value={c.sub} onChange={(v) => set({ sub: v })} />
            <Field label="Series, label,value per line" value={c.csv} rows={7} onChange={(v) => set({ csv: v })} />
            <Field label="Callouts, point,text per line" value={c.callouts} rows={3} onChange={(v) => set({ callouts: v })} />
            <Field label="Source" value={c.source} onChange={(v) => set({ source: v })} />
          </>
        )}
      </div>

      <div className="group">
        <h2>Byline</h2>
        <Field label="Name" value={c.who} onChange={(v) => set({ who: v })} />
        <Field label="Affiliation" value={c.where} onChange={(v) => set({ where: v })} />
      </div>

      <div className="actions">
        <button className="btn primary" onClick={onCopy} disabled={busy}>Copy PNG</button>
        <button className="btn" onClick={onDownload} disabled={busy}>Download</button>
      </div>
      <div className="toast">{toast}</div>
      <div className="hint">
        Count-ups and the typed headline are preview only. Export freezes every value at its final state.
      </div>
    </aside>
  )
}
