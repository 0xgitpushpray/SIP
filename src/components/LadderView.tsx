import { useEffect, useRef, type CSSProperties } from 'react'
import type { Lesson } from '../types'
import { useSize, type StepState } from '../lib'
import { ActorIcon } from './Icons'

/** Shortens a mono label to fit a column (about 6.9px per character). */
const fit = (text: string, width: number) => {
  const max = Math.max(6, Math.floor((width - 10) / 6.3))
  return text.length > max ? text.slice(0, max - 1) + '…' : text
}

const ROW = 54

/**
 * The ladder: one lifeline per party, time running down, one rung per
 * message. Rungs revealed at this step draw in, one after another.
 */
export function LadderView({
  lesson,
  state,
  selected,
  onSelect,
  replayKey,
}: {
  lesson: Lesson
  state: StepState
  selected?: string
  onSelect: (id: string) => void
  replayKey: number
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const cols = lesson.actors
  const { w } = useSize(wrap)
  const compact = w > 0 && w < 520
  const HEAD = compact ? 100 : 128
  const MARGIN = compact ? 22 : 22
  const width = Math.max(w, cols.length * (compact ? 80 : 132) + MARGIN * 2)
  const colW = (width - MARGIN * 2) / cols.length
  const rows = state.revealed
  const height = HEAD + Math.max(rows.length, 4) * ROW + 36
  const xOf = (id: string) => MARGIN + colW * (cols.findIndex((c) => c.id === id) + 0.5)
  const fresh = new Set(state.fresh)

  useEffect(() => {
    const el = wrap.current?.querySelector<SVGGElement>(`[data-rung="${selected ?? ''}"]`)
    const box = wrap.current
    if (!el || !box) return
    const r = el.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    if (r.bottom > b.bottom - 12 || r.top < b.top + HEAD * 0.5) {
      box.scrollTo({ top: box.scrollTop + (r.top - b.top) - b.height / 2, behavior: 'smooth' })
    }
  }, [selected, rows.length])

  return (
    <div className="ladder-wrap" ref={wrap} data-overflow={w > 0 && width > w + 2}>
      {w > 0 && (
      <svg
        className="diagram"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ width, height }}
        role="img"
        aria-label={`Ladder diagram for ${lesson.title}: ${rows.length} messages shown`}
      >
        {cols.map((c) => {
          const x = xOf(c.id)
          return (
            <g key={c.id} className="lane-head" data-kind={c.kind}>
              <line className="lifeline" x1={x} y1={HEAD - 14} x2={x} y2={height - 10} />
              <rect className="lane-plate" x={x - (compact ? 18 : 24)} y={compact ? 12 : 16} width={compact ? 36 : 48} height={compact ? 36 : 48} rx={9} />
              <g className="station-icon">
                <ActorIcon kind={c.kind} size={compact ? 22 : 28} x={x - (compact ? 11 : 14)} y={compact ? 19 : 26} />
              </g>
              <text className="lane-label" x={x} y={compact ? 68 : 86} textAnchor="middle" style={compact ? { fontSize: 13 } : undefined}>
                {c.label}
              </text>
              {c.sub && !compact && (
                <text className="lane-sub" x={x} y={103} textAnchor="middle">
                  {fit(c.sub, colW)}
                </text>
              )}
            </g>
          )
        })}

        {rows.map((m, i) => {
          const y = HEAD + i * ROW + ROW / 2 + 6
          const x1 = xOf(m.from)
          const x2 = xOf(m.to)
          const self = m.from === m.to
          const dir = x2 >= x1 ? 1 : -1
          const isNew = fresh.has(m.id)
          const delay = Math.max(0, state.fresh.indexOf(m.id)) * 360
          const lost = m.kind === 'lost'
          const end = lost ? x1 + (x2 - x1) * 0.62 : x2 - dir * 7
          const start = x1 + dir * 4
          const len = Math.abs(end - start) + 2
          const active = m.id === selected
          const mid = self ? x1 + 46 : (x1 + (lost ? end : x2)) / 2
          return (
            <g
              key={`${m.id}-${isNew ? replayKey : 'old'}`}
              data-rung={m.id}
              className={`rung${isNew ? ' rung-new' : ''}`}
              data-kind={m.kind ?? 'request'}
              data-active={active}
              role="button"
              tabIndex={0}
              aria-label={`Message ${i + 1}: ${m.label}, from ${cols.find((c) => c.id === m.from)?.label} to ${cols.find((c) => c.id === m.to)?.label}`}
              aria-pressed={active}
              onClick={() => onSelect(m.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelect(m.id)
                }
              }}
              style={{ '--delay': `${delay}ms`, '--len': `${self ? 120 : len}` } as CSSProperties}
            >
              <rect className="rung-hit" x={6} y={y - ROW / 2 - 4} width={width - 12} height={ROW} rx={6} />
              <text className="rung-num" x={compact ? 6 : 14} y={y + 5}>
                {i + 1}
              </text>
              {self ? (
                <>
                  <path className="rung-line" d={`M ${x1 + 4} ${y - 12} h 34 a 10 10 0 0 1 0 20 h -26`} />
                  <path className="rung-head" d={`M ${x1 + 6} ${y + 8} l 9 -5 v 10 z`} />
                </>
              ) : (
                <>
                  <line className="rung-line" x1={start} y1={y} x2={end} y2={y} />
                  {lost ? (
                    <g className="rung-head" transform={`translate(${end} ${y})`}>
                      <path d="M -7 -7 L 7 7 M 7 -7 L -7 7" stroke="currentColor" strokeWidth={2.5} style={{ stroke: 'var(--ink-3)' }} />
                    </g>
                  ) : (
                    <path className="rung-head" d={`M ${x2 - dir * 2} ${y} l ${-dir * 12} -6 v 12 z`} />
                  )}
                </>
              )}
              <text className="rung-label" x={self ? x1 + 54 : mid} y={self ? y + 5 : y - 9} textAnchor={self ? 'start' : 'middle'} style={compact ? { fontSize: 12.5 } : undefined}>
                {m.label}
              </text>
            </g>
          )
        })}
      </svg>
      )}
    </div>
  )
}
