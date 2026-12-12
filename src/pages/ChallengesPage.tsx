import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { challenges } from '../content/challenges'
import { lessonBySlug } from '../content'
import { go, href, progress, useProgress } from '../lib'
import type { Challenge } from '../types'
import { Icon } from '../components/Icons'
import { wireLine, WireText } from '../components/Wire'
import { SplitFlap } from '../components/SplitFlap'

export function ChallengesPage({ id }: { id?: string }) {
  const saved = useProgress()
  const index = Math.max(0, challenges.findIndex((c) => c.id === id))
  const current = challenges[index]
  const solved = Object.values(saved.challenges).filter((v) => v === 'solved').length

  useEffect(() => {
    document.title = 'Challenges · 180 Ringing'
  }, [])

  const source = lessonBySlug.get(current.lesson)
  const lineStyle = { '--line': `var(--${source?.chapter.line ?? 'c1'})` } as CSSProperties

  return (
    <>
    <header className="depart" style={lineStyle}>
      <div className="depart-plat">
        <span className="depart-label">Platform</span>
        <span className="plat-sign" aria-label={`From chapter ${source?.chapter.number}`}>
          {source?.chapter.number}
        </span>
      </div>
      <div className="depart-main">
        <p className="depart-title" role="heading" aria-level={2} id="ticket-title">
          {current.title}
        </p>
        <p className="depart-sub">
          Challenge {index + 1} of {challenges.length}
          {source && <span className="depart-summary"> · from {source.title}</span>}
        </p>
      </div>
      <div className="depart-meta">
        <span>
          Kind<strong>{current.kind === 'choice' ? 'Pick one' : current.kind === 'spot' ? 'Tap a line' : 'Put in order'}</strong>
        </span>
      </div>
      <div className="depart-status">
        <span className="depart-label">Solved</span>
        <SplitFlap text={`${solved}/${challenges.length}`} cells={5} label="Challenges solved" />
      </div>
    </header>
    <div className="ch-page">
      <nav className="ch-list" aria-label="Challenges">
        <h1>Challenges</h1>
        <p>
          {solved} of {challenges.length} solved. Each one checks a single idea from a lesson.
        </p>
        <ol>
          {challenges.map((c, i) => {
            const r = saved.challenges[c.id]
            return (
              <li key={c.id}>
                <button type="button" aria-current={i === index} onClick={() => go(href.challenges(c.id), true)}>
                  <span className="ticket-hole" data-state={r ?? 'open'} aria-hidden="true" />
                  <span className="ch-num">{i + 1}</span>
                  <span className="ch-title">{c.title}</span>
                  {r && <span className="visually-hidden">({r})</span>}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
      <main className="ch-main" id="main" tabIndex={-1}>
        <Ticket key={current.id} challenge={current} index={index} />
      </main>
    </div>
    </>
  )
}

function Ticket({ challenge: c, index }: { challenge: Challenge; index: number }) {
  const [answered, setAnswered] = useState<null | boolean>(null)
  const next = challenges[index + 1]
  const lesson = lessonBySlug.get(c.lesson)

  const finish = (ok: boolean) => {
    setAnswered(ok)
    progress.setChallenge(c.id, ok ? 'solved' : 'missed')
  }

  return (
    <article className="ticket" aria-labelledby="ticket-title">
      <div className="ticket-top">
        <span aria-hidden="true" />
        <span>No. {String(index + 1).padStart(3, '0')}</span>
      </div>
      <div className="ticket-body">
        <p className="ticket-prompt">{c.prompt}</p>
        {c.kind === 'choice' && <Choice c={c} answered={answered} onAnswer={finish} />}
        {c.kind === 'spot' && <Spot c={c} answered={answered} onAnswer={finish} />}
        {c.kind === 'order' && <Order c={c} answered={answered} onAnswer={finish} />}

        {answered !== null && (
          <div className="verdict" data-ok={answered} role="status">
            <strong>{answered ? 'Correct.' : 'Not quite.'}</strong>
            <p>{c.explain}</p>
            {lesson && (
              <a href={href.lesson(lesson.slug)}>Review the lesson: {lesson.title}</a>
            )}
          </div>
        )}
        {answered !== null && (
          <div className="verdict-actions">
            {next ? (
              <a className="btn btn-go" href={href.challenges(next.id)} style={{ flex: 'none' }}>
                <span>Next challenge</span>
                <Icon name="right" className="go-arrow" />
              </a>
            ) : (
              <a className="btn btn-go" href={href.home()} style={{ flex: 'none' }}>
                <span>Back to the departures board</span>
                <Icon name="right" className="go-arrow" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

type Props<K extends Challenge['kind']> = {
  c: Extract<Challenge, { kind: K }>
  answered: null | boolean
  onAnswer: (ok: boolean) => void
}

function Choice({ c, answered, onAnswer }: Props<'choice'>) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <>
      {c.raw && <WireText raw={c.raw} label="Evidence" />}
      <ul className="choices">
        {c.options.map((o, i) => {
          const result = answered === null ? undefined : i === c.answer ? 'right' : i === picked ? 'wrong' : undefined
          return (
            <li key={i}>
              <button
                type="button"
                className="choice"
                data-result={result}
                disabled={answered !== null}
                onClick={() => {
                  setPicked(i)
                  onAnswer(i === c.answer)
                }}
              >
                <span className="letter">{String.fromCharCode(65 + i)}</span>
                {o}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Spot({ c, answered, onAnswer }: Props<'spot'>) {
  const [picked, setPicked] = useState<number | null>(null)
  const rows = c.raw.split('\n')
  return (
    <div className="wire spot" role="group" aria-label="Message lines">
      {rows.map((l, i) => {
        const result = answered === null ? undefined : i === c.answer ? 'right' : i === picked ? 'wrong' : undefined
        return (
          <button
            key={i}
            type="button"
            className="wire-line"
            data-result={result}
            disabled={answered !== null || l.trim() === ''}
            onClick={() => {
              setPicked(i)
              onAnswer(i === c.answer)
            }}
          >
            {wireLine(l, i) || ' '}
          </button>
        )
      })}
    </div>
  )
}

function Order({ c, answered, onAnswer }: Props<'order'>) {
  const shuffled = useMemo(() => {
    const a = c.items.map((t, i) => ({ t, i }))
    // Deterministic shuffle so the puzzle never starts already solved.
    for (let k = a.length - 1; k > 0; k--) {
      const j = (k * 7 + 3) % (k + 1)
      ;[a[k], a[j]] = [a[j], a[k]]
    }
    if (a.every((x, i) => x.i === i)) a.reverse()
    return a
  }, [c.items])
  const [picked, setPicked] = useState<number[]>([])

  const pick = (i: number) => {
    const nextPicked = [...picked, i]
    setPicked(nextPicked)
    if (nextPicked.length === c.items.length) onAnswer(nextPicked.every((v, k) => v === k))
  }

  return (
    <>
      <div className="order-picked" aria-label="Your order" aria-live="polite">
        {picked.map((i, k) => (
          <button
            key={i}
            type="button"
            className="chip"
            disabled={answered !== null}
            onClick={() => setPicked(picked.slice(0, k))}
            aria-label={`${c.items[i]}, position ${k + 1}. Select to undo from here.`}
          >
            <span className="n">{k + 1}</span>
            {c.items[i]}
          </button>
        ))}
      </div>
      <div className="order-pool">
        {shuffled
          .filter((x) => !picked.includes(x.i))
          .map((x) => (
            <button key={x.i} type="button" className="chip" disabled={answered !== null} onClick={() => pick(x.i)}>
              {x.t}
            </button>
          ))}
      </div>
      {answered === false && (
        <p style={{ marginTop: 12, color: 'var(--ink-3)' }}>Correct order: {c.items.join(' → ')}</p>
      )}
    </>
  )
}
