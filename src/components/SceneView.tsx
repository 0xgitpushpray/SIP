import { useRef, type CSSProperties, type ReactNode } from 'react'
import type { Actor, Lesson, Message, MessageKind } from '../types'
import { useSize, type StepState } from '../lib'
import { ActorIcon } from './Icons'

type TrackClass = 'sig' | 'media' | 'info' | 'attack' | 'lost'
const classOf = (k: MessageKind | undefined): TrackClass =>
  k === 'media' ? 'media' : k === 'info' ? 'info' : k === 'attack' ? 'attack' : k === 'lost' ? 'lost' : 'sig'

interface Track {
  key: string
  a: Actor
  b: Actor
  cls: TrackClass
  messages: Message[]
  offset: number
}

/**
 * The scene: a route map of stations (phones, servers) joined by lines.
 * Drawn in real pixels so type stays readable at every canvas size.
 */
export function SceneView({
  lesson,
  state,
  selected,
  onSelect,
  replayKey,
  highlight,
}: {
  lesson: Lesson
  state: StepState
  selected?: string
  onSelect: (id: string) => void
  replayKey: number
  highlight: string[]
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const { w, h } = useSize(wrap)
  const compact = w < 620
  const PLATE = compact ? 46 : 64
  const ICON = compact ? 26 : 36
  const pillFont = compact ? 13 : 16
  const charW = compact ? 6.9 : 8.4
  const padX = compact ? 46 : 96
  const padTop = compact ? 56 : 78
  const padBottom = compact ? 64 : 88
  const px = (x: number) => padX + (x / 100) * Math.max(1, w - 2 * padX)
  const py = (y: number) => padTop + (y / 56) * Math.max(1, h - padTop - padBottom)
  const textWidth = (s: string) => s.length * charW + (compact ? 14 : 22)
  const pillH = compact ? 24 : 30

  const actors = new Map(lesson.actors.map((a) => [a.id, a]))
  const fresh = new Set(state.fresh)

  const tracks = new Map<string, Track>()
  const selfs: Message[] = []
  for (const m of state.revealed) {
    if (m.from === m.to) {
      selfs.push(m)
      continue
    }
    const a = actors.get(m.from)
    const b = actors.get(m.to)
    if (!a || !b) continue
    const [first, second] = a.id < b.id ? [a, b] : [b, a]
    const cls = classOf(m.kind)
    const key = `${first.id}|${second.id}|${cls}`
    const t = tracks.get(key)
    if (t) t.messages.push(m)
    else tracks.set(key, { key, a: first, b: second, cls, messages: [m], offset: 0 })
  }
  const byPair = new Map<string, Track[]>()
  for (const t of tracks.values()) {
    const pair = `${t.a.id}|${t.b.id}`
    byPair.set(pair, [...(byPair.get(pair) ?? []), t])
  }
  for (const list of byPair.values()) {
    list.forEach((t, i) => (t.offset = (i - (list.length - 1) / 2) * (compact ? 28 : 36)))
  }

  // Boxes a label must stay clear of: each visible station's tile plus its name.
  const labelSize = compact ? 14 : 18
  const stationBoxes = lesson.actors
    .filter((a) => state.visibleActors.has(a.id))
    .map((a) => {
      const cx = px(a.x)
      const cy = py(a.y)
      const half = Math.max(PLATE / 2, (a.label.length * labelSize * 0.5) / 2) + 6
      return { x1: cx - half, x2: cx + half, y1: cy - PLATE / 2 - 6, y2: cy + PLATE / 2 + (compact ? 24 : 48) }
    })
  type Box = { x1: number; x2: number; y1: number; y2: number }
  // Labels already placed this render; later labels steer around them.
  const placed: Box[] = []
  /** First spot along the segment where a label of this size touches no station and no extra box. */
  const placeLabel = (label: string, sx: number, sy: number, ex: number, ey: number, prefer: number, nx: number, ny: number, push: number, extra: Box[]) => {
    const pw = textWidth(label)
    const tries = [prefer, 0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78]
    const step = pillH + 6
    const side = push >= 0 ? 1 : -1
    // Along the line first, then stepped off to the side, outward before inward.
    const pushes = [push, push + side * step, push - side * step, push + side * 2 * step]
    const overlap = (a: Box, c: Box) => Math.max(0, Math.min(a.x2, c.x2) - Math.max(a.x1, c.x1)) * Math.max(0, Math.min(a.y2, c.y2) - Math.max(a.y1, c.y1))
    let best = { x: sx + (ex - sx) * prefer + nx * push, y: sy + (ey - sy) * prefer + ny * push }
    let bestScore = Infinity
    let bestBox: Box | undefined
    for (const p of pushes) {
      for (const f of tries) {
        const x = sx + (ex - sx) * f + nx * p
        const y = sy + (ey - sy) * f + ny * p
        const box = { x1: x - pw / 2 - 4, x2: x + pw / 2 + 4, y1: y - pillH / 2 - 3, y2: y + pillH / 2 + 3 }
        const outside = Math.max(0, 4 - box.x1) + Math.max(0, box.x2 - (w - 4)) + Math.max(0, 4 - box.y1) + Math.max(0, box.y2 - (h - 4))
        const score = [...stationBoxes, ...placed, ...extra].reduce((n, bx) => n + overlap(box, bx), 0) + outside * 400 + Math.abs(p - push) * 0.5
        if (score === 0) {
          placed.push(box)
          return { x, y }
        }
        if (score < bestScore) {
          bestScore = score
          best = { x, y }
          bestBox = box
        }
      }
    }
    if (bestBox) placed.push(bestBox)
    return best
  }

  /** Track labels, drawn in their own layer above every line. */
  const labels: ReactNode[] = []

  const delayOf = (id: string) => Math.max(0, state.fresh.indexOf(id)) * 650

  const pill = (m: Message, x: number, y: number, active: boolean, asDot = false) => {
    const pw = textWidth(m.label)
    if (asDot) {
      return (
        <g
          className="pill pill-dot"
          data-kind={m.kind}
          role="button"
          tabIndex={0}
          aria-label={`Inspect ${m.label}`}
          onClick={() => onSelect(m.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect(m.id)
            }
          }}
          transform={`translate(${x} ${y})`}
        >
          <circle r={11} className="pill-dot-hit" />
          <circle r={5.5} />
        </g>
      )
    }
    return (
      <g
        className="pill"
        data-kind={m.kind}
        data-active={active}
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${m.label}`}
        aria-pressed={active}
        onClick={() => onSelect(m.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect(m.id)
          }
        }}
        transform={`translate(${x} ${y})`}
      >
        <rect x={-pw / 2} y={-pillH / 2} width={pw} height={pillH} rx={6} />
        <text textAnchor="middle" dy={pillFont * 0.34} style={{ fontSize: pillFont }}>
          {m.label}
        </text>
      </g>
    )
  }

  return (
    <div className="scene-wrap" ref={wrap}>
      {w > 0 && (
        <svg className="diagram" width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Network scene for ${lesson.title}`}>
          <defs>
            <pattern id="scene-dots" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1.3" style={{ fill: 'var(--rule)' }} />
            </pattern>
          </defs>
          <rect x="0" y="0" width={w} height={h} fill="url(#scene-dots)" />

          {[...tracks.values()].map((t) => {
            const x1 = px(t.a.x)
            const y1 = py(t.a.y)
            const x2 = px(t.b.x)
            const y2 = py(t.b.y)
            const dx = x2 - x1
            const dy = y2 - y1
            const len = Math.hypot(dx, dy) || 1
            const nx = -dy / len
            const ny = dx / len
            const ox = nx * t.offset
            const oy = ny * t.offset
            const trim = PLATE / 2 + 8
            let sx = x1 + (dx / len) * trim + ox
            let sy = y1 + (dy / len) * trim + oy
            let ex = x2 - (dx / len) * trim + ox
            let ey = y2 - (dy / len) * trim + oy
            const last = t.messages[t.messages.length - 1]
            const lost = t.cls === 'lost'
            if (lost) {
              const fromA = last.from === t.a.id
              const [fx, fy, tx, ty] = fromA ? [sx, sy, ex, ey] : [ex, ey, sx, sy]
              sx = fx
              sy = fy
              ex = fx + (tx - fx) * 0.66
              ey = fy + (ty - fy) * 0.66
            }
            const hasFresh = t.messages.some((m) => fresh.has(m.id))
            const faded = state.fresh.length > 0 && !hasFresh
            const shown = t.messages.find((m) => m.id === selected) ?? last
            const active = t.messages.some((m) => m.id === selected)
            return (
              <g key={t.key} className="track" data-kind={t.cls} data-faded={faded}>
                <line className="track-casing" x1={sx} y1={sy} x2={ex} y2={ey} />
                <line className="track-line" x1={sx} y1={sy} x2={ex} y2={ey} />
                {lost && (
                  <g className="lost-x" transform={`translate(${ex} ${ey})`}>
                    <line x1={-8} y1={-8} x2={8} y2={8} />
                    <line x1={8} y1={-8} x2={-8} y2={8} />
                  </g>
                )}
                {t.messages
                  .filter((m) => fresh.has(m.id))
                  .map((m) => {
                    const forward = lost || m.from === t.a.id
                    const style = {
                      '--x1': `${forward ? sx : ex}px`,
                      '--y1': `${forward ? sy : ey}px`,
                      '--x2': `${forward ? ex : sx}px`,
                      '--y2': `${forward ? ey : sy}px`,
                      '--delay': `${delayOf(m.id)}ms`,
                    } as CSSProperties
                    return (
                      <g key={`${m.id}-${replayKey}`} className="token-fade" style={style}>
                        <g className="token" data-kind={m.kind} style={style}>
                          <circle r={compact ? 7 : 9} />
                        </g>
                      </g>
                    )
                  })}
                {void labels.push(<g key={`label-${t.key}`}>{(() => {
                  // Parallel tracks: slide labels apart along the line and push them outward, away from each other.
                  const side = Math.sign(t.offset)
                  const push = side * (pillH / 2 + 3)
                  const xBox = lost ? [{ x1: ex - 14, x2: ex + 14, y1: ey - 14, y2: ey + 14 }] : []
                  const asDot = compact && !active && !hasFresh
                  if (asDot) return pill(shown, sx + (ex - sx) * 0.5, sy + (ey - sy) * 0.5, active, true)
                  const at = placeLabel(shown.label, sx, sy, ex, ey, lost ? 0.42 : 0.5 + side * 0.12, nx, ny, push, xBox)
                  return pill(shown, at.x, at.y, active)
                })()}</g>)}
              </g>
            )
          })}

          <g className="labels">{labels}</g>

          {lesson.actors.map((a) => {
            if (!state.visibleActors.has(a.id)) return null
            const x = px(a.x)
            const y = py(a.y)
            return (
              <g key={a.id} className="station" data-kind={a.kind} data-hl={highlight.includes(a.id)} transform={`translate(${x} ${y})`}>
                <g className="station-enter">
                <rect className="station-plate" x={-PLATE / 2} y={-PLATE / 2} width={PLATE} height={PLATE} rx={compact ? 9 : 12} />
                <g className="station-icon">
                  <ActorIcon kind={a.kind} size={ICON} x={-ICON / 2} y={-ICON / 2} />
                </g>
                <text className="station-label" textAnchor="middle" y={PLATE / 2 + (compact ? 17 : 23)} style={{ fontSize: compact ? 14 : 18 }}>
                  {a.label}
                </text>
                {a.sub && !compact && (
                  <text className="station-sub" textAnchor="middle" y={PLATE / 2 + 41}>
                    {a.sub}
                  </text>
                )}
                </g>
              </g>
            )
          })}

          {selfs.map((m) => {
            const a = actors.get(m.from)
            if (!a) return null
            const x = px(a.x)
            const y = py(a.y)
            return (
              <g key={m.id}>
                {fresh.has(m.id) && (
                  <rect
                    key={replayKey}
                    className="pulse-ring"
                    x={x - PLATE / 2 - 6}
                    y={y - PLATE / 2 - 6}
                    width={PLATE + 12}
                    height={PLATE + 12}
                    rx={16}
                    style={{ '--delay': `${delayOf(m.id)}ms` } as CSSProperties}
                  />
                )}
                {pill(m, x, y - PLATE / 2 - pillH, m.id === selected)}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
