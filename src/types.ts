export type ActorKind =
  | 'phone'
  | 'laptop'
  | 'browser'
  | 'proxy'
  | 'registrar'
  | 'database'
  | 'dns'
  | 'router'
  | 'cloud'
  | 'attacker'
  | 'gateway'
  | 'pstn'
  | 'sbc'
  | 'stun'
  | 'carrier'

export interface Actor {
  id: string
  label: string
  kind: ActorKind
  /** Secondary line, usually an address. */
  sub?: string
  /** Scene position, x 0–100, y 0–56. */
  x: number
  y: number
}

export type MessageKind = 'request' | 'response' | 'media' | 'attack' | 'info' | 'lost'

export interface Message {
  id: string
  from: string
  to: string
  /** What the arrow is labelled with, e.g. "INVITE" or "180 Ringing". */
  label: string
  kind?: MessageKind
  /** The wire text shown in the inspector. */
  raw?: string
  /** One-line caption under the inspector title. */
  note?: string
}

export interface Step {
  /** Short name shown on the step route. */
  short: string
  title: string
  /** Paragraphs. Backticks mark inline code. */
  body: string[]
  /** Message ids that appear at this step (cumulative across steps). */
  reveal?: string[]
  /** Message the inspector shows at this step. Defaults to the last revealed. */
  focus?: string
  /** Line prefixes to highlight inside the focused message. */
  lines?: string[]
  /** Split-flap status; carries forward until changed. */
  status?: string
  /** Actors to draw attention to. */
  highlight?: string[]
  /** Actors shown at this step (cumulative). Defaults to all. */
  enter?: string[]
}

export type Level = 'Beginner' | 'Intermediate' | 'Advanced'

export interface Ref {
  label: string
  href: string
}

export interface Lesson {
  slug: string
  title: string
  summary: string
  minutes: number
  level: Level
  view: 'scene' | 'ladder'
  actors: Actor[]
  messages: Message[]
  steps: Step[]
  outcomes: string[]
  refs: Ref[]
}

export interface Chapter {
  id: string
  number: number
  title: string
  blurb: string
  /** Line colour token key: c1–c6, read as var(--c1)…var(--c6) in styles. */
  line: string
  alarm?: boolean
  lessons: Lesson[]
}

export interface FlatLesson extends Lesson {
  chapter: Chapter
  index: number
  globalIndex: number
}

export type Challenge =
  | {
      id: string
      kind: 'choice'
      title: string
      prompt: string
      raw?: string
      options: string[]
      answer: number
      explain: string
      lesson: string
    }
  | {
      id: string
      kind: 'spot'
      title: string
      prompt: string
      raw: string
      /** Zero-based index of the correct line in raw. */
      answer: number
      explain: string
      lesson: string
    }
  | {
      id: string
      kind: 'order'
      title: string
      prompt: string
      /** Items in the correct order; shuffled for display. */
      items: string[]
      explain: string
      lesson: string
    }
