import cop31 from '../assets/portrait-cop31.png'
import studio from '../assets/portrait.png'

export type PortraitPreset = { id: string; label: string; src: string }

/** Bundled cut-outs. Anything else comes from the upload field. */
export const PORTRAITS: PortraitPreset[] = [
  { id: 'cop31', label: 'COP31, at the lectern', src: cop31 },
  { id: 'studio', label: 'Studio, hand raised', src: studio },
]

export const DEFAULT_PORTRAIT = PORTRAITS[0].src

export function presetIdFor(src: string): string {
  if (!src) return PORTRAITS[0].id
  return PORTRAITS.find((p) => p.src === src)?.id ?? 'custom'
}
