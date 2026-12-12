import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../lib'

const DRUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/×'

/**
 * A row of split-flap tiles. When the text changes, each tile riffles
 * through a few characters of the drum before settling, left to right.
 */
export function SplitFlap({ text, cells, label }: { text: string; cells?: number; label?: string }) {
  const size = Math.max(cells ?? 0, text.length)
  const target = text.toUpperCase().padEnd(size, ' ').slice(0, size)
  const [shown, setShown] = useState(target)
  const [flipping, setFlipping] = useState<boolean[]>(() => Array(size).fill(false))
  const reduced = usePrefersReducedMotion()
  const timers = useRef<number[]>([])

  useEffect(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (reduced) {
      setShown(target)
      return
    }
    const current = shown.padEnd(size, ' ').slice(0, size).split('')
    target.split('').forEach((ch, i) => {
      if (current[i] === ch) return
      const from = Math.max(0, DRUM.indexOf(current[i]))
      const to = Math.max(0, DRUM.indexOf(ch))
      const distance = (to - from + DRUM.length) % DRUM.length
      const flips = Math.min(distance, 5 + (i % 3))
      for (let k = 1; k <= flips; k++) {
        const isLast = k === flips
        const c = isLast ? ch : DRUM[(to - (flips - k) + DRUM.length) % DRUM.length]
        const t = window.setTimeout(
          () => {
            setShown((s) => {
              const arr = s.padEnd(size, ' ').slice(0, size).split('')
              arr[i] = c
              return arr.join('')
            })
            setFlipping((f) => {
              const arr = [...f]
              arr[i] = true
              return arr
            })
            const off = window.setTimeout(
              () =>
                setFlipping((f) => {
                  const arr = [...f]
                  arr[i] = false
                  return arr
                }),
              68,
            )
            timers.current.push(off)
          },
          i * 34 + k * 72,
        )
        timers.current.push(t)
      }
    })
    return () => timers.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, reduced])

  const chars = shown.padEnd(size, ' ').slice(0, size).split('')
  return (
    <span className="flap" role="img" aria-label={label ? `${label}: ${text}` : text}>
      {chars.map((c, i) => (
        <span key={i} className={`flap-cell${flipping[i] ? ' is-flipping' : ''}`} data-blank={c === ' '} aria-hidden="true">
          <span className="flap-char">{c === ' ' ? ' ' : c}</span>
        </span>
      ))}
    </span>
  )
}
