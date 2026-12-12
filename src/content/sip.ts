/**
 * Builds wire text for a SIP message. Pass the start line and headers
 * (without Content-Length) and an optional body; Content-Length is computed
 * from the body as it would be sent, with CRLF line endings.
 */
export function sip(head: string, body?: string): string {
  const headLines = head.trim().split('\n').map((l) => l.trim())
  const bodyText = body ? body.trim().split('\n').map((l) => l.trim()).join('\r\n') + '\r\n' : ''
  const length = new TextEncoder().encode(bodyText).length
  const out = [...headLines, `Content-Length: ${length}`, '']
  if (bodyText) out.push(...bodyText.trimEnd().split('\r\n'))
  return out.join('\n')
}

/** Trims shared indentation from a block of text. */
export function block(text: string): string {
  return text
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .join('\n')
}

export const RFC = (n: number, section?: string, label?: string) => ({
  label: label ?? `RFC ${n}${section ? ` §${section}` : ''}`,
  href: `https://www.rfc-editor.org/rfc/rfc${n}${section ? `#section-${section}` : ''}`,
})
