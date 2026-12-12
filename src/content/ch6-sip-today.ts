import type { Chapter } from '../types'
import { block, RFC, sip } from './sip'

const WEBRTC_SDP = block(`
  v=0
  o=- 4611731400430051336 2 IN IP4 127.0.0.1
  s=-
  t=0 0
  a=group:BUNDLE 0
  a=fingerprint:sha-256 19:E2:1C:3B:4B:9F:81:E6:B8:5C:F4:A5:A8:D8:73:04:BB:05:2F:70:9F:04:A9:0E:05:E9:26:33:E8:70:88:A2
  m=audio 9 UDP/TLS/RTP/SAVPF 111 0
  c=IN IP4 0.0.0.0
  a=mid:0
  a=ice-ufrag:EsAw
  a=ice-pwd:P2uYro0UCOQ4zxjKXaWCBui1
  a=candidate:1 1 udp 2122260223 192.168.1.20 54400 typ host
  a=candidate:2 1 udp 1686052607 203.0.113.7 54400 typ srflx raddr 192.168.1.20 rport 54400
  a=setup:actpass
  a=rtcp-mux
  a=rtpmap:111 opus/48000/2
  a=rtpmap:0 PCMU/8000
  a=sendrecv
`)

const GW_SDP = block(`
  v=0
  o=gw 7731 7731 IN IP4 203.0.113.50
  s=-
  c=IN IP4 203.0.113.50
  t=0 0
  m=audio 30000 RTP/AVP 0
  a=rtpmap:0 PCMU/8000
  a=sendrecv
`)

export const chapter6: Chapter = {
  id: 'sip-today',
  number: 6,
  title: 'SIP Today',
  blurb: 'SIP in the browser, on business trunks, and inside every mobile network.',
  line: 'c6',
  lessons: [
    {
      slug: 'webrtc-and-sip-over-websocket',
      title: 'SIP in the Browser: WebRTC',
      summary: 'Browsers can’t open UDP sockets, so SIP rides a WebSocket, and the audio arrives encrypted by default.',
      minutes: 10,
      level: 'Advanced',
      view: 'ladder',
      actors: [
        { id: 'browser', label: 'Alice’s browser', kind: 'browser', sub: 'JavaScript SIP stack', x: 8, y: 40 },
        { id: 'gw', label: 'WebRTC gateway', kind: 'sbc', sub: 'wss://sip.provider.example', x: 48, y: 14 },
        { id: 'bob', label: 'Bob’s desk phone', kind: 'phone', sub: '198.51.100.4', x: 90, y: 40 },
      ],
      messages: [
        {
          id: 'ws', from: 'browser', to: 'gw', label: 'WebSocket upgrade', kind: 'info',
          raw: block(`
            GET / HTTP/1.1
            Host: sip.provider.example
            Upgrade: websocket
            Connection: Upgrade
            Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
            Sec-WebSocket-Protocol: sip
            Sec-WebSocket-Version: 13

            HTTP/1.1 101 Switching Protocols
            Upgrade: websocket
            Connection: Upgrade
            Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
            Sec-WebSocket-Protocol: sip
          `),
          note: 'Over TLS (wss://). Each SIP message then travels as one WebSocket message.',
        },
        {
          id: 'reg', from: 'browser', to: 'gw', label: 'REGISTER', kind: 'request',
          raw: sip(`REGISTER sip:provider.example SIP/2.0
            Via: SIP/2.0/WSS df7jal23ls0d.invalid;branch=z9hG4bKasudf
            Max-Forwards: 70
            To: <sip:alice@provider.example>
            From: <sip:alice@provider.example>;tag=65bnmj.34asd
            Call-ID: aiuy7k9njasd
            CSeq: 1 REGISTER
            Contact: <sip:a84b4c76@df7jal23ls0d.invalid;transport=ws>;expires=600`),
          note: 'The browser has no reachable address, so it uses a made-up .invalid host. The gateway routes back over the open socket.',
        },
        {
          id: 'inv', from: 'browser', to: 'gw', label: 'INVITE (WebRTC SDP)', kind: 'request',
          raw: sip(`INVITE sip:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/WSS df7jal23ls0d.invalid;branch=z9hG4bK56sdasks
            Max-Forwards: 70
            To: <sip:bob@biloxi.example.com>
            From: <sip:alice@provider.example>;tag=asdyka899
            Call-ID: asidkj3ss
            CSeq: 1 INVITE
            Contact: <sip:a84b4c76@df7jal23ls0d.invalid;transport=ws;ob>
            Content-Type: application/sdp`, WEBRTC_SDP),
        },
        {
          id: 'inv2', from: 'gw', to: 'bob', label: 'INVITE (plain SDP)', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP 203.0.113.50:5060;branch=z9hG4bKgw71
            Max-Forwards: 70
            To: <sip:bob@biloxi.example.com>
            From: <sip:alice@provider.example>;tag=gw-b1
            Call-ID: gw-1c9e@203.0.113.50
            CSeq: 1 INVITE
            Contact: <sip:gw@203.0.113.50:5060>
            Content-Type: application/sdp`, GW_SDP),
          note: 'A B2BUA: new Call-ID, and SDP a 2010s desk phone understands.',
        },
        { id: 'ok', from: 'bob', to: 'browser', label: '200 OK', kind: 'response', note: 'Answered on leg B, then relayed as a new 200 OK on leg A with WebRTC-style SDP.' },
        { id: 'dtls', from: 'browser', to: 'gw', label: 'ICE + DTLS-SRTP', kind: 'media', note: 'Opus, encrypted, multiplexed on one port.' },
        { id: 'rtp', from: 'gw', to: 'bob', label: 'RTP PCMU', kind: 'media', note: 'The gateway decrypts and transcodes Opus to G.711.' },
      ],
      steps: [
        {
          short: 'Browser',
          title: 'A phone that is a web page',
          body: [
            'WebRTC lets a web page capture a microphone and stream audio peer to peer. It deliberately doesn’t define signalling, so many contact-centre and softphone apps use SIP for it, written in JavaScript.',
            'There is a catch: web pages can’t open raw UDP or TCP sockets.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Socket',
          title: 'SIP over WebSocket',
          body: [
            'So the page opens a secure WebSocket to a gateway, asking for the `sip` subprotocol. From then on each SIP message travels as one WebSocket message. RFC 7118 defines this transport.',
          ],
          reveal: ['ws'],
          lines: ['Upgrade', 'Sec-WebSocket-Protocol'],
          status: 'CONNECTED',
        },
        {
          short: 'Register',
          title: 'Registering without an address',
          body: [
            'The browser registers like any phone, but with transport `WSS` in Via and a placeholder host ending in `.invalid` in Contact. Nobody can reach the browser directly; calls for Alice come back down the WebSocket she opened.',
          ],
          reveal: ['reg'],
          lines: ['Via', 'Contact'],
          status: 'REGISTERED',
        },
        {
          short: 'SDP',
          title: 'WebRTC SDP looks different',
          body: [
            'The offer is unusual. `UDP/TLS/RTP/SAVPF` means encrypted RTP with feedback. ICE candidates are mandatory, `a=fingerprint` sets up DTLS-SRTP, `a=rtcp-mux` and `BUNDLE` squeeze everything onto one port, and Opus comes first.',
            'Port `9` with `0.0.0.0` is a placeholder; the real addresses are in the candidates.',
          ],
          reveal: ['inv'],
          lines: ['m=', 'a=fingerprint', 'a=candidate', 'a=rtcp-mux'],
          status: 'OFFER',
        },
        {
          short: 'Gateway',
          title: 'The gateway translates',
          body: [
            'Bob’s desk phone doesn’t speak WebSocket, ICE or DTLS. The gateway, usually an SBC, acts as a B2BUA: it ends the WebRTC leg and places a classic SIP call over UDP, with plain RTP/AVP and G.711.',
          ],
          reveal: ['inv2'],
          lines: ['Via', 'm=', 'Call-ID'],
          status: 'BRIDGING',
        },
        {
          short: 'Media',
          title: 'Two kinds of media, bridged',
          body: [
            'Between the browser and the gateway, audio is Opus inside DTLS-SRTP over the ICE-selected path. Between the gateway and Bob, it is G.711 RTP. The gateway decrypts, transcodes and re-packetises in real time.',
          ],
          reveal: ['ok', 'dtls', 'rtp'],
          focus: 'inv2',
          status: 'IN CALL',
        },
      ],
      outcomes: [
        'Why browsers carry SIP over WebSocket',
        'What makes WebRTC SDP different',
        'What a WebRTC gateway does to bridge the two worlds',
      ],
      refs: [RFC(7118, undefined, 'RFC 7118: SIP over WebSocket'), RFC(8829, undefined, 'RFC 8829: JSEP'), RFC(8827, undefined, 'RFC 8827: WebRTC security')],
    },
    {
      slug: 'trunks-carriers-and-volte',
      title: 'Trunks, Carriers and VoLTE',
      summary: 'How a SIP call reaches an ordinary phone number, and why your mobile phone is a SIP phone too.',
      minutes: 10,
      level: 'Advanced',
      view: 'ladder',
      actors: [
        { id: 'pbx', label: 'Office PBX', kind: 'sbc', sub: 'pbx.office.example', x: 8, y: 40 },
        { id: 'itsp', label: 'Trunk provider', kind: 'carrier', sub: 'trunk.itsp.example', x: 36, y: 12 },
        { id: 'gw', label: 'PSTN gateway', kind: 'gateway', sub: 'SIP ⇄ SS7', x: 66, y: 12 },
        { id: 'phone', label: 'Landline', kind: 'pstn', sub: '+44 20 7946 0018', x: 92, y: 40 },
      ],
      messages: [
        {
          id: 'inv', from: 'pbx', to: 'itsp', label: 'INVITE +44…', kind: 'request',
          raw: sip(`INVITE sip:+442079460018@trunk.itsp.example;user=phone SIP/2.0
            Via: SIP/2.0/TLS pbx.office.example:5061;branch=z9hG4bKtr1
            Max-Forwards: 70
            To: <sip:+442079460018@trunk.itsp.example;user=phone>
            From: "Office Reception" <sip:+12025550142@office.example;user=phone>;tag=tr7
            P-Asserted-Identity: <sip:+12025550142@office.example;user=phone>
            Call-ID: trunk-77b2@pbx.office.example
            CSeq: 1 INVITE
            Contact: <sip:pbx@pbx.office.example:5061;transport=tls>
            Content-Type: application/sdp`, block(`
            v=0
            o=pbx 1 1 IN IP4 198.51.100.30
            s=-
            c=IN IP4 198.51.100.30
            t=0 0
            m=audio 18000 RTP/SAVP 8 0 101
            a=rtpmap:8 PCMA/8000
            a=rtpmap:0 PCMU/8000
            a=rtpmap:101 telephone-event/8000
            a=crypto:1 AES_CM_128_HMAC_SHA1_80 inline:WVNfX19zZW1jdGwgKCkgewkyMjA7fQp9CnVubGVz|2^20|1:32
          `)),
          note: 'E.164 number in the Request-URI, user=phone, and the company’s number asserted.',
        },
        {
          id: 'auth', from: 'itsp', to: 'pbx', label: '407 Proxy Auth', kind: 'response',
          raw: sip(`SIP/2.0 407 Proxy Authentication Required
            Via: SIP/2.0/TLS pbx.office.example:5061;branch=z9hG4bKtr1
            To: <sip:+442079460018@trunk.itsp.example;user=phone>;tag=it1
            From: "Office Reception" <sip:+12025550142@office.example;user=phone>;tag=tr7
            Call-ID: trunk-77b2@pbx.office.example
            CSeq: 1 INVITE
            Proxy-Authenticate: Digest realm="trunk.itsp.example", nonce="b7c9036dbf357f7683f054aea940e5fd", qop="auth", algorithm=SHA-256`),
          note: 'Some trunks authenticate every call; others trust the PBX’s IP address instead.',
        },
        { id: 'inv2', from: 'pbx', to: 'itsp', label: 'INVITE + credentials', kind: 'request', note: 'The PBX ACKs the 407, then resends the INVITE with Proxy-Authorization and CSeq 2.' },
        { id: 'fwd', from: 'itsp', to: 'gw', label: 'INVITE', kind: 'request', note: 'Routed by number prefix, often via other carriers.' },
        {
          id: 'iam', from: 'gw', to: 'phone', label: 'ISUP IAM', kind: 'info',
          raw: block(`
            SS7 ISUP Initial Address Message
            Called party number:  +44 20 7946 0018
            Calling party number: +1 202 555 0142  (presentation allowed)
            Media: TDM timeslot, G.711 A-law
          `),
          note: 'The gateway turns SIP into the old network’s signalling, and RTP into circuit audio.',
        },
        {
          id: 'prog', from: 'gw', to: 'pbx', label: '183 Session Progress', kind: 'response',
          raw: sip(`SIP/2.0 183 Session Progress
            Via: SIP/2.0/TLS pbx.office.example:5061;branch=z9hG4bKtr2
            To: <sip:+442079460018@trunk.itsp.example;user=phone>;tag=gw55
            From: "Office Reception" <sip:+12025550142@office.example;user=phone>;tag=tr7
            Call-ID: trunk-77b2@pbx.office.example
            CSeq: 2 INVITE
            Contact: <sip:gw@gw.carrier.example>
            Content-Type: application/sdp`, block(`
            v=0
            o=gw 9 9 IN IP4 203.0.113.80
            s=-
            c=IN IP4 203.0.113.80
            t=0 0
            m=audio 40100 RTP/SAVP 8 101
            a=rtpmap:8 PCMA/8000
            a=rtpmap:101 telephone-event/8000
            a=crypto:1 AES_CM_128_HMAC_SHA1_80 inline:d2VsbC1rZXB0LWJ1dC1ub3Qtc2VjcmV0LWtleQ==|2^20|1:32
          `)),
          note: 'Drawn as one arrow; it passes back through the trunk provider. SDP before the answer means early media.',
        },
        { id: 'early', from: 'gw', to: 'pbx', label: 'early media (ringback)', kind: 'media', note: 'The ringing tone you hear comes from the far network as audio.' },
        { id: 'ok', from: 'gw', to: 'pbx', label: '200 OK', kind: 'response', note: 'The landline answered: ISUP ANM becomes SIP 200 OK.' },
      ],
      steps: [
        {
          short: 'Trunk',
          title: 'A SIP trunk: the office’s line to the world',
          body: [
            'A business PBX handles calls between desks itself. To reach ordinary phone numbers, it connects to a trunk provider (an ITSP) over a SIP trunk: a configured connection that carries many simultaneous calls.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Numbers',
          title: 'Phone numbers in SIP',
          body: [
            'Phone numbers travel in E.164 format: `+`, country code, number. In a SIP URI, `;user=phone` marks the user part as a phone number. `P-Asserted-Identity` carries the caller’s number the provider is meant to trust and present.',
          ],
          reveal: ['inv'],
          lines: ['INVITE ', 'From:', 'P-Asserted-Identity'],
          status: 'DIALLING',
        },
        {
          short: 'Auth',
          title: 'The trunk asks who is paying',
          body: [
            'Every call costs money, so the trunk checks it. It may challenge each INVITE with `407 Proxy Authentication Required`, the proxy version of 401. Other providers only accept calls from the customer’s fixed IP addresses.',
          ],
          reveal: ['auth', 'inv2'],
          focus: 'auth',
          lines: ['SIP/2.0 407', 'Proxy-Authenticate'],
          status: '407 CHALLENGE',
        },
        {
          short: 'Gateway',
          title: 'Crossing into the old network',
          body: [
            'The provider routes the call by number, often handing it to other carriers. Where the destination is still on the traditional network, a PSTN gateway converts SIP into SS7 ISUP signalling and RTP into circuit audio.',
          ],
          reveal: ['fwd', 'iam'],
          focus: 'iam',
          status: 'ROUTING',
        },
        {
          short: 'Early',
          title: '183 and early media',
          body: [
            'Instead of 180 Ringing, the gateway sends `183 Session Progress` with SDP, and the ringing tone flows as real audio from the far network. That is early media: audio before the call is answered. It also carries announcements like “the number you have dialled is not in service”.',
          ],
          reveal: ['prog', 'early'],
          focus: 'prog',
          lines: ['SIP/2.0 183', 'c=', 'm='],
          status: '183 PROGRESS',
        },
        {
          short: 'Answer',
          title: 'Answered on a landline',
          body: [
            'When the landline is picked up, the old network signals “answered” and the gateway turns that into `200 OK`. Billing starts here.',
          ],
          reveal: ['ok'],
          status: 'IN CALL',
        },
        {
          short: 'VoLTE',
          title: 'Your mobile is a SIP phone',
          body: [
            'Mobile networks moved voice onto IP too. With VoLTE and VoNR, your phone registers to the operator’s IMS core and places every call with SIP INVITEs, through servers called P-CSCF and S-CSCF, with extra headers for billing, emergency calls and quality guarantees.',
            'So the messages in this course aren’t only for desk phones and softphones. They carry a large share of the world’s phone calls.',
          ],
          focus: 'inv',
          status: 'END OF LINE',
        },
      ],
      outcomes: [
        'What a SIP trunk is and how calls are authorised',
        'How phone numbers are written in SIP',
        'What a PSTN gateway does',
        'What early media and 183 mean',
        'Where SIP lives inside mobile networks',
      ],
      refs: [RFC(3966, undefined, 'RFC 3966: tel URI'), RFC(3325, undefined, 'RFC 3325: P-Asserted-Identity'), RFC(3960, undefined, 'RFC 3960: Early media'), { label: '3GPP TS 24.229: IMS SIP profile', href: 'https://www.3gpp.org/dynareport/24229.htm' }],
    },
  ],
}
