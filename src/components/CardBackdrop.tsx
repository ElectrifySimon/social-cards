import { useEffect, useRef } from 'react'

type Props = { w: number; h: number; seed?: number; animate?: boolean }

function mulberry32(a: number) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function CardBackdrop({ w, h, seed = 11, animate = true }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)
  const draw = useRef<(t: number) => void>(() => {})

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const dpr = 2
    cv.width = w * dpr
    cv.height = h * dpr
    const ctx = cv.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)

    const rnd = mulberry32(seed)
    const lines = Array.from({ length: 20 }, () => ({
      y: rnd() * h,
      amp: 60 + rnd() * 150,
      k: 0.5 + rnd() * 1.8,
      ph: rnd() * Math.PI * 2,
      sp: 0.10 + rnd() * 0.35,
      a: 0.05 + rnd() * 0.07,
      lw: rnd() > 0.7 ? 2.2 : 1.2,
    }))
    const dots = Array.from({ length: 220 }, () => ({ x: rnd() * w, y: rnd() * h, r: rnd() * 1.5 + 0.4, a: rnd() * 0.35 + 0.05 }))

    draw.current = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#07080a'
      ctx.fillRect(0, 0, w, h)

      const g1 = ctx.createRadialGradient(w * 0.05, h * 0.0, 0, w * 0.05, h * 0.0, w * 1.15)
      g1.addColorStop(0, 'rgba(205,255,74,0.24)')
      g1.addColorStop(0.40, 'rgba(205,255,74,0.06)')
      g1.addColorStop(1, 'rgba(205,255,74,0)')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, w, h)

      const g2 = ctx.createRadialGradient(w * 1.02, h * 0.95, 0, w * 1.02, h * 0.95, w * 0.85)
      g2.addColorStop(0, 'rgba(86,150,255,0.13)')
      g2.addColorStop(1, 'rgba(86,150,255,0)')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, w, h)

      for (const d of dots) {
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${d.a * 0.55})`
        ctx.fill()
      }

      const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.95)
      vg.addColorStop(0, 'rgba(0,0,0,0)')
      vg.addColorStop(1, 'rgba(0,0,0,0.55)')
      ctx.fillStyle = vg
      ctx.fillRect(0, 0, w, h)
    }

    draw.current(0)
    if (animate) {
      const t0 = performance.now()
      const loop = (now: number) => {
        draw.current((now - t0) / 1000)
        raf.current = requestAnimationFrame(loop)
      }
      raf.current = requestAnimationFrame(loop)
    }
    return () => cancelAnimationFrame(raf.current)
  }, [w, h, seed, animate])

  return <canvas ref={ref} width={w} height={h} className="backdrop" style={{ width: w, height: h }} aria-hidden="true" />
}
