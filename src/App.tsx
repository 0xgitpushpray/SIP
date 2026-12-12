import { useEffect, useState } from 'react'
import { lessons } from './content'
import { href, useProgress, useRoute, useTheme } from './lib'
import { Icon } from './components/Icons'
import { HomePage } from './pages/HomePage'
import { LessonPage } from './pages/LessonPage'
import { ChallengesPage } from './pages/ChallengesPage'
import { MissingPage } from './pages/MissingPage'

const REPO = 'https://github.com/0xgitpushpray/SIP'

export function App() {
  const route = useRoute()
  const [theme, toggleTheme] = useTheme()
  const saved = useProgress()
  const [railOpen, setRailOpen] = useState(false)

  useEffect(() => {
    setRailOpen(false)
    if (route.name !== 'lesson') window.scrollTo(0, 0)
  }, [route.name, route.name === 'lesson' ? route.slug : ''])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => {
        e.preventDefault()
        document.getElementById('main')?.focus()
      }}>
        Skip to content
      </a>
      <header className="mast">
        {route.name === 'lesson' && (
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label={railOpen ? 'Close course route' : 'Open course route'}
            aria-expanded={railOpen}
            onClick={() => setRailOpen(!railOpen)}
          >
            <Icon name={railOpen ? 'close' : 'menu'} />
          </button>
        )}
        <a className="wordmark" href={href.home()} aria-label="180 Ringing, home">
          <span className="wordmark-flap" aria-hidden="true">
            <span>1</span>
            <span>8</span>
            <span>0</span>
          </span>
          <span className="wordmark-text">Ringing</span>
        </a>
        <nav className="mast-nav" aria-label="Main">
          <a href={href.home()} aria-current={route.name === 'home' || route.name === 'lesson' ? 'page' : undefined}>
            Lessons
          </a>
          <a href={href.challenges()} aria-current={route.name === 'challenges' ? 'page' : undefined}>
            Challenges
          </a>
        </nav>
        <div className="mast-tools">
          <span className="mast-progress">
            {saved.done.length} / {lessons.length} arrived
          </span>
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <a className="icon-btn" href={REPO} target="_blank" rel="noreferrer" aria-label="Source on GitHub">
            <Icon name="github" />
          </a>
        </div>
      </header>

      {route.name === 'home' && (
        <main id="main" tabIndex={-1}>
          <HomePage />
          <Footer />
        </main>
      )}
      {route.name === 'lesson' && (
        <main id="main" tabIndex={-1}>
          <LessonPage slug={route.slug} step={route.step} railOpen={railOpen} setRailOpen={setRailOpen} />
        </main>
      )}
      {route.name === 'challenges' && (
        <>
          <ChallengesPage id={route.id} />
          <Footer />
        </>
      )}
      {route.name === 'missing' && <MissingPage />}
    </>
  )
}

function Footer() {
  return (
    <footer className="foot">
      <p>
        <strong>180 Ringing</strong> · Built by{' '}
        <a href="https://github.com/0xgitpushpray" target="_blank" rel="noreferrer">
          0xgitpushpray
        </a>{' '}
        · MIT License
      </p>
      <p>Examples use documentation addresses (RFC 5737), example domains (RFC 2606) and fictional phone numbers.</p>
    </footer>
  )
}
