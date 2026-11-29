import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ControlRail } from './components/ControlRail'
import { Stage } from './components/Stage'
import { EventCard } from './modes/EventCard'
import { StatCard } from './modes/StatCard'
import { StoryChart } from './modes/StoryChart'
import { Carousel } from './modes/Carousel'
import { cardBlob, copyPng, downloadBlob } from './lib/export'
import { blobToJpeg, jpegsToPdf, type Jpeg } from './lib/pdf'
import { recordGif } from './lib/gif'
import { slug } from './lib/format'
import { loadContent, saveContent } from './lib/store'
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
  const [slide, setSlide] = useState(0)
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
  // a new slide replays its entrance, so the editor shows the chosen animation
  useEffect(() => { if (c.mode === 'carousel') replay() }, [slide, c.anim, c.mode, replay])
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
    return next
  })

  const base = useMemo(
    () => `${new Date().toISOString().slice(0, 10)}-${c.mode}-${slug(c.mode === 'carousel' ? c.slides[0]?.headline ?? '' : c.headline || c.takeaway)}`,
    [c.mode, c.headline, c.takeaway, c.slides]
  )

  // the slide array can shrink under the cursor when a slide is deleted
  const active = Math.min(slide, Math.max(0, c.slides.length - 1))

  const wait = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

  async function captureSlide(i: number): Promise<Blob | null> {
    if (!card.current || c.mode !== 'carousel') return null
    if (i !== active) {
      setSlide(i)
      await wait()
    }
    return cardBlob(card.current, c.bg)
  }

  async function onExportAll() {
    if (!card.current || c.mode !== 'carousel') return
    setBusy(true)
    setT(1)
    try {
      for (let i = 0; i < c.slides.length; i++) {
        const blob = await captureSlide(i)
        if (!blob) continue
        downloadBlob(blob, `${base}-${String(i + 1).padStart(2, '0')}.png`)
        setToast(`Saved slide ${i + 1}/${c.slides.length}`)
        await new Promise((r) => setTimeout(r, 250))
      }
      setToast(`Saved ${c.slides.length} slides at ${dims.w}x${dims.h}`)
    } catch (err) {
      setToast('Export failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  async function onExportPdf() {
    if (!card.current || c.mode !== 'carousel') return
    setBusy(true)
    setT(1)
    try {
      const pages: Jpeg[] = []
      for (let i = 0; i < c.slides.length; i++) {
        const blob = await captureSlide(i)
        if (!blob) continue
        pages.push(await blobToJpeg(blob, dims.w, dims.h))
        setToast(`Building PDF ${i + 1}/${c.slides.length}`)
      }
      const pdf = jpegsToPdf(pages, dims.w, dims.h)
      downloadBlob(pdf, `${base}.pdf`)
      setToast(`Saved PDF, ${pages.length} pages, ${(pdf.size / 1048576).toFixed(1)} MB`)
    } catch (err) {
      setToast('PDF failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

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
      <ControlRail
        c={c} set={set} onCopy={onCopy} onDownload={onDownload} onGif={onGif} onReplay={replay}
        busy={busy} toast={toast} theme={uiTheme} onToggleTheme={() => setUiTheme((v) => (v === 'dark' ? 'light' : 'dark'))}
        slide={active} onSlide={setSlide} onExportAll={onExportAll} onExportPdf={onExportPdf}
      />
      <Stage w={dims.w} h={dims.h}>
        <div ref={card} className="sheet">
          {c.mode === 'event' && <EventCard c={c} w={dims.w} h={dims.h} t={t} />}
          {c.mode === 'stat' && <StatCard c={c} w={dims.w} h={dims.h} t={t} />}
          {c.mode === 'chart' && <StoryChart c={c} w={dims.w} h={dims.h} t={t} />}
          {c.mode === 'carousel' && <Carousel c={c} w={dims.w} h={dims.h} t={t} index={active} />}
        </div>
      </Stage>
    </div>
  )
}
