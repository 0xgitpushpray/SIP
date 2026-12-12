import type { Chapter, Message } from '../types'
import { block, RFC, sip } from './sip'
import { D_ACK, D_INVITE, D_OK, RTP_PACKET, SDP_ANSWER, SDP_OFFER } from './common'

/* ---------- REGISTER ---------- */

const REG1 = sip(`REGISTER sip:registrar.biloxi.example.com SIP/2.0
  Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds7
  Max-Forwards: 70
  To: Bob <sip:bob@biloxi.example.com>
  From: Bob <sip:bob@biloxi.example.com>;tag=456248
  Call-ID: 843817637684230@998sdasdh09
  CSeq: 1826 REGISTER
  Contact: <sip:bob@198.51.100.4:5060>
  Expires: 7200`)

const REG401 = sip(`SIP/2.0 401 Unauthorized
  Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds7
  To: Bob <sip:bob@biloxi.example.com>;tag=2493k59kd
  From: Bob <sip:bob@biloxi.example.com>;tag=456248
  Call-ID: 843817637684230@998sdasdh09
  CSeq: 1826 REGISTER
  WWW-Authenticate: Digest realm="biloxi.example.com", qop="auth", nonce="ea9c8e88df84f1cec4341ae6cbe5a359", algorithm=MD5`)

const REG2 = sip(`REGISTER sip:registrar.biloxi.example.com SIP/2.0
  Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds8
  Max-Forwards: 70
  To: Bob <sip:bob@biloxi.example.com>
  From: Bob <sip:bob@biloxi.example.com>;tag=456248
  Call-ID: 843817637684230@998sdasdh09
  CSeq: 1827 REGISTER
  Contact: <sip:bob@198.51.100.4:5060>
  Expires: 7200
  Authorization: Digest username="bob", realm="biloxi.example.com", nonce="ea9c8e88df84f1cec4341ae6cbe5a359", uri="sip:registrar.biloxi.example.com", qop=auth, nc=00000001, cnonce="0a4f113b", response="6629fae49393a05397450978507c4ef1", algorithm=MD5`)

const REG200 = sip(`SIP/2.0 200 OK
  Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds8
  To: Bob <sip:bob@biloxi.example.com>;tag=2493k59kd
  From: Bob <sip:bob@biloxi.example.com>;tag=456248
  Call-ID: 843817637684230@998sdasdh09
  CSeq: 1827 REGISTER
  Contact: <sip:bob@198.51.100.4:5060>;expires=3600
  Date: Sat, 12 Dec 2026 09:00:00 GMT`)

/* ---------- The trapezoid ---------- */

const VA = 'Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK74bf9'
const V1 = 'Via: SIP/2.0/UDP ss1.atlanta.example.com:5060;branch=z9hG4bK2d4790.1'
const V2 = 'Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bK721e4.1'
const CALL = `From: Alice <sip:alice@atlanta.example.com>;tag=9fxced76sl
  Call-ID: 3848276298220188511@atlanta.example.com`
const TO = 'To: Bob <sip:bob@biloxi.example.com>'
const TOT = 'To: Bob <sip:bob@biloxi.example.com>;tag=314159'

function inv(ruri: string, vias: string[], mf: number) {
  return sip(
    `INVITE ${ruri} SIP/2.0
     ${vias.join('\n')}
     Max-Forwards: ${mf}
     ${TO}
     ${CALL}
     CSeq: 1 INVITE
     Contact: <sip:alice@192.0.2.101:5060>
     Content-Type: application/sdp`,
    SDP_OFFER,
  )
}

function resp(status: string, vias: string[], tagged: boolean, extra = '', body?: string) {
  return sip(
    `SIP/2.0 ${status}
     ${vias.join('\n')}
     ${tagged ? TOT : TO}
     ${CALL}
     CSeq: 1 INVITE${extra ? '\n' + extra : ''}`,
    body,
  )
}

const VA0 = 'Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK74bf9'
const BOBC = 'Contact: <sip:bob@198.51.100.4:5060>'
const SDPCT = 'Content-Type: application/sdp'

export const trapezoid: Message[] = [
  { id: 'f1', from: 'alice', to: 'p1', label: 'INVITE', kind: 'request', raw: inv('sip:bob@biloxi.example.com', [VA0], 70), note: 'F1: Alice → her own outbound proxy.' },
  { id: 'f2', from: 'p1', to: 'alice', label: '100 Trying', kind: 'response', raw: resp('100 Trying', [VA], false), note: 'F2: hop-by-hop. Stops Alice resending.' },
  { id: 'f3', from: 'p1', to: 'p2', label: 'INVITE', kind: 'request', raw: inv('sip:bob@biloxi.example.com', [V1, VA], 69), note: 'F3: Atlanta adds its own Via on top.' },
  { id: 'f4', from: 'p2', to: 'p1', label: '100 Trying', kind: 'response', raw: resp('100 Trying', [V1, VA], false) },
  { id: 'f5', from: 'p2', to: 'bob', label: 'INVITE', kind: 'request', raw: inv('sip:bob@198.51.100.4:5060', [V2, V1, VA], 68), note: 'F5: Request-URI rewritten to Bob’s registered Contact.' },
  { id: 'f6', from: 'bob', to: 'p2', label: '180 Ringing', kind: 'response', raw: resp('180 Ringing', [V2, V1, VA], true, BOBC), note: 'F6: three Vias, the full return path.' },
  { id: 'f7', from: 'p2', to: 'p1', label: '180 Ringing', kind: 'response', raw: resp('180 Ringing', [V1, VA], true, BOBC), note: 'F7: Biloxi removed its own Via.' },
  { id: 'f8', from: 'p1', to: 'alice', label: '180 Ringing', kind: 'response', raw: resp('180 Ringing', [VA], true, BOBC), note: 'F8: one Via left: Alice’s.' },
  { id: 'f9', from: 'bob', to: 'p2', label: '200 OK', kind: 'response', raw: resp('200 OK', [V2, V1, VA], true, `${BOBC}\n${SDPCT}`, SDP_ANSWER) },
  { id: 'f10', from: 'p2', to: 'p1', label: '200 OK', kind: 'response', raw: resp('200 OK', [V1, VA], true, `${BOBC}\n${SDPCT}`, SDP_ANSWER) },
  { id: 'f11', from: 'p1', to: 'alice', label: '200 OK', kind: 'response', raw: resp('200 OK', [VA], true, `${BOBC}\n${SDPCT}`, SDP_ANSWER) },
  {
    id: 'f12', from: 'alice', to: 'bob', label: 'ACK', kind: 'request',
    raw: sip(`ACK sip:bob@198.51.100.4:5060 SIP/2.0
      Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK74bd5
      Max-Forwards: 70
      ${TOT}
      ${CALL}
      CSeq: 1 ACK`),
    note: 'F12: straight to Bob’s Contact. The proxies are no longer involved.',
  },
  { id: 'rtp', from: 'alice', to: 'bob', label: 'RTP audio', kind: 'media', raw: RTP_PACKET },
  {
    id: 'f13', from: 'bob', to: 'alice', label: 'BYE', kind: 'request',
    raw: sip(`BYE sip:alice@192.0.2.101:5060 SIP/2.0
      Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds10
      Max-Forwards: 70
      From: Bob <sip:bob@biloxi.example.com>;tag=314159
      To: Alice <sip:alice@atlanta.example.com>;tag=9fxced76sl
      Call-ID: 3848276298220188511@atlanta.example.com
      CSeq: 1 BYE`),
    note: 'Bob’s first request in this dialog, so his own CSeq count starts at 1.',
  },
  {
    id: 'f14', from: 'alice', to: 'bob', label: '200 OK', kind: 'response',
    raw: sip(`SIP/2.0 200 OK
      Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds10
      From: Bob <sip:bob@biloxi.example.com>;tag=314159
      To: Alice <sip:alice@atlanta.example.com>;tag=9fxced76sl
      Call-ID: 3848276298220188511@atlanta.example.com
      CSeq: 1 BYE`),
  },
]

/* ---------- Hold ---------- */

export const HOLD_OFFER = block(`
  v=0
  o=alice 2890844526 2890844527 IN IP4 192.0.2.101
  s=-
  c=IN IP4 192.0.2.101
  t=0 0
  m=audio 49170 RTP/AVP 0
  a=rtpmap:0 PCMU/8000
  a=sendonly
`)
export const HOLD_ANSWER = block(`
  v=0
  o=bob 2808844564 2808844565 IN IP4 198.51.100.4
  s=-
  c=IN IP4 198.51.100.4
  t=0 0
  m=audio 3456 RTP/AVP 0
  a=rtpmap:0 PCMU/8000
  a=recvonly
`)
export const DLG = `To: Bob <sip:bob@biloxi.example.com>;tag=a6c85cf
  From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
  Call-ID: a84b4c76e66710@192.0.2.101`

/* ---------- CANCEL ---------- */

const CV_A = 'Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK74bf9'
const CV_P = 'Via: SIP/2.0/UDP ss1.atlanta.example.com:5060;branch=z9hG4bK2d4790.1'
const CC = `From: Alice <sip:alice@atlanta.example.com>;tag=9fxced76sl
  Call-ID: 2xTb9vxSit55XU7p8@atlanta.example.com`

export const chapter2: Chapter = {
  id: 'making-a-call',
  number: 2,
  title: 'Making a Call',
  blurb: 'Registration, the full call flow through servers, the audio deal, and hanging up.',
  line: 'c2',
  lessons: [
    {
      slug: 'register',
      title: 'REGISTER: Telling the Network Where You Are',
      summary: 'Before anyone can call Bob, his phone has to check in, prove who it is, and leave a forwarding address.',
      minutes: 9,
      level: 'Beginner',
      view: 'scene',
      actors: [
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 12, y: 34 },
        { id: 'reg', label: 'Registrar', kind: 'registrar', sub: 'registrar.biloxi.example.com', x: 54, y: 34 },
        { id: 'loc', label: 'Location service', kind: 'database', sub: 'bindings', x: 88, y: 14 },
      ],
      messages: [
        { id: 'r1', from: 'bob', to: 'reg', label: 'REGISTER', kind: 'request', raw: REG1 },
        { id: 'r401', from: 'reg', to: 'bob', label: '401 Unauthorized', kind: 'response', raw: REG401 },
        { id: 'r2', from: 'bob', to: 'reg', label: 'REGISTER + auth', kind: 'request', raw: REG2, note: 'MD5 is still common. RFC 8760 adds SHA-256; prefer it where both ends support it.' },
        {
          id: 'save', from: 'reg', to: 'loc', label: 'save binding', kind: 'info',
          raw: block(`
            AOR      sip:bob@biloxi.example.com
            Contact  sip:bob@198.51.100.4:5060
            Expires  3600 s   (Bob asked for 7200)
            Call-ID  843817637684230@998sdasdh09   CSeq 1827
          `),
          note: 'Internal to the provider. Not a SIP message.',
        },
        { id: 'r200', from: 'reg', to: 'bob', label: '200 OK', kind: 'response', raw: REG200 },
      ],
      steps: [
        {
          short: 'Boot',
          title: 'A phone wakes up somewhere',
          body: [
            'Bob plugs in his desk phone. It just got an IP address, `198.51.100.4`, which nobody else knows yet. If Alice calls `sip:bob@biloxi.example.com` now, the network has no idea where to send it.',
          ],
          status: 'OFFLINE',
        },
        {
          short: 'Register',
          title: 'REGISTER: “this is where I am”',
          body: [
            'The phone sends `REGISTER` to its provider’s registrar. `To` holds the address being registered (Bob’s AOR). `Contact` holds where calls should go. `Expires` asks for the binding to last 7200 seconds.',
          ],
          reveal: ['r1'],
          lines: ['REGISTER ', 'To:', 'Contact', 'Expires'],
          status: 'REGISTERING',
        },
        {
          short: 'Challenge',
          title: 'The registrar asks for proof',
          body: [
            'Anyone could claim to be Bob, so the registrar answers `401 Unauthorized` with a challenge: a `realm` and a random `nonce`, a number used once.',
            'This is digest authentication, borrowed from HTTP. The password itself never crosses the wire.',
          ],
          reveal: ['r401'],
          lines: ['SIP/2.0 401', 'WWW-Authenticate'],
          status: '401 CHALLENGE',
        },
        {
          short: 'Prove',
          title: 'Bob’s phone answers the challenge',
          body: [
            'The phone hashes its username, realm, password, the nonce and a few other values, then repeats the REGISTER with an `Authorization` header holding the result in `response`.',
            'The registrar does the same calculation with the password it stores. If the two hashes match, Bob knew the password. Note the CSeq went up by one: this is a new request.',
          ],
          reveal: ['r2'],
          lines: ['Authorization', 'CSeq'],
          status: 'VERIFYING',
        },
        {
          short: 'Bind',
          title: 'A binding is stored',
          body: [
            'The registrar writes a binding to the location service: Bob’s AOR now points at his phone’s Contact. When a call for Bob arrives, a proxy reads this table, as you saw in the previous chapter.',
          ],
          reveal: ['save'],
          highlight: ['loc'],
        },
        {
          short: 'OK',
          title: '200 OK, with a shorter lease',
          body: [
            'The registrar confirms with `200 OK` and lists the current bindings. It granted 3600 seconds, not the 7200 Bob asked for. Registrars may shorten a lease, and phones must honour the value they get back.',
          ],
          reveal: ['r200'],
          lines: ['SIP/2.0 200', 'Contact'],
          status: 'REGISTERED',
        },
        {
          short: 'Refresh',
          title: 'Refresh, add devices, sign off',
          body: [
            'Before the lease runs out, the phone registers again. If it doesn’t, the binding expires and calls stop arriving. That is how a phone that lost power quietly disappears.',
            'Bob’s laptop can register the same AOR too: one AOR, several Contacts, and an incoming call can ring all of them. Sending `Expires: 0` removes a binding.',
          ],
          focus: 'r200',
          status: 'REGISTERED',
        },
      ],
      outcomes: [
        'Why phones register and what a binding is',
        'How a 401 challenge and digest authentication work',
        'Why registrations expire and are refreshed',
      ],
      refs: [RFC(3261, '10', 'RFC 3261 §10: Registrations'), RFC(3261, '22', 'RFC 3261 §22: Authentication'), RFC(8760, undefined, 'RFC 8760: SHA-256 digest for SIP')],
    },
    {
      slug: 'the-invite-dance',
      title: 'The INVITE Dance',
      summary: 'The classic SIP trapezoid: one call, two proxies, fourteen messages, read on a ladder diagram.',
      minutes: 11,
      level: 'Beginner',
      view: 'ladder',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 8, y: 42 },
        { id: 'p1', label: 'atlanta proxy', kind: 'proxy', sub: 'ss1.atlanta.example.com', x: 34, y: 12 },
        { id: 'p2', label: 'biloxi proxy', kind: 'proxy', sub: 'ss2.biloxi.example.com', x: 66, y: 12 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 92, y: 42 },
      ],
      messages: trapezoid,
      steps: [
        {
          short: 'Ladder',
          title: 'Reading a ladder diagram',
          body: [
            'From here on, most calls are drawn as ladder diagrams, the way engineers sketch them and tools like Wireshark and sngrep display them. Each vertical line is a party. Time runs downward. Each arrow is one message.',
            'The four parties form the shape RFC 3261 calls the SIP trapezoid: Alice and her provider’s proxy in Atlanta, Bob and his provider’s proxy in Biloxi. Use the Scene switch to see the same call as a map.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Outbound',
          title: 'Alice hands the INVITE to her proxy',
          body: [
            'Alice’s phone is set up to send everything through `ss1.atlanta.example.com`. The proxy answers at once with `100 Trying`: “I have it, stop resending.”',
            '100 Trying travels only one hop. It is a promise from the proxy, not from Bob.',
          ],
          reveal: ['f1', 'f2'],
          focus: 'f1',
          lines: ['INVITE ', 'Via'],
          status: '100 TRYING',
        },
        {
          short: 'Across',
          title: 'Proxy to proxy',
          body: [
            'Atlanta sees `biloxi.example.com` in the Request-URI, finds Biloxi’s proxy through DNS, and forwards the INVITE. It adds its own `Via` on top and lowers `Max-Forwards` to 69.',
          ],
          reveal: ['f3', 'f4'],
          focus: 'f3',
          lines: ['Via', 'Max-Forwards'],
        },
        {
          short: 'Locate',
          title: 'Biloxi finds Bob’s phone',
          body: [
            'Biloxi is responsible for Bob. It checks the location service, finds the binding Bob’s phone registered, and rewrites the Request-URI to `sip:bob@198.51.100.4:5060`. Three Vias now record the path.',
          ],
          reveal: ['f5'],
          lines: ['INVITE ', 'Via'],
          status: 'ROUTING',
        },
        {
          short: 'Ringing',
          title: 'Ringing travels back the way it came',
          body: [
            'Bob’s phone rings and sends `180 Ringing`. Responses don’t look anything up: each hop reads the top Via, removes it, and sends the response to the next one. Step through F6 to F8 in the inspector and watch the Via stack shrink.',
            'Alice hears a ringing tone, which her own phone generates when the 180 arrives.',
          ],
          reveal: ['f6', 'f7', 'f8'],
          focus: 'f7',
          lines: ['Via', 'To:'],
          status: '180 RINGING',
        },
        {
          short: 'Answer',
          title: 'Bob answers',
          body: [
            '`200 OK` follows the same Via path back, carrying Bob’s SDP answer. Bob’s `To` tag, added on the 180, now completes the dialog identity.',
          ],
          reveal: ['f9', 'f10', 'f11'],
          focus: 'f11',
          lines: ['SIP/2.0 200', 'Contact'],
          status: '200 OK',
        },
        {
          short: 'ACK',
          title: 'The ACK skips the proxies',
          body: [
            'Alice sends `ACK` directly to the address in Bob’s `Contact`. Neither proxy asked to stay in the conversation, so they drop out once the call is set up. Chapter 3 shows how a proxy can stay with Record-Route.',
          ],
          reveal: ['f12'],
          lines: ['ACK '],
          status: 'CONNECTED',
        },
        {
          short: 'Media',
          title: 'Audio flows end to end',
          body: [
            'RTP goes straight between the phones at the addresses in their SDP. The proxies never touch the audio.',
          ],
          reveal: ['rtp'],
          status: 'IN CALL',
        },
        {
          short: 'BYE',
          title: 'Bob hangs up',
          body: [
            'Either side can end the call. Bob’s phone sends `BYE` straight to Alice’s Contact, and her phone answers `200 OK`. The dialog and the media stop.',
            'Count them: fourteen SIP messages for one short call. Every trace you read from now on is a variation of this one.',
          ],
          reveal: ['f13', 'f14'],
          focus: 'f13',
          lines: ['BYE ', 'CSeq'],
          status: 'ENDED',
        },
      ],
      outcomes: [
        'How to read a ladder diagram',
        'The full trapezoid call flow, message by message',
        'Why responses follow Via headers back',
        'Why the ACK and BYE can bypass the proxies',
      ],
      refs: [RFC(3261, '4', 'RFC 3261 §4: Overview of operation'), RFC(3665, '3.2', 'RFC 3665 §3.2: Basic call flows')],
    },
    {
      slug: 'sdp-offer-answer',
      title: 'SDP: Agreeing on the Audio',
      summary: 'Inside the INVITE sits an offer: addresses, ports and codecs. The answer picks from it.',
      minutes: 9,
      level: 'Intermediate',
      view: 'scene',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 12, y: 30 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 88, y: 30 },
      ],
      messages: [
        { id: 'invite', from: 'alice', to: 'bob', label: 'INVITE (offer)', kind: 'request', raw: D_INVITE },
        { id: 'ok', from: 'bob', to: 'alice', label: '200 OK (answer)', kind: 'response', raw: D_OK },
        { id: 'ack', from: 'alice', to: 'bob', label: 'ACK', kind: 'request', raw: D_ACK },
        { id: 'rtp', from: 'alice', to: 'bob', label: 'RTP PCMU', kind: 'media', raw: RTP_PACKET },
        {
          id: 'hold', from: 'alice', to: 'bob', label: 're-INVITE (hold)', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK0dbh3
            Max-Forwards: 70
            ${DLG}
            CSeq: 314160 INVITE
            Contact: <sip:alice@192.0.2.101:5060>
            Content-Type: application/sdp`, HOLD_OFFER),
          note: 'Same Call-ID and tags: a new offer inside the existing call.',
        },
        {
          id: 'holdok', from: 'bob', to: 'alice', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK0dbh3
            ${DLG}
            CSeq: 314160 INVITE
            Contact: <sip:bob@198.51.100.4:5060>
            Content-Type: application/sdp`, HOLD_ANSWER),
        },
      ],
      steps: [
        {
          short: 'Not SIP',
          title: 'SDP describes, SIP delivers',
          body: [
            'SIP can set up any kind of session: voice, video, chat. It leaves the details to a separate format carried in its body: SDP, the Session Description Protocol. Despite the name, SDP is just a description: lines of `letter=value`.',
            'One side makes an offer and the other answers it. RFC 3264 defines the rules.',
          ],
          reveal: ['invite'],
          lines: ['Content-Type'],
          status: 'OFFER',
        },
        {
          short: 'Session',
          title: 'Who, and which version',
          body: [
            '`v=0` is the version. `o=` is the origin: a username, a session ID, a version number that goes up whenever the offer changes, and an address. `s=` is a session name, usually just `-`. `t=0 0` means the session is not time-limited.',
          ],
          lines: ['v=', 'o=', 's=', 't='],
        },
        {
          short: 'Where',
          title: 'c= and m=: where to send the sound',
          body: [
            '`c=IN IP4 192.0.2.101` is the address where Alice wants to receive audio. `m=audio 49170 RTP/AVP 0 8 96` says: an audio stream on port 49170, using RTP, with three possible formats.',
            'When audio flows one way only, check these two lines first. Chapter 4 shows how NAT breaks them.',
          ],
          lines: ['c=', 'm='],
        },
        {
          short: 'Codecs',
          title: 'Payload types and codecs',
          body: [
            'The numbers after `RTP/AVP` are payload types in preference order. `0` and `8` are static: everybody knows they mean G.711 μ-law (PCMU) and A-law (PCMA). Numbers from 96 up are dynamic, so `a=rtpmap:96 opus/48000/2` defines what 96 means for this call.',
          ],
          lines: ['m=', 'a=rtpmap'],
        },
        {
          short: 'Answer',
          title: 'The answer picks',
          body: [
            'Bob’s 200 OK carries the answer: his own `c=` address, his port `3456`, and only the codecs he accepts from Alice’s list, here just PCMU. Each side now knows where to send audio and in what format.',
            'An answer may not add codecs the offer didn’t contain. Answering a port of `0` declines that stream.',
          ],
          reveal: ['ok'],
          lines: ['c=', 'm=', 'a=rtpmap'],
          status: 'ANSWER',
        },
        {
          short: 'Flow',
          title: 'Media starts',
          body: [
            'After the ACK, Alice sends PCMU to `198.51.100.4:3456` and Bob sends to `192.0.2.101:49170`. Each RTP packet carries payload type 0, so the receiver knows how to decode it.',
          ],
          reveal: ['ack', 'rtp'],
          focus: 'rtp',
          status: 'IN CALL',
        },
        {
          short: 'Hold',
          title: 'A new offer mid-call: hold',
          body: [
            'To put Bob on hold, Alice sends a re-INVITE inside the same dialog with a new offer: `a=sendonly`, so she’ll send hold music but not listen. Bob answers `a=recvonly`. The `o=` version went up by one on both sides.',
            'Any change to the media (hold, adding video, switching codec) is a new offer and answer.',
          ],
          reveal: ['hold', 'holdok'],
          focus: 'hold',
          lines: ['o=', 'a=sendonly', 'CSeq'],
          status: 'ON HOLD',
        },
      ],
      outcomes: [
        'What SDP is and where it travels',
        'How to read c=, m= and a=rtpmap lines',
        'How the offer/answer exchange settles codecs and ports',
        'How hold works with a re-INVITE',
      ],
      refs: [RFC(8866, undefined, 'RFC 8866: SDP'), RFC(3264, undefined, 'RFC 3264: Offer/answer model')],
    },
    {
      slug: 'bye-and-cancel',
      title: 'Hanging Up: BYE and CANCEL',
      summary: 'Ending a call that was answered is easy. Ending one that is still ringing takes a few more messages.',
      minutes: 7,
      level: 'Intermediate',
      view: 'ladder',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 10, y: 34 },
        { id: 'p1', label: 'atlanta proxy', kind: 'proxy', sub: 'ss1.atlanta.example.com', x: 50, y: 14 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 90, y: 34 },
      ],
      messages: [
        {
          id: 'inv', from: 'alice', to: 'p1', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@biloxi.example.com SIP/2.0
            ${CV_A}
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            ${CC}
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
        },
        {
          id: 'inv2', from: 'p1', to: 'bob', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            ${CV_P}
            ${CV_A}
            Max-Forwards: 69
            To: Bob <sip:bob@biloxi.example.com>
            ${CC}
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
        },
        {
          id: 'ring', from: 'bob', to: 'alice', label: '180 Ringing', kind: 'response',
          raw: sip(`SIP/2.0 180 Ringing
            ${CV_A}
            To: Bob <sip:bob@biloxi.example.com>;tag=8321234356
            ${CC}
            CSeq: 1 INVITE`),
          note: 'Drawn as one arrow: it passes back through the proxy.',
        },
        {
          id: 'can', from: 'alice', to: 'p1', label: 'CANCEL', kind: 'request',
          raw: sip(`CANCEL sip:bob@biloxi.example.com SIP/2.0
            ${CV_A}
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            ${CC}
            CSeq: 1 CANCEL`),
          note: 'Same Request-URI, Call-ID, From tag, CSeq number and branch as the INVITE. No To tag.',
        },
        {
          id: 'canok', from: 'p1', to: 'alice', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            ${CV_A}
            To: Bob <sip:bob@biloxi.example.com>;tag=bb38a2
            ${CC}
            CSeq: 1 CANCEL`),
          note: 'This 200 answers the CANCEL, not the INVITE.',
        },
        {
          id: 'can2', from: 'p1', to: 'bob', label: 'CANCEL', kind: 'request',
          raw: sip(`CANCEL sip:bob@198.51.100.4:5060 SIP/2.0
            ${CV_P}
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            ${CC}
            CSeq: 1 CANCEL`),
        },
        {
          id: 'can2ok', from: 'bob', to: 'p1', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            ${CV_P}
            To: Bob <sip:bob@biloxi.example.com>;tag=8321234356
            ${CC}
            CSeq: 1 CANCEL`),
        },
        {
          id: 't487', from: 'bob', to: 'p1', label: '487 Request Terminated', kind: 'response',
          raw: sip(`SIP/2.0 487 Request Terminated
            ${CV_P}
            ${CV_A}
            To: Bob <sip:bob@biloxi.example.com>;tag=8321234356
            ${CC}
            CSeq: 1 INVITE`),
          note: 'The INVITE gets its own final answer.',
        },
        {
          id: 'ack1', from: 'p1', to: 'bob', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@198.51.100.4:5060 SIP/2.0
            ${CV_P}
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>;tag=8321234356
            ${CC}
            CSeq: 1 ACK`),
        },
        {
          id: 'a487', from: 'p1', to: 'alice', label: '487 Request Terminated', kind: 'response',
          raw: sip(`SIP/2.0 487 Request Terminated
            ${CV_A}
            To: Bob <sip:bob@biloxi.example.com>;tag=8321234356
            ${CC}
            CSeq: 1 INVITE`),
        },
        {
          id: 'ack2', from: 'alice', to: 'p1', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@biloxi.example.com SIP/2.0
            ${CV_A}
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>;tag=8321234356
            ${CC}
            CSeq: 1 ACK`),
        },
      ],
      steps: [
        {
          short: 'BYE',
          title: 'After an answer: BYE',
          body: [
            'Once a call is answered there is a dialog, and either side ends it with `BYE`. It is one request and one `200 OK`, sent end to end, as you saw at the end of the last lesson.',
            'But what if Alice gives up while Bob’s phone is still ringing? There is no dialog yet, so there is nothing to BYE.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Ringing',
          title: 'A call that is still ringing',
          body: [
            'Alice calls Bob through her proxy. Bob’s phone rings and `180 Ringing` comes back. No final response has been sent yet, so the INVITE transaction is still open.',
          ],
          reveal: ['inv', 'inv2', 'ring'],
          focus: 'ring',
          status: '180 RINGING',
        },
        {
          short: 'CANCEL',
          title: 'Alice hangs up early: CANCEL',
          body: [
            '`CANCEL` asks “stop working on my INVITE”. It copies the INVITE’s identity (Request-URI, Call-ID, From, CSeq number, top Via branch) so each hop can match it to the transaction it is cancelling.',
          ],
          reveal: ['can'],
          lines: ['CANCEL ', 'CSeq', 'Via'],
          status: 'CANCELLING',
        },
        {
          short: 'Hop',
          title: 'CANCEL works hop by hop',
          body: [
            'The proxy answers the CANCEL itself with `200 OK`, then sends its own CANCEL to Bob’s phone, which answers it too. That 200 only means “your CANCEL arrived”. The call isn’t over until the INVITE gets its final answer.',
          ],
          reveal: ['canok', 'can2', 'can2ok'],
          focus: 'can2',
        },
        {
          short: '487',
          title: 'The INVITE ends with 487',
          body: [
            'Bob’s phone stops ringing and answers the original INVITE with `487 Request Terminated`. The proxy ACKs it, then passes a 487 back to Alice, who ACKs too. Every INVITE gets exactly one final response, and every final response to an INVITE gets an ACK.',
          ],
          reveal: ['t487', 'ack1', 'a487', 'ack2'],
          focus: 't487',
          lines: ['SIP/2.0 487', 'CSeq'],
          status: '487 CANCELLED',
        },
        {
          short: 'Race',
          title: 'The race you can’t prevent',
          body: [
            'If Bob answers at the same moment Alice cancels, the 200 OK can win. A CANCEL has no effect on a transaction that already got its final answer, so Alice’s phone has to ACK the 200 and immediately send a `BYE`.',
            'That is why trace readers look for a 200 OK arriving after a CANCEL: the call was briefly connected.',
          ],
          focus: 'a487',
          status: 'ENDED',
        },
      ],
      outcomes: [
        'When to use BYE and when to use CANCEL',
        'Why CANCEL is answered hop by hop',
        'Why a cancelled INVITE ends with 487',
        'What happens when CANCEL and 200 OK cross',
      ],
      refs: [RFC(3261, '9', 'RFC 3261 §9: Canceling a request'), RFC(3261, '15', 'RFC 3261 §15: Terminating a session')],
    },
  ],
}
