import cop31 from '../assets/portrait-cop31.png'
import studio from '../assets/portrait.png'
import podiumMics from '../assets/portrait-podium-mics.png'
import standing from '../assets/portrait-standing.png'
import summitHand from '../assets/portrait-summit-hand.png'
import summitTurn from '../assets/portrait-summit-turn.png'
import type { Format } from './types'

export type PortraitPreset = {
  id: string
  label: string
  src: string
  /**
   * Width as a percent of the card, per format. Set per cut-out because one
   * number cannot serve both a chest-up crop and a full standing figure: the
   * full body has to sit near 44 so the head clears the copy block, while the
   * busts stay at 74 and still touch nothing.
   */
  scale?: Partial<Record<Format, number>>
}

/** Bundled cut-outs. Anything else comes from the upload field. */
export const PORTRAITS: PortraitPreset[] = [
  { id: 'cop31', label: 'COP31, at the lectern', src: cop31, scale: { '4:5': 74, '1:1': 74 } },
  { id: 'studio', label: 'Studio, hand raised', src: studio, scale: { '4:5': 74, '1:1': 74 } },
  { id: 'summit-hand', label: 'Summit, mic in hand', src: summitHand, scale: { '4:5': 74, '1:1': 74 } },
  { id: 'summit-turn', label: 'Summit, turned to the room', src: summitTurn, scale: { '4:5': 74, '1:1': 74 } },
  { id: 'podium-mics', label: 'Podium, two mics', src: podiumMics, scale: { '4:5': 74, '1:1': 70 } },
  { id: 'standing', label: 'Full length, standing', src: standing, scale: { '4:5': 42, '1:1': 34 } },
]

export const DEFAULT_PORTRAIT = PORTRAITS[0].src

export function presetIdFor(src: string): string {
  if (!src) return PORTRAITS[0].id
  return PORTRAITS.find((p) => p.src === src)?.id ?? 'custom'
}

/** The width a preset wants for a format, or null when it has no opinion. */
export function presetScale(src: string, format: Format): number | null {
  const preset = PORTRAITS.find((p) => p.src === src)
  return preset?.scale?.[format] ?? null
}
