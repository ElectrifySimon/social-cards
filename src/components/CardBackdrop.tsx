import { useEffect, useRef } from 'react'
import { hexToRgb } from '../lib/theme'
import type { Effect } from '../lib/types'

type Props = { w: number; h: number; seed?: number; animate?: boolean; effect: Effect; accent: string; bg: string }

function mulberry32(a: number) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function CardBackdrop({ w, h, seed = 11, animate = true, effect, accent, bg }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const dpr = 2
    cv.width = w * dpr
    cv.height = h * dpr
    const ctx = cv.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const rnd = mulberry32(seed)
    const dots = Array.from({ length: 220 }, () => ({ x: rnd() * w, y: rnd() * h, r: rnd() * 1.5 + 0.4, a: rnd() * 0.3 + 0.05 }))
    const rings = Array.from({ length: 26 }, (_, i) => i)

    const paint = (t: number) => {
      const A = hexToRgb(accent)
      const B = hexToRgb(bg)
      const glow = (x: number, y: number, rad: number, alpha: number) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
        g.addColorStop(0, `rgba(${A.r},${A.g},${A.b},${alpha})`)
        g.addColorStop(0.45, `rgba(${A.r},${A.g},${A.b},${alpha * 0.28})`)
        g.addColorStop(1, `rgba(${A.r},${A.g},${A.b},0)`)
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }

      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      if (effect === 'aurora') {
        glow(w * 0.05, 0, w * 1.15, 0.24)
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
      }

      if (effect === 'mesh') {
        glow(w * 0.08, h * 0.06, w * 0.8, 0.26)
        glow(w * 0.95, h * 0.35, w * 0.7, 0.10)
        glow(w * 0.55, h * 1.02, w * 0.9, 0.16)
      }

      if (effect === 'grid') {
        glow(w * 0.2, -h * 0.1, w * 1.0, 0.16)
        ctx.strokeStyle = `rgba(${A.r},${A.g},${A.b},0.10)`
        ctx.lineWidth = 1
        const step = 60
        for (let x = 0; x <= w; x += step) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
        }
        for (let y = 0; y <= h; y += step) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
        }
      }

      if (effect === 'rings') {
        glow(w * 0.5, h * 0.5, w * 0.9, 0.06)
        ctx.save()
        ctx.translate(w * 0.95, h * 0.92)
        for (const i of rings) {
          const r = 60 + i * 58 + Math.sin(t * 0.3 + i * 0.4) * 4
          ctx.beginPath()
          ctx.arc(0, 0, r, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(${A.r},${A.g},${A.b},${0.16 - i * 0.005})`
          ctx.lineWidth = 1.2
          ctx.stroke()
        }
        ctx.restore()
      }

      if (effect === 'waves') {
        glow(w * 0.5, -h * 0.2, w * 1.2, 0.14)
        for (let i = 0; i < 14; i++) {
          const y0 = (h / 14) * i
          ctx.beginPath()
          for (let x = 0; x <= w; x += 12) {
            const y = y0 + Math.sin(x / 240 + i * 0.7 + t * 0.25) * (26 + i * 2)
            if (x === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.strokeStyle = `rgba(${A.r},${A.g},${A.b},${0.10 - i * 0.005})`
          ctx.lineWidth = 1.2
          ctx.stroke()
        }
      }

      const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.95)
      vg.addColorStop(0, `rgba(${B.r},${B.g},${B.b},0)`)
      vg.addColorStop(1, `rgba(0,0,0,${effect === 'flat' ? 0.45 : 0.55})`)
      ctx.fillStyle = vg
      ctx.fillRect(0, 0, w, h)
    }

    paint(0)
    if (animate) {
      const t0 = performance.now()
      const loop = (now: number) => {
        paint((now - t0) / 1000)
        raf.current = requestAnimationFrame(loop)
      }
      raf.current = requestAnimationFrame(loop)
    }
    return () => cancelAnimationFrame(raf.current)
  }, [w, h, seed, animate, effect, accent, bg])

  return <canvas ref={ref} className="backdrop" style={{ width: w, height: h }} aria-hidden="true" />
}
