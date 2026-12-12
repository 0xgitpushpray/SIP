import type { Chapter } from '../types'
import { block, RFC, sip } from './sip'

const rtp = (seq: number, ts: number, marker = 0) =>
  block(`
    RTP  192.0.2.101:49170 -> 198.51.100.4:3456  (UDP)
    Version: 2   Padding: 0   Extension: 0   CSRC count: 0
    Marker: ${marker}    Payload type: 0 (PCMU, 8000 Hz)
    Sequence number: ${seq}
    Timestamp: ${ts}
    SSRC: 0x5ad3c2e1
    Payload: 160 bytes  (20 ms of G.711 audio)
  `)

const NAT_SDP = block(`
  v=0
  o=alice 1001 1001 IN IP4 192.168.1.20
  s=-
  c=IN IP4 192.168.1.20
  t=0 0
  m=audio 49170 RTP/AVP 0
  a=rtpmap:0 PCMU/8000
  a=sendrecv
`)

const ICE_SDP = block(`
  v=0
  o=alice 2002 2002 IN IP4 203.0.113.7
  s=-
  c=IN IP4 203.0.113.7
  t=0 0
  a=ice-ufrag:8hhY
  a=ice-pwd:asd88fgpdd777uzjYhagZg
  m=audio 41022 RTP/AVP 0
  a=rtpmap:0 PCMU/8000
  a=candidate:1 1 UDP 2130706431 192.168.1.20 49170 typ host
  a=candidate:2 1 UDP 1694498815 203.0.113.7 41022 typ srflx raddr 192.168.1.20 rport 49170
  a=candidate:3 1 UDP 16777215 198.51.100.200 50500 typ relay raddr 203.0.113.7 rport 41022
`)

export const chapter4: Chapter = {
  id: 'media-and-nat',
  number: 4,
  title: 'Media & NAT',
  blurb: 'The voice itself, and why home routers make it vanish in one direction.',
  line: 'c4',
  lessons: [
    {
      slug: 'rtp-the-voice-itself',
      title: 'RTP: The Voice Itself',
      summary: 'Fifty small packets a second, each with a number and a timestamp. How sound survives a network that drops and reorders.',
      minutes: 9,
      level: 'Intermediate',
      view: 'ladder',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101:49170', x: 12, y: 30 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4:3456', x: 88, y: 30 },
      ],
      messages: [
        { id: 'p1', from: 'alice', to: 'bob', label: 'RTP #4711', kind: 'media', raw: rtp(4711, 160320, 1), note: 'Marker bit set: the first packet after silence.' },
        { id: 'p2', from: 'alice', to: 'bob', label: 'RTP #4712', kind: 'media', raw: rtp(4712, 160480) },
        { id: 'p3', from: 'alice', to: 'bob', label: 'RTP #4713 (lost)', kind: 'lost', raw: rtp(4713, 160640), note: 'Never arrives. Bob’s phone notices the gap in sequence numbers.' },
        { id: 'p4', from: 'alice', to: 'bob', label: 'RTP #4714', kind: 'media', raw: rtp(4714, 160800) },
        {
          id: 'dtmf', from: 'alice', to: 'bob', label: 'DTMF “5”', kind: 'media',
          raw: block(`
            RTP  192.0.2.101:49170 -> 198.51.100.4:3456  (UDP)
            Payload type: 101 (telephone-event/8000)
            Sequence number: 4715   Timestamp: 160960
            Event: 5   End: 0   Volume: 10   Duration: 400
          `),
          note: 'RFC 4733: keypad presses sent as events, not as tones in the audio.',
        },
        {
          id: 'rr', from: 'bob', to: 'alice', label: 'RTCP report', kind: 'info',
          raw: block(`
            RTCP Receiver Report  198.51.100.4:3457 -> 192.0.2.101:49171
            Reporter SSRC: 0x1b2c3d4e
            Source SSRC: 0x5ad3c2e1
            Fraction lost: 1/256   Cumulative lost: 1
            Highest sequence received: 4715
            Interarrival jitter: 54 (timestamp units = 6.75 ms)
          `),
          note: 'Sent on the next port up, or on the same port with rtcp-mux.',
        },
      ],
      steps: [
        {
          short: 'Packets',
          title: 'Sound, chopped into packets',
          body: [
            'A phone samples the microphone, encodes the sound with a codec, and sends it in small slices, usually 20 ms each. That is 50 packets per second in each direction, all over UDP.',
            'UDP doesn’t retransmit. A late packet is useless for a live conversation, so RTP accepts some loss in exchange for low delay.',
          ],
          reveal: ['p1'],
          status: 'STREAMING',
        },
        {
          short: 'Header',
          title: 'Twelve bytes of header',
          body: [
            'Every RTP packet starts with a small header. `Payload type` says which codec this is, matching a number from the SDP. `SSRC` identifies the stream. The marker bit flags the start of a talk spurt after silence.',
          ],
          lines: ['Payload type', 'SSRC', 'Marker'],
        },
        {
          short: 'Numbers',
          title: 'Sequence numbers and timestamps',
          body: [
            'The sequence number goes up by one per packet, so the receiver can spot loss and put reordered packets back in order. The timestamp counts audio samples: at 8000 samples a second, each 20 ms packet moves it on by 160.',
          ],
          reveal: ['p2'],
          lines: ['Sequence number', 'Timestamp'],
        },
        {
          short: 'Loss',
          title: 'A packet goes missing',
          body: [
            'Packet 4713 is lost somewhere. Bob’s phone sees 4712 followed by 4714 and fills the 20 ms gap with packet loss concealment, a guess based on the audio around it. A few percent of loss is barely audible; bursts are not.',
          ],
          reveal: ['p3', 'p4'],
          focus: 'p4',
          lines: ['Sequence number'],
          status: 'LOSS 1/256',
        },
        {
          short: 'Jitter',
          title: 'The jitter buffer',
          body: [
            'Packets leave every 20 ms but arrive unevenly. A jitter buffer holds a few packets back and plays them out on schedule. A bigger buffer smooths more but adds delay; good phones resize it on the fly.',
            'Codecs trade bandwidth for quality: G.711 needs 64 kbit/s of payload, Opus sounds better at 24 kbit/s and copes with loss.',
          ],
          focus: 'p4',
        },
        {
          short: 'Keys',
          title: 'Keypad presses travel as events',
          body: [
            'When you press 5 for “billing” on a phone menu, the digit usually travels as an RTP event (RFC 4733), with its own payload type agreed in the SDP as `telephone-event`. Compressed audio would mangle the tone itself.',
          ],
          reveal: ['dtmf'],
          lines: ['Payload type', 'Event'],
        },
        {
          short: 'RTCP',
          title: 'RTCP: how is it going?',
          body: [
            'Alongside RTP runs RTCP, which carries quality reports. Every few seconds each side reports packets lost, the highest sequence number seen, and jitter. Monitoring tools build call-quality scores from these numbers.',
          ],
          reveal: ['rr'],
          lines: ['Fraction lost', 'Interarrival jitter'],
          status: 'IN CALL',
        },
      ],
      outcomes: [
        'How audio is packetised into RTP',
        'What sequence numbers, timestamps and SSRC are for',
        'How loss, jitter and concealment interact',
        'How DTMF and RTCP travel',
      ],
      refs: [RFC(3550, undefined, 'RFC 3550: RTP and RTCP'), RFC(4733, undefined, 'RFC 4733: DTMF events'), RFC(3551, undefined, 'RFC 3551: Audio/video profile')],
    },
    {
      slug: 'why-nat-breaks-calls',
      title: 'Why NAT Breaks Calls',
      summary: 'The phone writes its private address into the message. The router fixes the packet but not the text. One-way audio follows.',
      minutes: 10,
      level: 'Intermediate',
      view: 'scene',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.168.1.20', x: 6, y: 50 },
        { id: 'nat', label: 'Home router (NAT)', kind: 'router', sub: 'public 203.0.113.7', x: 28, y: 22 },
        { id: 'proxy', label: 'Provider proxy', kind: 'proxy', sub: 'sip.provider.example', x: 66, y: 4 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 94, y: 50 },
      ],
      messages: [
        {
          id: 'inv', from: 'alice', to: 'nat', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/UDP 192.168.1.20:5060;branch=z9hG4bKnat1;rport
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@provider.example>;tag=n4t
            Call-ID: nat-3f1c@192.168.1.20
            CSeq: 1 INVITE
            Contact: <sip:alice@192.168.1.20:5060>
            Content-Type: application/sdp`, NAT_SDP),
          note: 'Every address in this text is private. ;rport asks the server to note the real source port.',
        },
        {
          id: 'inv2', from: 'nat', to: 'proxy', label: 'INVITE', kind: 'request',
          raw: block(`
            IP   src 203.0.113.7:61001  ->  dst sip.provider.example:5060
            ----------------------------------------------------------
            The router rewrote the IP and UDP headers only.
            The SIP text inside is unchanged:
              Via: SIP/2.0/UDP 192.168.1.20:5060;branch=z9hG4bKnat1;rport
              Contact: <sip:alice@192.168.1.20:5060>
              c=IN IP4 192.168.1.20
          `),
          note: 'Packet as the provider receives it.',
        },
        {
          id: 'ok', from: 'proxy', to: 'nat', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP 192.168.1.20:5060;branch=z9hG4bKnat1;received=203.0.113.7;rport=61001
            To: Bob <sip:bob@biloxi.example.com>;tag=b9
            From: Alice <sip:alice@provider.example>;tag=n4t
            Call-ID: nat-3f1c@192.168.1.20
            CSeq: 1 INVITE
            Contact: <sip:bob@198.51.100.4:5060>
            Content-Type: application/sdp`, `v=0
            o=bob 1 1 IN IP4 198.51.100.4
            s=-
            c=IN IP4 198.51.100.4
            t=0 0
            m=audio 3456 RTP/AVP 0
            a=sendrecv`),
          note: 'received and rport let the response reach 203.0.113.7:61001, the hole the router opened.',
        },
        { id: 'up', from: 'alice', to: 'bob', label: 'RTP → Bob (works)', kind: 'media', note: 'Bob’s address is public, so Alice’s audio arrives.' },
        {
          id: 'down', from: 'bob', to: 'alice', label: 'RTP → 192.168.1.20 (lost)', kind: 'lost',
          raw: block(`
            RTP  198.51.100.4:3456 -> 192.168.1.20:49170
            Destination is a private address.
            No router on the internet can deliver it.
          `),
          note: 'Bob follows the SDP, and the SDP was wrong.',
        },
        { id: 'fix', from: 'bob', to: 'nat', label: 'RTP → 203.0.113.7 (latched)', kind: 'media', note: 'Symmetric RTP: send back to where packets actually come from.' },
      ],
      steps: [
        {
          short: 'Private',
          title: 'Most phones live behind a router',
          body: [
            'At home or in an office, Alice’s phone has a private address such as `192.168.1.20`. The router shares one public address, `203.0.113.7`, among all the devices behind it. This is NAT, Network Address Translation.',
            'Private addresses only mean something inside the house. The internet can’t route to them.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Writes',
          title: 'The phone writes what it knows',
          body: [
            'Alice’s phone builds an INVITE. Her phone only knows its private address, so that is what goes into the Via, the Contact and, crucially, the SDP `c=` line that tells Bob where to send audio.',
          ],
          reveal: ['inv'],
          lines: ['Via', 'Contact', 'c='],
          status: 'DIALLING',
        },
        {
          short: 'Rewrites',
          title: 'The router fixes the envelope, not the letter',
          body: [
            'On the way out, the router swaps the packet’s source to `203.0.113.7:61001` and remembers the mapping. It doesn’t read or change the SIP text inside. The provider receives a packet from one address that claims to be from another.',
          ],
          reveal: ['inv2'],
          highlight: ['nat'],
          status: 'ROUTING',
        },
        {
          short: 'Signalling',
          title: 'Signalling can be rescued',
          body: [
            'Because the Via had `;rport`, the proxy records the real source in `received=` and `rport=`, and sends responses there: back through the hole the router opened. SIP signalling now works.',
            'Phones also send small keep-alive packets so the router doesn’t forget the mapping between calls.',
          ],
          reveal: ['ok'],
          lines: ['Via'],
          status: '200 OK',
        },
        {
          short: 'One way',
          title: 'Audio flows one way only',
          body: [
            'Alice sends RTP to Bob’s public address: it arrives. Bob sends RTP to `192.168.1.20`, as the SDP told him to: it vanishes. Alice hears nothing; Bob hears Alice fine.',
            'This is one-way audio, the most common VoIP complaint. When you see it, check the SDP `c=` line for a private address first.',
          ],
          reveal: ['up', 'down'],
          focus: 'down',
          status: 'ONE-WAY',
        },
        {
          short: 'Latching',
          title: 'Fix 1: send back where it came from',
          body: [
            'An SBC or a smart endpoint can ignore the SDP address and send audio back to the address and port Alice’s packets actually come from. This is symmetric RTP, or latching. Alice’s phone must send and receive on the same port for it to work.',
          ],
          reveal: ['fix'],
          status: 'IN CALL',
        },
        {
          short: 'Better',
          title: 'Fix 2: learn your public address',
          body: [
            'Latching depends on a helpful box in the middle. The cleaner fix is for Alice’s phone to discover its public address itself and offer every address that might work. That is STUN, TURN and ICE, the next lesson.',
          ],
          focus: 'inv',
          lines: ['c='],
        },
      ],
      outcomes: [
        'What NAT does to packets and what it doesn’t touch',
        'Why the SDP address causes one-way audio',
        'How rport and keep-alives rescue signalling',
        'What symmetric RTP (latching) is',
      ],
      refs: [RFC(3581, undefined, 'RFC 3581: rport'), RFC(4961, undefined, 'RFC 4961: Symmetric RTP'), RFC(6314, undefined, 'RFC 6314: NAT traversal practices')],
    },
    {
      slug: 'stun-turn-ice',
      title: 'STUN, TURN and ICE',
      summary: 'Ask a server what your public address is, keep a relay in reserve, then test every path and keep the best one.',
      minutes: 10,
      level: 'Advanced',
      view: 'scene',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.168.1.20', x: 6, y: 52 },
        { id: 'nat', label: 'Home router', kind: 'router', sub: '203.0.113.7', x: 30, y: 30 },
        { id: 'stun', label: 'STUN server', kind: 'stun', sub: 'stun.provider.example', x: 12, y: 4 },
        { id: 'turn', label: 'TURN relay', kind: 'stun', sub: '198.51.100.200', x: 56, y: 4 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 94, y: 44 },
      ],
      messages: [
        {
          id: 'bind', from: 'alice', to: 'stun', label: 'Binding request', kind: 'info',
          raw: block(`
            STUN Binding Request   192.168.1.20:49170 -> stun.provider.example:3478
            Transaction ID: 0x8a2d5f0c41e7b29d3a6f1c55
          `),
        },
        {
          id: 'bindok', from: 'stun', to: 'alice', label: 'You are 203.0.113.7:41022', kind: 'info',
          raw: block(`
            STUN Binding Success Response
            Transaction ID: 0x8a2d5f0c41e7b29d3a6f1c55
            XOR-MAPPED-ADDRESS: 203.0.113.7:41022
          `),
          note: 'The server reports the source address it saw: Alice’s public mapping.',
        },
        {
          id: 'alloc', from: 'alice', to: 'turn', label: 'Allocate', kind: 'info',
          raw: block(`
            TURN Allocate Request  -> 198.51.100.200:3478
            REQUESTED-TRANSPORT: UDP
            (after a 401 challenge, with USERNAME, REALM, NONCE, MESSAGE-INTEGRITY)
            Success: XOR-RELAYED-ADDRESS 198.51.100.200:50500
          `),
          note: 'A relay address on the public internet, reserved for Alice.',
        },
        {
          id: 'offer', from: 'alice', to: 'bob', label: 'INVITE + candidates', kind: 'request',
          raw: sip(`INVITE sip:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/UDP 192.168.1.20:5060;branch=z9hG4bKice1;rport
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@provider.example>;tag=ic3
            Call-ID: ice-7781@192.168.1.20
            CSeq: 1 INVITE
            Contact: <sip:alice@192.168.1.20:5060>
            Content-Type: application/sdp`, ICE_SDP),
          note: 'Drawn direct for clarity; it travels through the proxies as usual.',
        },
        {
          id: 'check', from: 'bob', to: 'nat', label: 'connectivity checks', kind: 'info',
          raw: block(`
            STUN Binding Request (ICE check)  198.51.100.4:3456 -> 203.0.113.7:41022
            USERNAME: 8hhY:bob1
            PRIORITY: 1853824767
            MESSAGE-INTEGRITY: (HMAC using Alice's ice-pwd)
            -> Success response: this pair works
          `),
          note: 'Both sides test candidate pairs; the host pair fails, the srflx pair succeeds.',
        },
        { id: 'media', from: 'bob', to: 'nat', label: 'RTP on chosen pair', kind: 'media', note: 'srflx 203.0.113.7:41022 ⇄ host 198.51.100.4:3456.' },
      ],
      steps: [
        {
          short: 'Goal',
          title: 'Find a path that actually works',
          body: [
            'The NAT lesson ended with a phone that doesn’t know its own public address. ICE (Interactive Connectivity Establishment) fixes that with two helpers: STUN to learn addresses and TURN to relay when nothing else works.',
          ],
          status: 'IDLE',
        },
        {
          short: 'STUN',
          title: 'STUN: “what address do you see?”',
          body: [
            'Alice’s phone sends a STUN Binding request to a public server. The server replies with the source address it saw, `203.0.113.7:41022`. That is Alice’s server-reflexive address: her public face, as seen from outside.',
          ],
          reveal: ['bind', 'bindok'],
          focus: 'bindok',
          lines: ['XOR-MAPPED-ADDRESS'],
          status: 'GATHERING',
        },
        {
          short: 'TURN',
          title: 'TURN: a relay in reserve',
          body: [
            'Some NATs and firewalls block every direct path. For those, Alice reserves a relay address on a TURN server. Anything sent to `198.51.100.200:50500` is forwarded to her. Relays always work, but they cost bandwidth and add delay, so they are the last resort.',
          ],
          reveal: ['alloc'],
          lines: ['XOR-RELAYED-ADDRESS'],
        },
        {
          short: 'Offer',
          title: 'Offer every candidate',
          body: [
            'The SDP now lists three candidates: `host` (the private address), `srflx` (from STUN) and `relay` (from TURN), each with a priority. `ice-ufrag` and `ice-pwd` are credentials for the checks that follow.',
          ],
          reveal: ['offer'],
          lines: ['a=candidate', 'a=ice-ufrag', 'a=ice-pwd'],
          status: 'OFFERED',
        },
        {
          short: 'Check',
          title: 'Connectivity checks',
          body: [
            'Bob answers with his own candidates. Both sides pair them up and send STUN checks down every pair, highest priority first. The private host address fails from outside; the server-reflexive one succeeds.',
            'The checks also open the NAT mapping in both directions, which is why they work where guessing does not.',
          ],
          reveal: ['check'],
          lines: ['USERNAME', 'MESSAGE-INTEGRITY'],
          status: 'CHECKING',
        },
        {
          short: 'Nominate',
          title: 'Pick the best pair, start talking',
          body: [
            'The controlling side nominates the best working pair and media flows on it. Here that is a direct path through Alice’s router, so the relay is never used.',
            'ICE is mandatory in WebRTC, and in SIP it is optional but increasingly common. RFC 8445 is the current spec.',
          ],
          reveal: ['media'],
          status: 'IN CALL',
        },
      ],
      outcomes: [
        'What STUN tells a phone',
        'When TURN relays are needed',
        'What ICE candidates are and how they are tested',
      ],
      refs: [RFC(8489, undefined, 'RFC 8489: STUN'), RFC(8656, undefined, 'RFC 8656: TURN'), RFC(8445, undefined, 'RFC 8445: ICE'), RFC(8839, undefined, 'RFC 8839: ICE in SDP')],
    },
  ],
}
