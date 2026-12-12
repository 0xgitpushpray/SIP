import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { chapters, lessonBySlug, lessons } from '../content'
import { codeRuns, go, href, progress, stepState, useProgress } from '../lib'
import type { FlatLesson, Message } from '../types'
import { Icon } from '../components/Icons'
import { SplitFlap } from '../components/SplitFlap'
import { SceneView } from '../components/SceneView'
import { LadderView } from '../components/LadderView'
import { WireText } from '../components/Wire'
import { MissingPage } from './MissingPage'

const lineVar = (key: string) => ({ '--line': `var(--${key})` }) as CSSProperties

function Prose({ text }: { text: string }) {
  return (
    <>
      {codeRuns(text).map((r, i) => (r.code ? <code key={i}>{r.text}</code> : <span key={i}>{r.text}</span>))}
    </>
  )
}

export function LessonPage({ slug, step, railOpen, setRailOpen }: { slug: string; step: number; railOpen: boolean; setRailOpen: (v: boolean) => void }) {
  const lesson = lessonBySlug.get(slug)
  if (!lesson) return <MissingPage />
  return <Lesson key={lesson.slug} lesson={lesson} step={step} railOpen={railOpen} setRailOpen={setRailOpen} />
}

function Lesson({ lesson, step, railOpen, setRailOpen }: { lesson: FlatLesson; step: number; railOpen: boolean; setRailOpen: (v: boolean) => void }) {
  const total = lesson.steps.length
  const index = Math.min(Math.max(step, 1), total) - 1
  const s = lesson.steps[index]
  const state = useMemo(() => stepState(lesson, index), [lesson, index])
  const [view, setView] = useState(lesson.view)
  const [selected, setSelected] = useState<string | undefined>(state.focus)
  const [replayKey, setReplayKey] = useState(0)
  const saved = useProgress()
  const departRef = useRef<HTMLElement>(null)
  const [departH, setDepartH] = useState(86)

  const prev = lessons[lesson.globalIndex - 1]
  const next = lessons[lesson.globalIndex + 1]
  const isLast = index === total - 1
  const done = saved.done.includes(lesson.slug)

  useEffect(() => {
    setSelected(state.focus)
    setReplayKey((k) => k + 1)
  }, [index, state.focus])

  useEffect(() => {
    progress.setLast(lesson.slug, index + 1)
    if (isLast) progress.markDone(lesson.slug)
  }, [lesson.slug, index, isLast])

  useEffect(() => {
    document.title = `${lesson.title} · 180 Ringing`
  }, [lesson.title])

  useLayoutEffect(() => {
    const el = departRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setDepartH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const toStep = (n: number) => go(href.lesson(lesson.slug, n), true)
  const forward = () => {
    if (!isLast) toStep(index + 2)
    else if (next) go(href.lesson(next.slug))
    else go(href.challenges())
  }
  const back = () => {
    if (index > 0) toStep(index)
    else if (prev) go(href.lesson(prev.slug, prev.steps.length))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        forward()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        back()
      } else if (e.key === 'r' || e.key === 'R') {
        setReplayKey((k) => k + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const focusMsg: Message | undefined = lesson.messages.find((m) => m.id === selected)
  const actorName = (id: string) => lesson.actors.find((a) => a.id === id)?.label ?? id
  const nextLabel = !isLast ? `Next: ${lesson.steps[index + 1].short}` : next ? `Next lesson: ${next.title}` : 'On to the challenges'
  const chapter = lesson.chapter

  return (
    <div style={{ ...lineVar(chapter.line), '--depart-h': `${departH}px` } as CSSProperties}>
      <header className="depart" ref={departRef}>
        <div className="depart-plat">
          <span className="depart-label">Platform</span>
          <span className="plat-sign" aria-label={`Chapter ${chapter.number}`}>
            {chapter.number}
          </span>
        </div>
        <div className="depart-main">
          <h1 className="depart-title">{lesson.title}</h1>
          <p className="depart-sub">
            {chapter.title} · Lesson {lesson.index + 1} of {chapter.lessons.length}
            <span className="depart-summary"> · {lesson.summary}</span>
          </p>
        </div>
        <div className="depart-meta">
          <span>
            Time<strong>{lesson.minutes} min</strong>
          </span>
          <span>
            Stops<strong>{total}</strong>
          </span>
          <span>
            Level<strong>{lesson.level}</strong>
          </span>
        </div>
        <div className="depart-status">
          <span className="depart-label" id="status-label">
            Call status
          </span>
          <SplitFlap text={state.status} cells={13} label="Call status" />
        </div>
      </header>

      <div className="lesson">
        <Rail current={lesson.slug} open={railOpen} onClose={() => setRailOpen(false)} />
        <div className="scrim" data-open={railOpen} onClick={() => setRailOpen(false)} />

        <section className="stage" aria-label="Diagram">
          <div className="stage-bar">
            <div className="seg" role="group" aria-label="Diagram view">
              <button type="button" aria-pressed={view === 'scene'} onClick={() => setView('scene')}>
                Scene
              </button>
              <button type="button" aria-pressed={view === 'ladder'} onClick={() => setView('ladder')}>
                Ladder
              </button>
            </div>
            <div className="stage-tools">
              <button type="button" className="text-btn" onClick={() => setReplayKey((k) => k + 1)}>
                <Icon name="replay" />
                Replay
              </button>
            </div>
          </div>
          <div className="stage-canvas">
            {view === 'scene' ? (
              <SceneView lesson={lesson} state={state} selected={selected} onSelect={setSelected} replayKey={replayKey} highlight={s.highlight ?? []} />
            ) : (
              <LadderView lesson={lesson} state={state} selected={selected} onSelect={setSelected} replayKey={replayKey} />
            )}
          </div>
          <div className="legend" aria-hidden="true" data-view={view}>
            <span>
              <i className="l-sig" /> SIP signalling
            </span>
            <span>
              <i className="l-media" /> media (RTP)
            </span>
            <span>
              <i className="l-info" /> other traffic
            </span>
            {chapter.alarm && (
              <span>
                <i className="l-attack" /> attack
              </span>
            )}
          </div>
          <nav className="steps" aria-label="Steps in this lesson">
            <ol>
              {lesson.steps.map((st, i) => (
                <li key={i} data-passed={i < index} data-current={i === index}>
                  <button type="button" onClick={() => toStep(i + 1)} aria-current={i === index ? 'step' : undefined} aria-label={`Step ${i + 1}: ${st.title}`}>
                    <span className="knob">{i + 1}</span>
                    <span className="step-name">{st.short}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </section>

        <aside className="read" aria-label="Lesson text">
          <article className="read-step" aria-live="polite">
            <h2>
              <span className="visually-hidden">
                Step {index + 1} of {total}:{' '}
              </span>
              {s.title}
            </h2>
            {s.body.map((p, i) => (
              <p key={i}>
                <Prose text={p} />
              </p>
            ))}
          </article>
          <div className="read-nav">
            <button type="button" className="btn" onClick={back} disabled={index === 0 && !prev} aria-label="Previous step">
              <Icon name="left" />
              Back
            </button>
            <button type="button" className="btn btn-go" onClick={forward}>
              <span>{nextLabel}</span>
              <Icon name="right" className="go-arrow" />
            </button>
          </div>
          <p className="keys">
            <kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · select any message in the diagram to inspect it
          </p>

          <section className="inspector" aria-label="Message inspector">
            <div className="inspector-head">
              <h3>
                {focusMsg ? focusMsg.label : 'Message inspector'}
              </h3>
              {focusMsg && (
                <span className="inspector-route">
                  {actorName(focusMsg.from)} → {actorName(focusMsg.to)}
                </span>
              )}
            </div>
            {focusMsg?.note && <p className="inspector-note">{focusMsg.note}</p>}
            {focusMsg?.raw ? (
              <WireText raw={focusMsg.raw} lines={focusMsg.id === state.focus ? s.lines : undefined} label={`Wire text of ${focusMsg.label}`} />
            ) : (
              <p className="wire-empty">
                {focusMsg ? 'This arrow summarises traffic; there is no single message to show.' : 'No messages yet. Step forward to send the first one.'}
              </p>
            )}
          </section>

          <section className="read-section">
            <h3>You’ll learn</h3>
            <ul className="outcomes" data-done={done}>
              {lesson.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </section>
          <section className="read-section">
            <h3>Read the spec</h3>
            <ul className="refs">
              {lesson.refs.map((r) => (
                <li key={r.href}>
                  <a href={r.href} target="_blank" rel="noreferrer">
                    {r.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}

function Rail({ current, open, onClose }: { current: string; open: boolean; onClose: () => void }) {
  const saved = useProgress()
  const doneCount = saved.done.length
  return (
    <nav className="rail" data-open={open} aria-label="Course route">
      <div className="rail-head">
        <span>Route</span>
        <span>
          {doneCount}/{lessons.length}
        </span>
      </div>
      {chapters.map((c) => {
        const finished = c.lessons.filter((l) => saved.done.includes(l.slug)).length
        return (
          <div key={c.id} className="rail-chapter" style={lineVar(c.line)}>
            <div className="rail-chapter-title">
              <span className="plat-mini">{c.number}</span>
              {c.title}
              <span className="count">
                {finished}/{c.lessons.length}
              </span>
            </div>
            <ol className="rail-stops">
              {c.lessons.map((l) => {
                const isCurrent = l.slug === current
                const isDone = saved.done.includes(l.slug)
                const isLast = saved.last?.slug === l.slug && !isCurrent
                return (
                  <li key={l.slug} className="rail-stop">
                    <a href={href.lesson(l.slug)} aria-current={isCurrent ? 'page' : undefined} onClick={onClose}>
                      <span className="stop-dot" data-state={isCurrent ? 'current' : isDone ? 'done' : 'open'} aria-hidden="true" />
                      <span>
                        {l.title}
                        {isDone && <span className="visually-hidden"> (finished)</span>}
                      </span>
                      {isLast && <span className="stop-flag" title="Where you left off" />}
                    </a>
                  </li>
                )
              })}
            </ol>
          </div>
        )
      })}
    </nav>
  )
}
