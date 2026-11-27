import { useEffect, useRef } from 'react'
import { hexToRgb } from '../lib/theme'
import type { Effect } from '../lib/types'

type Props = { w: number; h: number; seed?: number; effect: Effect; accent: string; bg: string; t?: number }

function mulberry32(a: number) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Painted from the timeline value `t`, never from the wall clock, so the GIF
 * and the preview show the same frames.
 */
export function CardBackdrop({ w, h, seed = 11, effect, accent, bg, t = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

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
    const A = hexToRgb(accent)
    const B = hexToRgb(bg)
    const ac = (a: number) => `rgba(${A.r},${A.g},${A.b},${a})`
    const ph = t * Math.PI * 2

    const glow = (x: number, y: number, rad: number, alpha: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
      g.addColorStop(0, ac(alpha))
      g.addColorStop(0.45, ac(alpha * 0.3))
      g.addColorStop(1, ac(0))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }
    const blob = (x: number, y: number, rad: number, col: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
      g.addColorStop(0, col)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, rad, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    if (effect === 'aurora') {
      glow(w * (0.02 + 0.05 * Math.sin(ph)), 0, w * 1.15, 0.24)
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
      // real mesh gradient: large soft blobs, blurred together, drifting with t
      ctx.save()
      ctx.filter = `blur(${Math.round(w * 0.06)}px)`
      blob(w * (0.18 + 0.04 * Math.sin(ph)), h * (0.12 + 0.03 * Math.cos(ph)), w * 0.62, ac(0.55))
      blob(w * (0.92 + 0.03 * Math.cos(ph + 1)), h * 0.34, w * 0.55, 'rgba(96,150,255,0.34)')
      blob(w * 0.46, h * (0.92 + 0.03 * Math.sin(ph + 2)), w * 0.7, ac(0.4))
      blob(w * 0.74, h * 0.72, w * 0.36, 'rgba(255,120,180,0.20)')
      blob(w * 0.08, h * 0.78, w * 0.34, 'rgba(120,255,210,0.16)')
      ctx.restore()
      // fine grain over the mesh so it does not band in a GIF palette
      for (const d of dots) {
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r * 0.8, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${d.a * 0.22})`
        ctx.fill()
      }
    }

    if (effect === 'grid') {
      glow(w * 0.2, -h * 0.1, w * 1.0, 0.16)
      ctx.strokeStyle = ac(0.10)
      ctx.lineWidth = 1
      const step = 60
      const off = (t * step) % step
      for (let x = -step; x <= w + step; x += step) {
        ctx.beginPath(); ctx.moveTo(x + off, 0); ctx.lineTo(x + off, h); ctx.stroke()
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
      }
    }

    if (effect === 'rings') {
      glow(w * 0.5, h * 0.5, w * 0.9, 0.06)
      ctx.save()
      ctx.translate(w * 0.95, h * 0.92)
      for (let i = 0; i < 26; i++) {
        const r = 60 + i * 58 + Math.sin(ph + i * 0.4) * 6
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, Math.PI * 2)
        ctx.strokeStyle = ac(Math.max(0.02, 0.16 - i * 0.005))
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
          const y = y0 + Math.sin(x / 240 + i * 0.7 + ph * 0.6) * (26 + i * 2)
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = ac(Math.max(0.02, 0.10 - i * 0.005))
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
    }

    if (effect === 'contour') {
      // topographic rings: displaced closed curves, drifting slowly
      ctx.lineWidth = 1
      for (let k = 0; k < 26; k++) {
        const rad = 40 + k * 34
        ctx.beginPath()
        for (let a = 0; a <= 360; a += 4) {
          const r = rad * (1 + 0.16 * Math.sin((a * Math.PI) / 180 * 3 + k * 0.35 + ph))
          const x = w * 0.72 + Math.cos((a * Math.PI) / 180) * r * 1.15
          const y = h * 0.38 + Math.sin((a * Math.PI) / 180) * r
          if (a === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.strokeStyle = ac(Math.max(0.02, 0.13 - k * 0.004))
        ctx.stroke()
      }
      glow(w * 0.72, h * 0.38, w * 0.6, 0.10)
    }

    if (effect === 'scan') {
      glow(w * 0.5, h * 0.2, w, 0.10)
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = `rgba(255,255,255,${0.022 + 0.012 * Math.sin(y / 90 + ph)})`
        ctx.fillRect(0, y, w, 2)
      }
      // one bright travelling band
      const by = ((t * 1.4) % 1.2) * h - h * 0.1
      const g = ctx.createLinearGradient(0, by - 90, 0, by + 90)
      g.addColorStop(0, ac(0))
      g.addColorStop(0.5, ac(0.16))
      g.addColorStop(1, ac(0))
      ctx.fillStyle = g
      ctx.fillRect(0, by - 90, w, 180)
    }

    if (effect === 'prism') {
      ctx.save()
      ctx.translate(w * 0.5, h * 0.5)
      ctx.rotate(-0.42)
      const bands = ['rgba(255,90,120,0.16)', 'rgba(255,190,90,0.13)', 'rgba(120,255,200,0.12)', 'rgba(110,160,255,0.15)', 'rgba(190,120,255,0.14)']
      for (let i = 0; i < bands.length; i++) {
        const off = ((t * 180 + i * 150) % (w * 1.6)) - w * 0.9
        ctx.fillStyle = bands[i]
        ctx.fillRect(off, -h, w * 0.11, h * 2)
      }
      ctx.restore()
      const vg2 = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.95)
      vg2.addColorStop(0, 'rgba(0,0,0,0)')
      vg2.addColorStop(1, 'rgba(0,0,0,0.55)')
      ctx.fillStyle = vg2
      ctx.fillRect(0, 0, w, h)
    }

    if (effect === 'orbit') {
      glow(w * 0.5, h * 0.45, w * 0.8, 0.08)
      ctx.save()
      ctx.translate(w * 0.5, h * 0.45)
      for (let i = 0; i < 7; i++) {
        const rx = w * (0.20 + i * 0.075)
        const ry = rx * 0.42
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, -0.35 + i * 0.05, 0, Math.PI * 2)
        ctx.strokeStyle = ac(Math.max(0.03, 0.14 - i * 0.014))
        ctx.lineWidth = 1.1
        ctx.stroke()
        const ang = ph + i * 0.9
        const px = Math.cos(ang) * rx
        const py = Math.sin(ang) * ry
        const rot = -0.35 + i * 0.05
        const dx = px * Math.cos(rot) - py * Math.sin(rot)
        const dy = px * Math.sin(rot) + py * Math.cos(rot)
        ctx.beginPath()
        ctx.arc(dx, dy, 2.4, 0, Math.PI * 2)
        ctx.fillStyle = ac(0.85)
        ctx.fill()
      }
      ctx.restore()
    }

    if (effect !== 'flat') {
      const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.95)
      vg.addColorStop(0, `rgba(${B.r},${B.g},${B.b},0)`)
      vg.addColorStop(1, 'rgba(0,0,0,0.55)')
      ctx.fillStyle = vg
      ctx.fillRect(0, 0, w, h)
    }
  }, [w, h, seed, effect, accent, bg, t])

  return <canvas ref={ref} className="backdrop" style={{ width: w, height: h }} aria-hidden="true" />
}
