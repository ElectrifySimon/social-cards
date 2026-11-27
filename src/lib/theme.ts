import type { CSSProperties } from 'react'
import { FONTS, type Content } from './types'

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '')
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(v.slice(0, 6), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r},${g},${b},${alpha})`
}

export function themeVars(c: Pick<Content, 'accent' | 'bg' | 'font'>): CSSProperties {
  const stack = FONTS.find((f) => f.id === c.font)?.stack ?? FONTS[0].stack
  const vars: Record<string, string> = {
    '--font-display': stack,
    '--accent': c.accent,
    '--bg': c.bg,
    '--accent-06': rgba(c.accent, 0.06),
    '--accent-07': rgba(c.accent, 0.07),
    '--accent-18': rgba(c.accent, 0.18),
    '--accent-28': rgba(c.accent, 0.28),
    '--accent-35': rgba(c.accent, 0.35),
    '--accent-45': rgba(c.accent, 0.45),
    '--accent-50': rgba(c.accent, 0.5),
  }
  return vars as CSSProperties
}
