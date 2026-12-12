import type { Chapter } from '../types'
import { block, RFC, sip } from './sip'
import { D_ACK, D_INVITE, D_OK, D_RINGING, RTP_PACKET } from './common'

const alice = { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 12, y: 30 } as const
const bob = { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 88, y: 30 } as const

export const chapter1: Chapter = {
  id: 'first-call',
  number: 1,
  title: 'First Call',
  blurb: 'What happens between pressing dial and hearing a voice.',
  line: 'c1',
  lessons: [
    {
      slug: 'what-happens-when-you-dial',
      title: 'What Happens When You Dial',
      summary: 'Two phones, no copper wire between them. One protocol sets the call up, another carries the voice.',
      minutes: 8,
      level: 'Beginner',
      view: 'scene',
      actors: [
        alice,
        { id: 'net', label: 'The internet', kind: 'cloud', x: 50, y: 14 },
        bob,
      ],
      messages: [
        { id: 'invite', from: 'alice', to: 'bob', label: 'INVITE', kind: 'request', raw: D_INVITE, note: 'Simplified: no proxies yet. Real calls usually pass through servers.' },
        { id: 'ringing', from: 'bob', to: 'alice', label: '180 Ringing', kind: 'response', raw: D_RINGING },
        { id: 'ok', from: 'bob', to: 'alice', label: '200 OK', kind: 'response', raw: D_OK },
        { id: 'ack', from: 'alice', to: 'bob', label: 'ACK', kind: 'request', raw: D_ACK },
        { id: 'rtp', from: 'alice', to: 'bob', label: 'RTP audio', kind: 'media', raw: RTP_PACKET, note: 'One of about fifty packets per second, in each direction.' },
      ],
      steps: [
        {
          short: 'Two phones',
          title: 'Two phones, no wire',
          body: [
            'Alice wants to call Bob. Both have phones that speak to the internet: a desk phone, an app, a laptop. There is no dedicated line between them, only packets that can take any route.',
            'Before anyone hears a voice, the two phones have to agree on something: that a call is happening, where to send audio, and in what format.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Invite',
          title: 'Alice sends an invitation',
          body: [
            'When Alice dials, her phone sends a text message called an `INVITE`. It says who is calling, who is being called, and what kind of audio Alice can handle.',
            'The language for these messages is SIP, the Session Initiation Protocol. It looks a lot like HTTP, the protocol behind web pages: plain lines of text, a request going one way and responses coming back.',
          ],
          reveal: ['invite'],
          status: 'DIALLING',
          lines: ['INVITE '],
        },
        {
          short: 'Ringing',
          title: 'Bob’s phone rings',
          body: [
            'Bob’s phone accepts the invitation and starts ringing. It tells Alice so with a short reply: `180 Ringing`.',
            'Every SIP reply starts with a three-digit number. Anything in the 100s means “still working on it”. That is where this site gets its name.',
          ],
          reveal: ['ringing'],
          status: '180 RINGING',
          lines: ['SIP/2.0 180'],
        },
        {
          short: 'Answer',
          title: 'Bob picks up',
          body: [
            'When Bob answers, his phone sends `200 OK`. The 200s mean success, the same code a web server sends when a page loads.',
            'The 200 OK also carries Bob’s half of the audio deal: the address and port where he wants to receive sound, and the codec he picked from Alice’s list.',
          ],
          reveal: ['ok'],
          status: '200 OK',
          lines: ['SIP/2.0 200', 'c=', 'm='],
        },
        {
          short: 'Confirm',
          title: 'Alice confirms',
          body: [
            'Alice’s phone replies with `ACK`, short for acknowledge. That completes a three-way handshake: INVITE, 200 OK, ACK.',
            'The ACK matters because the internet can lose packets. Without it, Bob’s phone would keep resending the 200 OK, unsure whether Alice ever heard it.',
          ],
          reveal: ['ack'],
          status: 'CONNECTED',
          lines: ['ACK '],
        },
        {
          short: 'Voice',
          title: 'The voice takes a different road',
          body: [
            'Now the actual sound starts flowing, and it is not SIP. Voice travels as RTP (Real-time Transport Protocol) packets, each holding about 20 milliseconds of audio, sent straight to the address each side gave in the handshake.',
            'This split is the most important idea in the course: SIP is the signalling that sets up, changes and ends a call. RTP is the media that carries the voice.',
          ],
          reveal: ['rtp'],
          status: 'IN CALL',
        },
        {
          short: 'Recap',
          title: 'What just happened',
          body: [
            'Four SIP messages set up the call: `INVITE`, `180 Ringing`, `200 OK`, `ACK`. Then RTP carried the voice on its own path.',
            'Real calls almost never go phone-to-phone like this. They pass through servers that find people, check passwords and keep records. The next lessons bring those servers in, one at a time.',
          ],
          focus: 'invite',
          status: 'IN CALL',
        },
      ],
      outcomes: [
        'What SIP is, and what it is not',
        'The four messages that set up a basic call',
        'Why voice travels separately as RTP',
      ],
      refs: [RFC(3261, '4', 'RFC 3261 §4: Overview of operation'), RFC(3550, undefined, 'RFC 3550: RTP')],
    },
    {
      slug: 'sip-addresses',
      title: 'Addresses: SIP URIs',
      summary: 'Every person and phone gets an address that looks like an email. Here is how one turns into a real server.',
      minutes: 7,
      level: 'Beginner',
      view: 'scene',
      actors: [
        { ...alice, y: 40 },
        { id: 'dns', label: 'DNS', kind: 'dns', sub: 'resolver', x: 30, y: 10 },
        { id: 'proxy', label: 'biloxi proxy', kind: 'proxy', sub: 'ss2.biloxi.example.com', x: 64, y: 40 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 90, y: 22 },
      ],
      messages: [
        {
          id: 'srvq', from: 'alice', to: 'dns', label: 'SRV?', kind: 'info',
          raw: block(`
            DNS query (RFC 3263 lookup)
            NAPTR  biloxi.example.com
            SRV    _sip._udp.biloxi.example.com
          `),
          note: 'Which server handles SIP for biloxi.example.com?',
        },
        {
          id: 'srva', from: 'dns', to: 'alice', label: 'SRV answer', kind: 'info',
          raw: block(`
            _sip._udp.biloxi.example.com. 3600 IN SRV 10 60 5060 ss2.biloxi.example.com.
            ss2.biloxi.example.com.       3600 IN A   198.51.100.10
          `),
          note: 'Priority 10, weight 60, port 5060, host ss2.',
        },
        {
          id: 'invite', from: 'alice', to: 'proxy', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK74bf9
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@atlanta.example.com>;tag=9fxced76sl
            Call-ID: 3848276298220188511@192.0.2.101
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
          note: 'Sent to 198.51.100.10:5060, but still addressed to Bob.',
        },
        {
          id: 'fwd', from: 'proxy', to: 'bob', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bK4b43c2ff8.1
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK74bf9
            Max-Forwards: 69
            To: Bob <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@atlanta.example.com>;tag=9fxced76sl
            Call-ID: 3848276298220188511@192.0.2.101
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
          note: 'The proxy swapped the request line for Bob’s current device.',
        },
      ],
      steps: [
        {
          short: 'Shape',
          title: 'An address you already know the shape of',
          body: [
            'Bob’s SIP address is `sip:bob@biloxi.example.com`. It reads like an email address with a scheme in front: a user part (`bob`), an `@`, and a host part (`biloxi.example.com`).',
            'This address is called a URI. It names a person, not a device. Bob keeps the same URI whether he answers on his desk phone, his laptop or his mobile.',
          ],
          enter: ['alice'],
          status: 'IDLE',
        },
        {
          short: 'Variants',
          title: 'sip:, sips: and tel:',
          body: [
            '`sips:` means “reach me only over encrypted links”: every hop must use TLS. `tel:+15555550123` names a phone number rather than a SIP user, for calls that end on the old phone network.',
            'URIs can carry parameters too. `sip:bob@biloxi.example.com;transport=tcp` asks for TCP instead of the default UDP.',
          ],
          enter: ['alice'],
        },
        {
          short: 'Ask DNS',
          title: 'Who handles SIP for biloxi?',
          body: [
            'Alice’s phone knows the domain, not the server. It asks DNS, the internet’s directory, for SRV records: “where is the SIP service for this domain, and on which port?”',
            'This is the same trick email uses to find a domain’s mail server. The SIP version is defined in RFC 3263.',
          ],
          enter: ['dns'],
          reveal: ['srvq'],
          status: 'LOOKUP',
        },
        {
          short: 'Answer',
          title: 'DNS points at a proxy',
          body: [
            'The answer names `ss2.biloxi.example.com` on port 5060, the standard SIP port (5061 for TLS). Priority and weight let a domain spread load over several servers and fail over when one dies.',
          ],
          reveal: ['srva'],
          lines: ['_sip._udp'],
        },
        {
          short: 'Send',
          title: 'The INVITE goes to the server, addressed to Bob',
          body: [
            'Alice’s phone sends the INVITE to the proxy’s IP address, but the first line still says `sip:bob@biloxi.example.com`. The envelope goes to the post office; the letter is still for Bob.',
          ],
          enter: ['proxy'],
          reveal: ['invite'],
          status: 'DIALLING',
          lines: ['INVITE '],
        },
        {
          short: 'Locate',
          title: 'The proxy knows where Bob is right now',
          body: [
            'Bob’s URI is his Address of Record (AOR): stable, public, like a postal address. His phone’s real location is a Contact address such as `sip:bob@198.51.100.4:5060`, which can change every time he moves.',
            'The proxy looks Bob up, rewrites the request line to his current device, and forwards the INVITE. How the proxy learned that address is the next chapter: REGISTER.',
          ],
          enter: ['bob'],
          reveal: ['fwd'],
          highlight: ['proxy'],
          lines: ['INVITE ', 'Max-Forwards'],
          status: 'ROUTING',
        },
      ],
      outcomes: [
        'How to read a SIP URI',
        'The difference between sip:, sips: and tel:',
        'How DNS turns a domain into a SIP server',
        'Address of Record versus Contact',
      ],
      refs: [RFC(3261, '19.1', 'RFC 3261 §19.1: SIP URIs'), RFC(3263, undefined, 'RFC 3263: Locating SIP servers')],
    },
    {
      slug: 'requests-and-responses',
      title: 'Requests and Responses',
      summary: 'Six classic methods, six classes of reply. Learn the vocabulary every SIP trace is written in.',
      minutes: 8,
      level: 'Beginner',
      view: 'scene',
      actors: [alice, { id: 'net', label: 'The internet', kind: 'cloud', x: 50, y: 14 }, bob],
      messages: [
        {
          id: 'options', from: 'alice', to: 'bob', label: 'OPTIONS', kind: 'request',
          raw: sip(`OPTIONS sip:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKhjhs8ass877
            Max-Forwards: 70
            To: <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
            Call-ID: a84b4c76e66710
            CSeq: 63104 OPTIONS
            Accept: application/sdp`),
        },
        {
          id: 'optok', from: 'bob', to: 'alice', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKhjhs8ass877
            To: <sip:bob@biloxi.example.com>;tag=93810874
            From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
            Call-ID: a84b4c76e66710
            CSeq: 63104 OPTIONS
            Allow: INVITE, ACK, CANCEL, OPTIONS, BYE, REFER, NOTIFY, UPDATE
            Accept: application/sdp
            Supported: replaces, timer`),
        },
        {
          id: 'invite', from: 'alice', to: 'bob', label: 'INVITE', kind: 'request', raw: D_INVITE,
        },
        {
          id: 'trying', from: 'bob', to: 'alice', label: '100 Trying', kind: 'response',
          raw: sip(`SIP/2.0 100 Trying
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK776asdhds
            To: Bob <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
            Call-ID: a84b4c76e66710@192.0.2.101
            CSeq: 314159 INVITE`),
        },
        {
          id: 'busy', from: 'bob', to: 'alice', label: '486 Busy Here', kind: 'response',
          raw: sip(`SIP/2.0 486 Busy Here
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK776asdhds
            To: Bob <sip:bob@biloxi.example.com>;tag=314159
            From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
            Call-ID: a84b4c76e66710@192.0.2.101
            CSeq: 314159 INVITE`),
        },
        {
          id: 'ack', from: 'alice', to: 'bob', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK776asdhds
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>;tag=314159
            From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
            Call-ID: a84b4c76e66710@192.0.2.101
            CSeq: 314159 ACK`),
          note: 'Same branch as the INVITE: an ACK for a failure stays inside the INVITE transaction.',
        },
      ],
      steps: [
        {
          short: 'Methods',
          title: 'Six verbs run the classic phone call',
          body: [
            'A SIP request starts with a method, the verb. The original six are `INVITE` (start or change a session), `ACK` (confirm), `BYE` (end), `CANCEL` (give up before an answer), `REGISTER` (tell the network where you are) and `OPTIONS` (ask what someone supports).',
            'Later RFCs added more: `SUBSCRIBE` and `NOTIFY` for presence and voicemail lights, `MESSAGE` for chat, `REFER` for transfers, `UPDATE`, `PRACK` and `INFO`.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Ask',
          title: 'OPTIONS: what can you do?',
          body: [
            'Alice’s phone can ask Bob’s phone what it supports without ringing it. `OPTIONS` is also the standard heartbeat: servers send it every few seconds to check that a trunk or a peer is still alive.',
          ],
          reveal: ['options'],
          lines: ['OPTIONS '],
          status: 'PROBING',
        },
        {
          short: '2xx',
          title: 'A 200 OK lists capabilities',
          body: [
            'The reply lists methods in `Allow`, body formats in `Accept`, and optional extensions in `Supported`. Two phones can use a feature only if both list it.',
          ],
          reveal: ['optok'],
          lines: ['SIP/2.0 200', 'Allow', 'Supported'],
          status: '200 OK',
        },
        {
          short: 'Classes',
          title: 'Six classes of response',
          body: [
            'The first digit of a response tells you almost everything. `1xx` provisional: still working. `2xx` success. `3xx` redirect: try somewhere else. `4xx` client error: this request can’t work as sent. `5xx` server error. `6xx` global failure: nowhere will accept it.',
            'Only 1xx responses are provisional. Everything 200 and above is final and ends the transaction.',
          ],
          reveal: ['invite', 'trying'],
          focus: 'trying',
          lines: ['SIP/2.0 100'],
          status: '100 TRYING',
        },
        {
          short: 'Fail',
          title: 'A final answer that means no',
          body: [
            'Bob is already on a call, so his phone answers `486 Busy Here`. Other common failures: `404 Not Found` (no such user), `480 Temporarily Unavailable` (phone offline), `603 Decline` (Bob pressed reject, everywhere).',
          ],
          reveal: ['busy'],
          lines: ['SIP/2.0 486'],
          status: '486 BUSY',
        },
        {
          short: 'Ack',
          title: 'Even a refusal gets an ACK',
          body: [
            'An INVITE is the only request that ends in an ACK, whatever the outcome. For a failure the ACK goes hop by hop and stays part of the INVITE’s transaction; for a 200 OK it is a fresh request, as you will see in chapter 3.',
          ],
          reveal: ['ack'],
          lines: ['ACK ', 'CSeq'],
          status: 'ENDED',
        },
      ],
      outcomes: [
        'The core SIP methods and what they do',
        'The six response classes',
        'Common failure codes you will meet in traces',
      ],
      refs: [RFC(3261, '7.1', 'RFC 3261 §7.1: Requests'), RFC(3261, '21', 'RFC 3261 §21: Response codes')],
    },
    {
      slug: 'anatomy-of-a-message',
      title: 'Anatomy of a SIP Message',
      summary: 'Take one INVITE apart line by line, from the request line to the audio offer at the bottom.',
      minutes: 9,
      level: 'Beginner',
      view: 'scene',
      actors: [alice, bob],
      messages: [{ id: 'invite', from: 'alice', to: 'bob', label: 'INVITE', kind: 'request', raw: D_INVITE }],
      steps: [
        {
          short: 'Start line',
          title: 'The first line: what and to whom',
          body: [
            'Every request starts with three parts: the method, the Request-URI (who it is for), and the protocol version `SIP/2.0`. Responses swap this for a status line like `SIP/2.0 200 OK`.',
          ],
          reveal: ['invite'],
          lines: ['INVITE '],
          status: 'READING',
        },
        {
          short: 'Via',
          title: 'Via: the return path',
          body: [
            '`Via` records where the request has been, so responses can find their way back. It names the transport (`UDP`), the sender’s address, and a `branch` that identifies this transaction.',
            'Every branch starts with `z9hG4bK`, a fixed marker that says “this follows RFC 3261”. You will see it in every modern trace.',
          ],
          lines: ['Via'],
        },
        {
          short: 'Hops',
          title: 'Max-Forwards: a loop breaker',
          body: [
            'Each server that forwards the request subtracts one. If it reaches zero the request is rejected with `483 Too Many Hops`, so a routing loop can’t bounce a call around forever.',
          ],
          lines: ['Max-Forwards'],
        },
        {
          short: 'To/From',
          title: 'To and From: the people',
          body: [
            '`To` and `From` name the logical parties, with an optional display name. The `tag` on From is a random value Alice’s phone picked. Bob’s phone adds its own tag to `To` in its reply.',
            'Those two tags and the Call-ID together identify the conversation. Servers along the path do not route on To or From.',
          ],
          lines: ['To:', 'From:'],
        },
        {
          short: 'Call-ID',
          title: 'Call-ID and CSeq: which call, which request',
          body: [
            '`Call-ID` is a globally unique label that every message in this call repeats. `CSeq` is a sequence number plus the method; it goes up by one with each new request in the call, so replies can be matched and stale messages spotted.',
          ],
          lines: ['Call-ID', 'CSeq'],
        },
        {
          short: 'Contact',
          title: 'Contact: reach me directly here',
          body: [
            '`Contact` gives the exact address of Alice’s device. Once the call is set up, later requests such as BYE can go straight to it rather than through every server again.',
          ],
          lines: ['Contact'],
        },
        {
          short: 'Body',
          title: 'A blank line, then the body',
          body: [
            '`Content-Type` and `Content-Length` describe the body. An empty line separates headers from body, exactly like HTTP. Here the body is SDP, Alice’s audio offer: her IP, a port, and the codecs she can use.',
            'SDP gets its own lesson in the next chapter. For now, notice the `c=` line (where to send audio) and the `m=` line (port and codec list).',
          ],
          lines: ['Content-Type', 'Content-Length', 'c=', 'm='],
          status: 'PARSED',
        },
      ],
      outcomes: [
        'The parts of a request line and a status line',
        'What Via, To, From, Call-ID, CSeq and Contact do',
        'Where the message body starts and what it holds',
      ],
      refs: [RFC(3261, '7', 'RFC 3261 §7: SIP messages'), RFC(3261, '20', 'RFC 3261 §20: Header fields')],
    },
  ],
}
