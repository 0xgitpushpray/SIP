import { useEffect } from 'react'
import { href } from '../lib'
import { SplitFlap } from '../components/SplitFlap'

export function MissingPage() {
  useEffect(() => {
    document.title = '404 Not Found · 180 Ringing'
  }, [])
  return (
    <main className="lost-page" id="main">
      <div style={{ background: 'var(--board)', display: 'inline-block', padding: '12px 14px', borderRadius: 8, fontSize: 30 }}>
        <SplitFlap text="404 NOT FOUND" label="Status" />
      </div>
      <h1>No such stop on this line.</h1>
      <p>The page you asked for doesn’t exist. A SIP server would say the same thing about a user it has never heard of.</p>
      <p>
        <a className="btn btn-go" href={href.home()} style={{ display: 'inline-flex' }}>
          <span>Back to the departures board</span>
        </a>
      </p>
    </main>
  )
}
