import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ControlRail } from './components/ControlRail'
import { Stage } from './components/Stage'
import { EventCard } from './modes/EventCard'
import { StatCard } from './modes/StatCard'
import { StoryChart } from './modes/StoryChart'
import { cardBlob, copyPng, downloadBlob } from './lib/export'
import { recordGif } from './lib/gif'
import { slug } from './lib/format'
import { loadContent, saveContent } from './lib/store'
import { DURATION } from './lib/timeline'
import { DIMS, type Content } from './lib/types'

const GIF_FRAMES = 16
const GIF_DELAY = 85

export default function App() {
  const [c, setC] = useState<Content>(loadContent)
  const [t, setT] = useState(1)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const card = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const dims = DIMS[c.format]

  useEffect(() => { saveContent(c) }, [c])

  const replay = useCallback(() => {
    cancelAnimationFrame(raf.current)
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
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const set = (patch: Partial<Content>) => setC((prev) => {
    const next = { ...prev, ...patch }
    if (next.portraitPos === 'left' && next.portraitScale > 56) next.portraitScale = 50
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
    if (ok) setToast(`Copied ${dims.w}x${dims.h}`)
    else { downloadBlob(blob, base + '.png'); setToast('Clipboard blocked, downloaded instead') }
  }

  async function onDownload() {
    const blob = await render()
    if (!blob) return
    downloadBlob(blob, base + '.png')
    setToast(`Saved ${dims.w}x${dims.h}`)
  }

  async function onGif() {
    if (!card.current) return
    cancelAnimationFrame(raf.current)
    setBusy(true)
    setToast('Rendering animation')
    try {
      const out = await recordGif(card.current, setT, GIF_FRAMES, GIF_DELAY, c.bg, (done, total) => {
        setToast(`Rendering ${done}/${total}`)
      })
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
      <ControlRail c={c} set={set} onCopy={onCopy} onDownload={onDownload} onGif={onGif} onReplay={replay} busy={busy} toast={toast} />
      <Stage w={dims.w} h={dims.h}>
        <div ref={card} className="sheet">
          {c.mode === 'event' && <EventCard c={c} w={dims.w} h={dims.h} t={t} />}
          {c.mode === 'stat' && <StatCard c={c} w={dims.w} h={dims.h} t={t} />}
          {c.mode === 'chart' && <StoryChart c={c} w={dims.w} h={dims.h} t={t} />}
        </div>
      </Stage>
    </div>
  )
}
