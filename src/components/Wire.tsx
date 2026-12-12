import type { ReactNode } from 'react'

const METHOD = /^(INVITE|ACK|BYE|CANCEL|REGISTER|OPTIONS|SUBSCRIBE|NOTIFY|MESSAGE|REFER|UPDATE|PRACK|INFO|PUBLISH) \S+ SIP\/2\.0$/

/** Colours one line of wire text: start line, header name, or SDP key. */
export function wireLine(line: string, index: number): ReactNode {
  if (index === 0 && (METHOD.test(line) || line.startsWith('SIP/2.0 '))) {
    return <span className="w-start">{line}</span>
  }
  const sdp = /^([a-z])=(.*)$/.exec(line)
  if (sdp) {
    return (
      <>
        <span className="w-sdp">{sdp[1]}=</span>
        {sdp[2]}
      </>
    )
  }
  const header = /^([A-Za-z][A-Za-z0-9-]*):(.*)$/.exec(line)
  if (header) {
    return (
      <>
        <span className="w-name">{header[1]}:</span>
        {header[2]}
      </>
    )
  }
  return line
}

export function marked(line: string, prefixes: string[] | undefined): boolean {
  if (!prefixes?.length) return false
  return prefixes.some((p) => line.startsWith(p))
}

export function WireText({ raw, lines, label }: { raw: string; lines?: string[]; label: string }) {
  const rows = raw.split('\n')
  return (
    <pre className="wire" aria-label={label} tabIndex={0}>
      <code style={{ all: 'unset' }}>
        {rows.map((l, i) => (
          <span key={i} className="wire-line" data-mark={marked(l, lines)}>
            {wireLine(l, i)}
          </span>
        ))}
      </code>
    </pre>
  )
}
