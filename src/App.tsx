import { useEffect, useMemo, useRef, useState } from 'react'
import { ControlRail } from './components/ControlRail'
import { Stage } from './components/Stage'
import { EventCard } from './modes/EventCard'
import { StatCard } from './modes/StatCard'
import { StoryChart } from './modes/StoryChart'
import { cardBlob, copyPng, downloadBlob } from './lib/export'
import { slug } from './lib/format'
import { loadContent, saveContent } from './lib/store'
import { DIMS, type Content } from './lib/types'

export default function App() {
  const [c, setC] = useState<Content>(loadContent)
  const [play, setPlay] = useState(true)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const card = useRef<HTMLDivElement>(null)
  const dims = DIMS[c.format]

  useEffect(() => { saveContent(c) }, [c])
  useEffect(() => {
    setPlay(false)
    const t = setTimeout(() => setPlay(true), 80)
    return () => clearTimeout(t)
  }, [c.mode, c.format])

  const set = (patch: Partial<Content>) => setC((prev) => ({ ...prev, ...patch }))

  const filename = useMemo(
    () => `${new Date().toISOString().slice(0, 10)}-${c.mode}-${slug(c.headline || c.takeaway)}.png`,
    [c.mode, c.headline, c.takeaway]
  )

  async function render(): Promise<Blob | null> {
    if (!card.current) return null
    setBusy(true)
    setPlay(false)
    await new Promise((r) => requestAnimationFrame(() => r(null)))
    try {
      return await cardBlob(card.current, '#08090b')
    } catch (err) {
      setToast('Export failed: ' + (err instanceof Error ? err.message : String(err)))
      return null
    } finally {
      setBusy(false)
      setPlay(true)
    }
  }

  async function onCopy() {
    const blob = await render()
    if (!blob) return
    const ok = await copyPng(blob)
    if (ok) setToast(`Copied ${dims.w}x${dims.h}`)
    else { downloadBlob(blob, filename); setToast('Clipboard blocked, downloaded instead') }
  }

  async function onDownload() {
    const blob = await render()
    if (!blob) return
    downloadBlob(blob, filename)
    setToast(`Saved ${dims.w}x${dims.h}`)
  }


  // test hook: returns the exact pixel size of the exported PNG
  useEffect(() => {
    ;(window as unknown as Record<string, unknown>).__exportPng = async () => {
      const blob = await render()
      if (!blob) return null
      const v = new DataView(await blob.arrayBuffer())
      return { bytes: blob.size, w: v.getUint32(16), h: v.getUint32(20) }
    }
  }, [])

  return (
    <div className="app">
      <ControlRail c={c} set={set} onCopy={onCopy} onDownload={onDownload} busy={busy} toast={toast} />
      <Stage w={dims.w} h={dims.h}>
        <div ref={card} className="sheet">
          {c.mode === 'event' && <EventCard c={c} w={dims.w} h={dims.h} animate={play} />}
          {c.mode === 'stat' && <StatCard c={c} w={dims.w} h={dims.h} play={play} />}
          {c.mode === 'chart' && <StoryChart c={c} w={dims.w} h={dims.h} animate={play} />}
        </div>
      </Stage>
    </div>
  )
}
