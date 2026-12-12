import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react'
import type { Lesson, Message } from './types'

/* ---------- hash routing (works on GitHub Pages without 404 tricks) ---------- */

export type Route =
  | { name: 'home' }
  | { name: 'lesson'; slug: string; step: number }
  | { name: 'challenges'; id?: string }
  | { name: 'missing' }

function parse(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/'
  const parts = path.split('/').filter(Boolean)
  if (parts.length === 0) return { name: 'home' }
  if (parts[0] === 'lesson' && parts[1]) {
    const n = Number(parts[2] ?? 1)
    return { name: 'lesson', slug: parts[1], step: Number.isFinite(n) && n > 0 ? Math.floor(n) : 1 }
  }
  if (parts[0] === 'challenges') return { name: 'challenges', id: parts[1] }
  return { name: 'missing' }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash))
  useEffect(() => {
    const on = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const href = {
  home: () => '#/',
  lesson: (slug: string, step = 1) => `#/lesson/${slug}${step > 1 ? `/${step}` : ''}`,
  challenges: (id?: string) => `#/challenges${id ? `/${id}` : ''}`,
}

export function go(to: string, replace = false) {
  if (replace) {
    history.replaceState(null, '', to)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = to.replace(/^#/, '')
  }
}

/* ---------- small persistent store ---------- */

interface Saved {
  done: string[]
  last?: { slug: string; step: number }
  challenges: Record<string, 'solved' | 'missed'>
}

const KEY = '180ringing:v1'
const listeners = new Set<() => void>()

function read(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const v = JSON.parse(raw) as Partial<Saved>
      return { done: v.done ?? [], last: v.last, challenges: v.challenges ?? {} }
    }
  } catch {
    /* private mode or corrupt value: start fresh */
  }
  return { done: [], challenges: {} }
}

let state: Saved = read()

function write(next: Saved) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full or unavailable: keep in memory */
  }
  listeners.forEach((l) => l())
}

export const progress = {
  markDone(slug: string) {
    if (!state.done.includes(slug)) write({ ...state, done: [...state.done, slug] })
  },
  setLast(slug: string, step: number) {
    if (state.last?.slug === slug && state.last.step === step) return
    write({ ...state, last: { slug, step } })
  },
  setChallenge(id: string, result: 'solved' | 'missed') {
    if (state.challenges[id] === 'solved') return
    write({ ...state, challenges: { ...state.challenges, [id]: result } })
  },
  reset() {
    write({ done: [], challenges: {} })
  },
}

export function useProgress(): Saved {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}

/* ---------- theme ---------- */

type Theme = 'light' | 'dark'
const THEME_KEY = '180ringing:theme'

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function initialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  return saved === 'light' || saved === 'dark' ? saved : systemTheme()
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0b0d' : '#f5c400')
  }, [theme])
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => {
      if (!localStorage.getItem(THEME_KEY)) setTheme(systemTheme())
    }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const toggle = () =>
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      localStorage.setItem(THEME_KEY, next)
      return next
    })
  return [theme, toggle]
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/* ---------- lesson state at a given step ---------- */

export interface StepState {
  /** Revealed messages in order. */
  revealed: Message[]
  /** Ids revealed at exactly this step. */
  fresh: string[]
  focus?: string
  status: string
  visibleActors: Set<string>
}

export function stepState(lesson: Lesson, stepIndex: number): StepState {
  const byId = new Map(lesson.messages.map((m) => [m.id, m]))
  const revealed: Message[] = []
  let focus: string | undefined
  let status = 'IDLE'
  const usesEnter = lesson.steps.some((s) => s.enter)
  const visible = new Set<string>(usesEnter ? [] : lesson.actors.map((a) => a.id))
  let fresh: string[] = []

  for (let i = 0; i <= stepIndex && i < lesson.steps.length; i++) {
    const s = lesson.steps[i]
    fresh = []
    for (const id of s.reveal ?? []) {
      const m = byId.get(id)
      if (m && !revealed.includes(m)) {
        revealed.push(m)
        fresh.push(id)
      }
    }
    if (s.status) status = s.status
    s.enter?.forEach((a) => visible.add(a))
    if (s.focus) focus = s.focus
    else if (s.reveal?.length) focus = s.reveal[s.reveal.length - 1]
  }
  for (const m of revealed) {
    visible.add(m.from)
    visible.add(m.to)
  }
  return { revealed, fresh, focus, status, visibleActors: visible }
}

/** Splits text on backticks into plain and code runs. */
export function codeRuns(text: string): { code: boolean; text: string }[] {
  return text.split('`').map((t, i) => ({ code: i % 2 === 1, text: t }))
}

/** Measures an element's content box and follows resizes. */
export function useSize(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}
