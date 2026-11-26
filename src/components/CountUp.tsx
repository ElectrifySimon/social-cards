import { useEffect, useState } from 'react'
import { animate } from 'motion'
import { formatNumber } from '../lib/format'

type Props = { value: number; decimals?: number; play: boolean }

export function CountUp({ value, decimals = 0, play }: Props) {
  const [shown, setShown] = useState(play ? 0 : value)

  useEffect(() => {
    if (!play) { setShown(value); return }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) { setShown(value); return }
    const controls = animate(0, value, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => setShown(v),
    })
    return () => controls.stop()
  }, [value, play])

  return <span>{formatNumber(shown, decimals)}</span>
}
