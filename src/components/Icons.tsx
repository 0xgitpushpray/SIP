import type { ReactNode } from 'react'
import type { ActorKind } from '../types'

/* One stroke weight, one grid (24×24), round joins: the signage set. */

const paths: Record<ActorKind, ReactNode> = {
  phone: (
    <>
      <path d="M5 9.5c0-2.5 3.1-4.5 7-4.5s7 2 7 4.5v.5h-3.2l-.6-2h-6.4l-.6 2H5z" />
      <path d="M7.5 11h9l2 7.5a1 1 0 0 1-1 1.3h-11a1 1 0 0 1-1-1.3z" />
      <circle cx="12" cy="15.3" r="2" />
    </>
  ),
  laptop: (
    <>
      <rect x="5" y="5.5" width="14" height="9.5" rx="1" />
      <path d="M3 18.5h18l-1.5-3.5h-15z" />
    </>
  ),
  browser: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" />
      <path d="M3.5 8.5h17" />
      <circle cx="6.3" cy="6.5" r=".3" />
      <circle cx="8.3" cy="6.5" r=".3" />
      <path d="M8 14.5l2.5-2.5L8 9.5M12 14.5h4" />
    </>
  ),
  proxy: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h7l-2-2M16 15H9l2 2" />
    </>
  ),
  registrar: (
    <>
      <path d="M6 4.5h10.5A1.5 1.5 0 0 1 18 6v13.5H7.5A1.5 1.5 0 0 1 6 18z" />
      <path d="M6 18a1.5 1.5 0 0 1 1.5-1.5H18M9.5 8h5M9.5 11h5" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" />
      <path d="M5.5 6.5v11c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-11M5.5 12c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5" />
    </>
  ),
  dns: (
    <>
      <path d="M12 3.5v17M8 20.5h8" />
      <path d="M12 6h6.5l2 2-2 2H12zM12 12H5.5l-2 2 2 2H12z" />
    </>
  ),
  router: (
    <>
      <rect x="3.5" y="12" width="17" height="6.5" rx="1.5" />
      <path d="M7 15.25h.01M10 15.25h.01M16.5 12V7M14 6.5a3.5 3.5 0 0 1 5 0" />
    </>
  ),
  cloud: <path d="M7.5 18.5a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.6-1.2 4.6 4.6 0 0 1-.5 9.2z" />,
  attacker: (
    <>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  gateway: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M7.5 9.5h9M14 7l2.5 2.5L14 12M16.5 14.5h-9M10 12l-2.5 2.5L10 17" />
    </>
  ),
  pstn: (
    <>
      <circle cx="12" cy="13" r="6.5" />
      <circle cx="12" cy="13" r="2" />
      <path d="M12 8.2v.01M15.4 9.6v.01M16.8 13v.01M8.6 9.6v.01M7.2 13v.01M8.6 16.4v.01M9 4.5h6" />
    </>
  ),
  sbc: (
    <>
      <path d="M12 3.5l7.5 3v5.5c0 4.5-3.2 7.6-7.5 8.5-4.3-.9-7.5-4-7.5-8.5V6.5z" />
      <path d="M8.5 11h7M13.5 9l2 2-2 2M10.5 13l-2 2 2 2M8.5 15h7" />
    </>
  ),
  stun: (
    <>
      <path d="M4 18.5h16M12 18.5V8" />
      <path d="M7 11a5 5 0 0 1 10 0M4.5 8.5a8 8 0 0 1 15 0" />
    </>
  ),
  carrier: (
    <>
      <path d="M12 7.5l-5 13M12 7.5l5 13M8.6 16.5h6.8M9.8 13.2h4.4" />
      <path d="M8.5 5a5 5 0 0 1 7 0M6.3 2.9a8 8 0 0 1 11.4 0" />
      <circle cx="12" cy="7.5" r=".6" />
    </>
  ),
}

export function ActorIcon({ kind, size = 24, ...rest }: { kind: ActorKind; size?: number; x?: number; y?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[kind]}
    </svg>
  )
}

type UiName = 'sun' | 'moon' | 'github' | 'menu' | 'close' | 'left' | 'right' | 'replay' | 'check'

const ui: Record<UiName, ReactNode> = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  github: (
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="M19 12H5M11 6l-6 6 6 6" />,
  right: <path d="M5 12h14M13 6l6 6-6 6" />,
  replay: (
    <>
      <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" />
      <path d="M4 4v4.5h4.5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
}

export function Icon({ name, className }: { name: UiName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ui[name]}
    </svg>
  )
}
