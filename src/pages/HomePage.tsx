import { useEffect, useState, type CSSProperties } from 'react'
import { chapters, lessonBySlug, lessons, totalMinutes } from '../content'
import { go, href, useProgress, usePrefersReducedMotion } from '../lib'
import { SplitFlap } from '../components/SplitFlap'
import { Icon } from '../components/Icons'

const SEQUENCE = [
  { status: 'DIALLING', arrow: 'Alice → Bob', wire: 'INVITE sip:bob@biloxi.example.com SIP/2.0' },
  { status: '100 TRYING', arrow: 'proxy → Alice', wire: 'SIP/2.0 100 Trying' },
  { status: '180 RINGING', arrow: 'Bob → Alice', wire: 'SIP/2.0 180 Ringing' },
  { status: '200 OK', arrow: 'Bob → Alice', wire: 'SIP/2.0 200 OK' },
  { status: 'IN CALL', arrow: 'Alice ⇄ Bob', wire: 'RTP  PT=0  seq=4711  ts=160320' },
]

export function HomePage() {
  const saved = useProgress()
  const reduced = usePrefersReducedMotion()
  const [tick, setTick] = useState(2)

  useEffect(() => {
    document.title = '180 Ringing · A visual course on SIP'
  }, [])

  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setTick((t) => (t + 1) % SEQUENCE.length), 2600)
    return () => clearInterval(id)
  }, [reduced])

  const last = saved.last ? lessonBySlug.get(saved.last.slug) : undefined
  const frame = SEQUENCE[tick]
  const hours = Math.round((totalMinutes / 60) * 2) / 2

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div>
            <h1 id="hero-title">How a phone call really works on the internet.</h1>
            <p className="hero-lede">
              A visual course on SIP, the protocol behind VoIP, office phones, video calls and mobile calling. Step through real call flows one message at a time, and read the actual text that crosses the wire.
            </p>
            <div className="hero-actions">
              {last && saved.last ? (
                <>
                  <a className="btn btn-go" href={href.lesson(last.slug, saved.last.step)}>
                    <span>Continue: {last.title}</span>
                    <Icon name="right" className="go-arrow" />
                  </a>
                  <a className="btn" href={href.lesson(lessons[0].slug)}>
                    Start from lesson 1
                  </a>
                </>
              ) : (
                <>
                  <a className="btn btn-go" href={href.lesson(lessons[0].slug)}>
                    <span>Board lesson 1</span>
                    <Icon name="right" className="go-arrow" />
                  </a>
                  <a className="btn" href={href.challenges()}>
                    Try the challenges
                  </a>
                </>
              )}
            </div>
          </div>
          <div className="hero-board" aria-label="A call in progress">
            <div className="hero-board-head">
              <span>Call status</span>
              <span>atlanta → biloxi</span>
            </div>
            <SplitFlap text={frame.status} cells={11} label="Call status" />
            <div className="hero-call">
              <b>{frame.arrow}</b>
              <span className="wire-mini">{frame.wire}</span>
              <span />
            </div>
            <div className="hero-facts">
              <span>{lessons.length} lessons</span>
              <span>{chapters.length} chapters</span>
              <span>About {hours} hours</span>
              <span>Free, no sign-up</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="board-title">
        <div className="section-head">
          <h2 id="board-title">Departures</h2>
          <p>Every lesson, beginner to expert. Each one assumes only the lessons above it. Your progress stays in this browser.</p>
        </div>
        <div className="board">
          <table>
            <thead>
              <tr>
                <th className="num">No.</th>
                <th>Destination</th>
                <th className="time-h">Time</th>
                <th className="lvl-h">Level</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {chapters.map((c) => (
                <ChapterRows key={c.id} chapterId={c.id} />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2 id="how-title">How the lessons work</h2>
        </div>
        <div className="how">
          <div>
            <h3>Step, don’t scroll</h3>
            <p>Each lesson is a diagram you move through one step at a time with the arrow keys. Each step changes one thing.</p>
          </div>
          <div>
            <h3>Two views of one call</h3>
            <p>Early lessons show a map of phones and servers. Later ones switch to the ladder diagrams engineers use. You can flip between them at any step.</p>
          </div>
          <div>
            <h3>Real wire text</h3>
            <p>Select any message to read it as it would appear in a packet capture, with the lines that matter for this step marked.</p>
          </div>
        </div>
      </section>
    </>
  )
}

function ChapterRows({ chapterId }: { chapterId: string }) {
  const saved = useProgress()
  const c = chapters.find((x) => x.id === chapterId)!
  const style = { '--line': `var(--${c.line})` } as CSSProperties
  return (
    <>
      <tr className="chapter-row">
        <td colSpan={5}>
          <div className="ch" style={style}>
            <span className="plat-sign">{c.number}</span>
            <span>
              {c.title} <small>{c.blurb}</small>
            </span>
          </div>
        </td>
      </tr>
      {c.lessons.map((l) => {
        const flat = lessonBySlug.get(l.slug)!
        const done = saved.done.includes(l.slug)
        const boarding = !done && saved.last?.slug === l.slug
        const state = done ? 'done' : boarding ? 'boarding' : 'open'
        const label = done ? 'Arrived' : 'Boarding'
        const link = href.lesson(l.slug, boarding && saved.last ? saved.last.step : 1)
        return (
          <tr key={l.slug} className="lesson-row" onClick={() => go(link)}>
            <td className="num">
              <a className="row-link" href={link} tabIndex={-1} aria-hidden="true">
                {c.number}.{flat.index + 1}
              </a>
            </td>
            <td>
              <a className="row-link" href={link}>
                <span className="dest">{l.title}</span>
                <span className="dest-sub">{l.summary}</span>
              </a>
            </td>
            <td className="time">
              <span className="row-link">{l.minutes} min</span>
            </td>
            <td className="lvl">
              <span className="row-link">{l.level}</span>
            </td>
            <td className="stat">
              <span className="row-link">
                {state !== 'open' && (
                  <span className="status-chip" data-state={state}>
                    <span className="punch" aria-hidden="true" />
                    {label}
                  </span>
                )}
              </span>
            </td>
          </tr>
        )
      })}
    </>
  )
}
