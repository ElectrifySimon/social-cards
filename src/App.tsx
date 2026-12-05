import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ControlRail } from './components/ControlRail'
import { Stage } from './components/Stage'
import { EventCard } from './modes/EventCard'
import { cardBlob, copyPng, downloadBlob } from './lib/export'
import { recordGif } from './lib/gif'
import { slug } from './lib/format'
import { loadContent, saveContent } from './lib/store'
import { presetScale } from './lib/portraits'
import { DURATION } from './lib/timeline'
import { DIMS, type Content } from './lib/types'

const GIF_FRAMES = 32
const GIF_HOLD = 2000  // ms held on the finished frame, so the loop rests
const GIF_DELAY = 50

export default function App() {
  const [c, setC] = useState<Content>(loadContent)
  const [t, setT] = useState(1)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [uiTheme, setUiTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('social-cards:theme')
    return saved === 'light' ? 'light' : 'dark'
  })
  const card = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const lastRightScale = useRef(74)
  const dims = DIMS[c.format]

  useEffect(() => { saveContent(c) }, [c])
  useEffect(() => {
    document.documentElement.dataset.theme = uiTheme
    localStorage.setItem('social-cards:theme', uiTheme)
  }, [uiTheme])

  const replay = useCallback(() => {
    cancelAnimationFrame(raf.current)
    // rAF never fires in a hidden tab, so the card would sit blank at t=0.
    // Render the finished state instead of an animation nobody can see.
    if (document.hidden) { setT(1); return }
    const start = performance.now()
    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION)
      setT(p)
      if (p < 1) raf.current = requestAnimationFrame(loop)
    }
    setT(0)
    raf.current = requestAnimationFrame(loop)
  }, [])

  useEffect(() => { replay() }, [c.mode, c.format, c.portraitPos, replay])
  useEffect(() => {
    const onVisible = () => { if (!document.hidden) setT((v) => (v < 1 ? 1 : v)) }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const set = (patch: Partial<Content>) => setC((prev) => {
    const next = { ...prev, ...patch }
    if (prev.portraitPos === 'right' && prev.portraitScale > 0) lastRightScale.current = prev.portraitScale
    if (next.portraitPos === 'right' && prev.portraitPos === 'left') next.portraitScale = lastRightScale.current
    // a bundled cut-out brings its own width for the format, and it beats the remembered one
    if (patch.portraitSrc !== undefined || patch.format !== undefined) {
      const fit = presetScale(next.portraitSrc, next.format)
      if (fit !== null) next.portraitScale = fit
    }
    if (next.portraitPos === 'right') lastRightScale.current = next.portraitScale
    return next
  })

  const base = useMemo(
    () => `${new Date().toISOString().slice(0, 10)}-${c.mode}-${slug(c.headline || c.takeaway)}`,
    [c.mode, c.headline, c.takeaway]
  )

  async function render(): Promise<Blob | null> {
    if (!card.current) return null
    setBusy(true)
    try {
      return await cardBlob(card.current, c.bg)
    } catch (err) {
      setToast('Export failed: ' + (err instanceof Error ? err.message : String(err)))
      return null
    } finally {
      setBusy(false)
    }
  }

  async function onCopy() {
    const blob = await render()
    if (!blob) return
    const ok = await copyPng(blob)
    if (ok) setToast('Image copied')
    else { downloadBlob(blob, base + '.png'); setToast('Copied image blocked, so it was downloaded') }
  }

  async function onDownload() {
    const blob = await render()
    if (!blob) return
    downloadBlob(blob, base + '.png')
    setToast('Image saved')
  }

  async function onGif() {
    if (!card.current) return
    cancelAnimationFrame(raf.current)
    setBusy(true)
    setToast('Rendering animation')
    try {
      const out = await recordGif(card.current, setT, GIF_FRAMES, GIF_DELAY, c.bg, (done, total) => {
        setToast(`Rendering ${done}/${total}`)
      }, GIF_HOLD)
      downloadBlob(out.blob, base + '.gif')
      setToast(`GIF ${out.w}x${out.h}, ${out.frames} frames, ${(out.blob.size / 1048576).toFixed(1)} MB`)
    } catch (err) {
      setToast('Animation failed: ' + (err instanceof Error ? err.message : String(err)))
      setT(1)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>
    w.__exportPng = async () => {
      const blob = await render()
      if (!blob) return null
      const v = new DataView(await blob.arrayBuffer())
      return { bytes: blob.size, w: v.getUint32(16), h: v.getUint32(20) }
    }
    w.__exportGif = onGif
    w.__setTimeline = (v: number) => setT(v)
  })

  return (
    <div className="app">
      <ControlRail c={c} set={set} onCopy={onCopy} onDownload={onDownload} onGif={onGif} onReplay={replay} busy={busy} toast={toast} theme={uiTheme} onToggleTheme={() => setUiTheme((v) => (v === 'dark' ? 'light' : 'dark'))} />
      <Stage w={dims.w} h={dims.h}>
        <div ref={card} className="sheet">
          {c.mode === 'event' && <EventCard c={c} w={dims.w} h={dims.h} t={t} />}
        </div>
      </Stage>
    </div>
  )
}
