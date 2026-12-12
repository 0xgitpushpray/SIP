import type { Chapter } from '../types'
import { RFC, sip } from './sip'
import { D_ACK, D_BYE, D_BYE_OK, D_INVITE, D_OK, D_RINGING, SDP_ANSWER, SDP_OFFER } from './common'
import { DLG, HOLD_ANSWER, HOLD_OFFER, trapezoid } from './ch2-making-a-call'

const pick = (...ids: string[]) => trapezoid.filter((m) => ids.includes(m.id))

/* ---------- Record-Route ---------- */

const RR = 'Record-Route: <sip:ss1.atlanta.example.com;lr>'
const RC = `From: Alice <sip:alice@atlanta.example.com>;tag=88sja8x
  Call-ID: 987asjd97y7atg@192.0.2.101`
const RVA = 'Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKnashds8'
const RV1 = 'Via: SIP/2.0/UDP ss1.atlanta.example.com:5060;branch=z9hG4bK2d4790.1'

/* ---------- B2BUA ---------- */

const SBC_SDP_A = SDP_ANSWER.replace(/198\.51\.100\.4/g, '203.0.113.50').replace('m=audio 3456', 'm=audio 20000').replace('o=bob', 'o=sbc')
const SBC_SDP_B = SDP_OFFER.replace(/192\.0\.2\.101/g, '203.0.113.50').replace('m=audio 49170', 'm=audio 20002').replace('o=alice', 'o=sbc')

/* ---------- Forking ---------- */

const FV = 'Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKfk1'
const FC = `From: Alice <sip:alice@atlanta.example.com>;tag=fk771
  Call-ID: fork-71ab3@192.0.2.101`
const FT = 'To: Bob <sip:bob@biloxi.example.com>'

export const chapter3: Chapter = {
  id: 'through-the-network',
  number: 3,
  title: 'Through the Network',
  blurb: 'How servers route, track and shape a call: Vias, transactions, dialogs, Record-Route, B2BUAs and forking.',
  line: 'c3',
  lessons: [
    {
      slug: 'proxies-and-the-via-trail',
      title: 'Proxies and the Via Trail',
      summary: 'Requests leave a breadcrumb at every hop. Responses eat them on the way back.',
      minutes: 8,
      level: 'Intermediate',
      view: 'ladder',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 8, y: 42 },
        { id: 'p1', label: 'atlanta proxy', kind: 'proxy', sub: 'ss1.atlanta.example.com', x: 34, y: 12 },
        { id: 'p2', label: 'biloxi proxy', kind: 'proxy', sub: 'ss2.biloxi.example.com', x: 66, y: 12 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 92, y: 42 },
      ],
      messages: pick('f1', 'f3', 'f5', 'f6', 'f7', 'f8'),
      steps: [
        {
          short: 'Proxy',
          title: 'What a proxy is',
          body: [
            'A proxy is a SIP router. It receives a request, decides where it should go next, and forwards it, changing only what routing requires. It never answers the call itself.',
            'Every request it forwards gets one more `Via` header on top. Watch the stack grow and shrink in the inspector.',
          ],
          status: 'IDLE',
        },
        {
          short: 'One',
          title: 'One Via: Alice’s',
          body: [
            'Alice’s phone puts a single Via in the INVITE: its transport, its address and port, and a `branch`. That is where responses to this request must be sent.',
          ],
          reveal: ['f1'],
          lines: ['Via'],
          status: 'HOP 1',
        },
        {
          short: 'Two',
          title: 'Atlanta stacks its own on top',
          body: [
            'Before forwarding, the atlanta proxy inserts its own Via above Alice’s, with its own branch. It also takes one off `Max-Forwards`.',
            'The branch is new because each hop starts a separate transaction. The proxy will match responses to it by that branch.',
          ],
          reveal: ['f3'],
          lines: ['Via', 'Max-Forwards'],
          status: 'HOP 2',
        },
        {
          short: 'Three',
          title: 'Three Vias reach Bob',
          body: [
            'By the time the INVITE reaches Bob’s phone it carries three Vias, newest on top. Read bottom to top, they are the route the request took.',
          ],
          reveal: ['f5'],
          lines: ['Via'],
          status: 'HOP 3',
        },
        {
          short: 'Pop',
          title: 'Responses pop the stack',
          body: [
            'Bob’s phone copies all three Vias into `180 Ringing` and sends it to the address in the top one. Biloxi checks the top Via is its own, removes it, and sends the response to the next. Atlanta does the same.',
            'No lookups, no DNS: responses just retrace the stack. Step through F6, F7 and F8 in the inspector.',
          ],
          reveal: ['f6', 'f7', 'f8'],
          focus: 'f6',
          lines: ['Via'],
          status: '180 RINGING',
        },
        {
          short: 'NAT',
          title: 'received and rport',
          body: [
            'What if the Via lies, because the phone wrote a private address it can’t be reached at? The next hop then adds `received=` with the source IP it actually saw. If the phone asked with an empty `rport`, it also fills in the source port (RFC 3581).',
            'Responses then go to where the packet really came from. Chapter 4 shows why that matters behind home routers.',
          ],
          focus: 'f8',
          lines: ['Via'],
        },
        {
          short: 'Kinds',
          title: 'Stateless and stateful proxies',
          body: [
            'A stateless proxy forwards and forgets: fast, but it can’t retry, fork or cancel. A transaction-stateful proxy remembers each transaction until it ends, so it can absorb retransmissions, try a second destination and send CANCELs. Most proxies you meet are stateful.',
          ],
          focus: 'f7',
        },
      ],
      outcomes: [
        'What a proxy does and does not change',
        'How the Via stack records the request path',
        'How responses use Vias to find their way back',
        'What received and rport fix',
      ],
      refs: [RFC(3261, '16', 'RFC 3261 §16: Proxy behaviour'), RFC(3261, '18.2.2', 'RFC 3261 §18.2.2: Sending responses'), RFC(3581, undefined, 'RFC 3581: rport')],
    },
    {
      slug: 'transactions-and-dialogs',
      title: 'Transactions and Dialogs',
      summary: 'Two layers of memory: one for each request and its answers, one for the whole conversation.',
      minutes: 10,
      level: 'Intermediate',
      view: 'ladder',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 12, y: 30 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 88, y: 30 },
      ],
      messages: [
        { id: 'invite', from: 'alice', to: 'bob', label: 'INVITE', kind: 'request', raw: D_INVITE },
        { id: 'ringing', from: 'bob', to: 'alice', label: '180 Ringing', kind: 'response', raw: D_RINGING },
        { id: 'ok', from: 'bob', to: 'alice', label: '200 OK', kind: 'response', raw: D_OK },
        { id: 'ack', from: 'alice', to: 'bob', label: 'ACK', kind: 'request', raw: D_ACK },
        {
          id: 'reinv', from: 'alice', to: 'bob', label: 're-INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK0dbh3
            Max-Forwards: 70
            ${DLG}
            CSeq: 314160 INVITE
            Contact: <sip:alice@192.0.2.101:5060>
            Content-Type: application/sdp`, HOLD_OFFER),
        },
        {
          id: 'reok', from: 'bob', to: 'alice', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK0dbh3
            ${DLG}
            CSeq: 314160 INVITE
            Contact: <sip:bob@198.51.100.4:5060>
            Content-Type: application/sdp`, HOLD_ANSWER),
        },
        {
          id: 'reack', from: 'alice', to: 'bob', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK0dbh4
            Max-Forwards: 70
            ${DLG}
            CSeq: 314160 ACK`),
        },
        { id: 'bye', from: 'bob', to: 'alice', label: 'BYE', kind: 'request', raw: D_BYE },
        { id: 'byeok', from: 'alice', to: 'bob', label: '200 OK', kind: 'response', raw: D_BYE_OK },
      ],
      steps: [
        {
          short: 'Layers',
          title: 'Two kinds of memory',
          body: [
            'SIP endpoints keep track of two things. A transaction is one request plus every response to it. A dialog is the whole relationship between two parties, from setup to BYE, containing many transactions.',
            'Telling them apart is the key to reading any trace.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Transaction',
          title: 'A transaction: one request, its responses',
          body: [
            'The INVITE and its responses form one transaction. Every message in it shares the top Via `branch` and the CSeq (`314159 INVITE`).',
            'Over UDP the client resends the INVITE if nothing comes back: after 500 ms, then 1 s, 2 s and so on. If there is still no answer after 32 seconds (Timer B), it gives up with a `408 Request Timeout`.',
          ],
          reveal: ['invite'],
          lines: ['Via', 'CSeq'],
          status: 'CALLING',
        },
        {
          short: 'Early',
          title: 'A To tag creates an early dialog',
          body: [
            'The `180 Ringing` carries Bob’s `To` tag. With the From tag and Call-ID, that is all three parts of a dialog ID. Before the answer this is called an early dialog.',
          ],
          reveal: ['ringing'],
          lines: ['To:', 'From:', 'Call-ID'],
          status: 'EARLY',
        },
        {
          short: 'Confirmed',
          title: '200 OK confirms the dialog',
          body: [
            'The `200 OK` ends the INVITE transaction and confirms the dialog. Each side now stores the dialog state: the Call-ID, both tags, the other side’s Contact and the CSeq numbers.',
          ],
          reveal: ['ok'],
          lines: ['SIP/2.0 200', 'To:'],
          status: 'CONFIRMED',
        },
        {
          short: 'ACK',
          title: 'The ACK for a 200 is its own transaction',
          body: [
            'Look at the ACK’s branch: it is new. An ACK for a 2xx is a separate request that travels end to end, while an ACK for a failure (as in chapter 1) stays inside the INVITE transaction.',
            'It shares the dialog ID and the CSeq number, but with method `ACK`.',
          ],
          reveal: ['ack'],
          lines: ['Via', 'CSeq'],
          status: 'IN CALL',
        },
        {
          short: 'In-dialog',
          title: 'New requests inside the dialog',
          body: [
            'Alice puts Bob on hold with a re-INVITE. Same Call-ID and tags, so it belongs to the same dialog, but a new branch and `CSeq 314160`: a new transaction. Each side counts its own CSeq upward.',
          ],
          reveal: ['reinv', 'reok', 'reack'],
          focus: 'reinv',
          lines: ['Call-ID', 'CSeq', 'To:', 'From:'],
          status: 'ON HOLD',
        },
        {
          short: 'BYE',
          title: 'BYE ends the dialog',
          body: [
            'Bob’s BYE uses his own CSeq counter, which started at a random number (`231`). Notice that From and To are swapped compared with Alice’s requests: they always describe who sent this request. The tags stay with their owners.',
            'When the 200 OK arrives, the dialog is gone.',
          ],
          reveal: ['bye', 'byeok'],
          focus: 'bye',
          lines: ['From:', 'To:', 'CSeq'],
          status: 'ENDED',
        },
      ],
      outcomes: [
        'The difference between a transaction and a dialog',
        'What identifies each one in a trace',
        'Early versus confirmed dialogs',
        'Why the 2xx ACK is its own transaction',
      ],
      refs: [RFC(3261, '17', 'RFC 3261 §17: Transactions'), RFC(3261, '12', 'RFC 3261 §12: Dialogs')],
    },
    {
      slug: 'record-route',
      title: 'Record-Route: Staying in the Path',
      summary: 'Proxies drop out after the INVITE unless they ask to stay. Here is how they ask.',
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
            ${RVA}
            Max-Forwards: 70
            ${FT}
            ${RC}
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
        },
        {
          id: 'inv2', from: 'p1', to: 'bob', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            ${RV1}
            ${RVA}
            Max-Forwards: 69
            ${RR}
            ${FT}
            ${RC}
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
          note: 'The proxy adds Record-Route: “keep me in this dialog”.',
        },
        {
          id: 'ok', from: 'bob', to: 'p1', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            ${RV1}
            ${RVA}
            ${RR}
            To: Bob <sip:bob@biloxi.example.com>;tag=b0b55
            ${RC}
            CSeq: 1 INVITE
            Contact: <sip:bob@198.51.100.4:5060>`),
          note: 'Bob copies Record-Route into his response.',
        },
        {
          id: 'ok2', from: 'p1', to: 'alice', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            ${RVA}
            ${RR}
            To: Bob <sip:bob@biloxi.example.com>;tag=b0b55
            ${RC}
            CSeq: 1 INVITE
            Contact: <sip:bob@198.51.100.4:5060>`),
        },
        {
          id: 'ack', from: 'alice', to: 'p1', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKnashds9
            Max-Forwards: 70
            Route: <sip:ss1.atlanta.example.com;lr>
            To: Bob <sip:bob@biloxi.example.com>;tag=b0b55
            ${RC}
            CSeq: 1 ACK`),
          note: 'Request-URI is still Bob’s Contact; the Route header sends it via the proxy first.',
        },
        {
          id: 'ack2', from: 'p1', to: 'bob', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP ss1.atlanta.example.com:5060;branch=z9hG4bK2d4790.2
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKnashds9
            Max-Forwards: 69
            To: Bob <sip:bob@biloxi.example.com>;tag=b0b55
            ${RC}
            CSeq: 1 ACK`),
          note: 'The proxy removed its own Route entry before forwarding.',
        },
        {
          id: 'bye', from: 'bob', to: 'p1', label: 'BYE', kind: 'request',
          raw: sip(`BYE sip:alice@192.0.2.101:5060 SIP/2.0
            Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bK9d2a
            Max-Forwards: 70
            Route: <sip:ss1.atlanta.example.com;lr>
            From: Bob <sip:bob@biloxi.example.com>;tag=b0b55
            To: Alice <sip:alice@atlanta.example.com>;tag=88sja8x
            Call-ID: 987asjd97y7atg@192.0.2.101
            CSeq: 1 BYE`),
        },
        {
          id: 'bye2', from: 'p1', to: 'alice', label: 'BYE', kind: 'request',
          raw: sip(`BYE sip:alice@192.0.2.101:5060 SIP/2.0
            Via: SIP/2.0/UDP ss1.atlanta.example.com:5060;branch=z9hG4bK2d4790.3
            Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bK9d2a
            Max-Forwards: 69
            From: Bob <sip:bob@biloxi.example.com>;tag=b0b55
            To: Alice <sip:alice@atlanta.example.com>;tag=88sja8x
            Call-ID: 987asjd97y7atg@192.0.2.101
            CSeq: 1 BYE`),
        },
      ],
      steps: [
        {
          short: 'Problem',
          title: 'Why a proxy might want to stay',
          body: [
            'In the INVITE dance, the ACK and BYE skipped both proxies. That is efficient, but a provider often needs to see the end of a call: to bill it, to apply policy, or because the phone can’t be reached directly from outside.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Ask',
          title: 'Record-Route: “keep me in the loop”',
          body: [
            'While forwarding the INVITE, the proxy adds `Record-Route` with its own address. The `;lr` flag means loose routing, the modern routing style from RFC 3261.',
          ],
          reveal: ['inv', 'inv2'],
          focus: 'inv2',
          lines: ['Record-Route'],
          status: 'ROUTING',
        },
        {
          short: 'Copy',
          title: 'The 200 OK carries it back',
          body: [
            'Bob’s phone copies Record-Route into its 200 OK, unchanged. Both phones now know the route set for this dialog: requests inside it must pass through `ss1.atlanta.example.com`.',
          ],
          reveal: ['ok', 'ok2'],
          focus: 'ok2',
          lines: ['Record-Route'],
          status: '200 OK',
        },
        {
          short: 'Route',
          title: 'Later requests carry Route',
          body: [
            'Alice’s ACK still names Bob’s Contact as its Request-URI, but it carries a `Route` header built from the route set. Her phone sends it to the first Route entry, the proxy.',
            'The proxy sees its own address on top of Route, removes it, and forwards the ACK to the Request-URI.',
          ],
          reveal: ['ack', 'ack2'],
          focus: 'ack',
          lines: ['ACK ', 'Route'],
          status: 'CONNECTED',
        },
        {
          short: 'Reverse',
          title: 'Both directions use the route set',
          body: [
            'Bob’s BYE goes through the proxy too. Each side builds its Route headers from the Record-Route list: Bob, who answered, uses it as is; Alice, who called, reverses it. With several record-routing proxies, the order matters.',
          ],
          reveal: ['bye', 'bye2'],
          focus: 'bye',
          lines: ['Route'],
          status: 'ENDED',
        },
      ],
      outcomes: [
        'Why proxies record-route',
        'How Record-Route turns into a route set',
        'How Route headers steer in-dialog requests',
      ],
      refs: [RFC(3261, '16.6', 'RFC 3261 §16.6: Record-Route'), RFC(3261, '12.1', 'RFC 3261 §12.1: Creating a dialog')],
    },
    {
      slug: 'b2buas-and-sbcs',
      title: 'B2BUAs and SBCs',
      summary: 'Some boxes don’t forward your call. They end it and start a new one on the other side.',
      minutes: 9,
      level: 'Intermediate',
      view: 'ladder',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 10, y: 34 },
        { id: 'sbc', label: 'SBC (B2BUA)', kind: 'sbc', sub: '203.0.113.50', x: 50, y: 14 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 90, y: 34 },
      ],
      messages: [
        {
          id: 'ainv', from: 'alice', to: 'sbc', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKa1
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@atlanta.example.com>;tag=a-leg-1
            Call-ID: aleg-55210@192.0.2.101
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>
            Content-Type: application/sdp`, SDP_OFFER),
          note: 'Leg A: what Alice sees.',
        },
        {
          id: 'binv', from: 'sbc', to: 'bob', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP 203.0.113.50:5060;branch=z9hG4bKb1
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>
            From: Alice <sip:alice@atlanta.example.com>;tag=b-leg-9
            Call-ID: bleg-90817@203.0.113.50
            CSeq: 1 INVITE
            Contact: <sip:sbc@203.0.113.50:5060>
            Content-Type: application/sdp`, SBC_SDP_B),
          note: 'Leg B: a brand-new request. New Call-ID, new tag, one Via, SBC’s own media address.',
        },
        {
          id: 'bok', from: 'bob', to: 'sbc', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP 203.0.113.50:5060;branch=z9hG4bKb1
            To: Bob <sip:bob@biloxi.example.com>;tag=bobtag2
            From: Alice <sip:alice@atlanta.example.com>;tag=b-leg-9
            Call-ID: bleg-90817@203.0.113.50
            CSeq: 1 INVITE
            Contact: <sip:bob@198.51.100.4:5060>
            Content-Type: application/sdp`, SDP_ANSWER),
        },
        {
          id: 'back', from: 'sbc', to: 'bob', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP 203.0.113.50:5060;branch=z9hG4bKb2
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>;tag=bobtag2
            From: Alice <sip:alice@atlanta.example.com>;tag=b-leg-9
            Call-ID: bleg-90817@203.0.113.50
            CSeq: 1 ACK`),
        },
        {
          id: 'aok', from: 'sbc', to: 'alice', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKa1
            To: Bob <sip:bob@biloxi.example.com>;tag=sbc-a-3
            From: Alice <sip:alice@atlanta.example.com>;tag=a-leg-1
            Call-ID: aleg-55210@192.0.2.101
            CSeq: 1 INVITE
            Contact: <sip:sbc@203.0.113.50:5060>
            Content-Type: application/sdp`, SBC_SDP_A),
          note: 'Alice never sees Bob’s address, in SIP or in SDP.',
        },
        {
          id: 'aack', from: 'alice', to: 'sbc', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:sbc@203.0.113.50:5060 SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKa2
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>;tag=sbc-a-3
            From: Alice <sip:alice@atlanta.example.com>;tag=a-leg-1
            Call-ID: aleg-55210@192.0.2.101
            CSeq: 1 ACK`),
        },
        { id: 'rtpa', from: 'alice', to: 'sbc', label: 'RTP', kind: 'media', note: 'Alice sends audio to 203.0.113.50:20000.' },
        { id: 'rtpb', from: 'sbc', to: 'bob', label: 'RTP', kind: 'media', note: 'The SBC relays it to 198.51.100.4:3456.' },
      ],
      steps: [
        {
          short: 'Two UAs',
          title: 'Two user agents glued back to back',
          body: [
            'A back-to-back user agent (B2BUA) answers the incoming call as if it were the destination, and places a new outgoing call as if it were the caller. Office PBXs, conferencing servers and Session Border Controllers all work this way.',
          ],
          status: 'IDLE',
        },
        {
          short: 'Leg A',
          title: 'Leg A ends at the SBC',
          body: [
            'Alice’s INVITE arrives at the SBC, the provider’s border. To Alice, the SBC is the far end.',
          ],
          reveal: ['ainv'],
          lines: ['Call-ID', 'From:'],
          status: 'LEG A',
        },
        {
          short: 'Leg B',
          title: 'Leg B is a new call',
          body: [
            'The SBC creates a new INVITE toward Bob: a new `Call-ID`, a new From tag, and only its own Via. Nothing about Alice’s network leaks past it. This is topology hiding.',
            'Its SDP is rewritten too: `c=` now points at the SBC’s own media address.',
          ],
          reveal: ['binv'],
          lines: ['Call-ID', 'Via', 'From:', 'c=', 'm='],
          status: 'LEG B',
        },
        {
          short: 'Answer',
          title: 'Two dialogs, linked inside the box',
          body: [
            'Bob answers leg B and the SBC ACKs it. Only then does the SBC answer leg A, with SDP pointing at itself. There are now two separate dialogs with different Call-IDs, and only the SBC knows they belong together.',
          ],
          reveal: ['bok', 'back', 'aok', 'aack'],
          focus: 'aok',
          lines: ['Call-ID', 'c=', 'Contact'],
          status: 'CONNECTED',
        },
        {
          short: 'Media',
          title: 'Anchoring the media',
          body: [
            'Because each side was told to send audio to the SBC, all RTP flows through it. That lets the SBC fix NAT problems, transcode between codecs, record calls for compliance and stop media from unknown sources.',
          ],
          reveal: ['rtpa', 'rtpb'],
          status: 'IN CALL',
        },
        {
          short: 'Trade-off',
          title: 'The price of control',
          body: [
            'A B2BUA can do anything to a call: renumber it, rewrite headers, enforce call limits, block attacks. It can also break features that rely on end-to-end headers, such as signed caller identity, which the SBC must re-sign or pass through carefully.',
            'In a trace, a sudden change of Call-ID is the tell that you crossed a B2BUA.',
          ],
          focus: 'binv',
        },
      ],
      outcomes: [
        'How a B2BUA differs from a proxy',
        'Why one call becomes two dialogs',
        'What topology hiding and media anchoring are',
        'How to spot a B2BUA in a trace',
      ],
      refs: [RFC(7092, undefined, 'RFC 7092: B2BUA taxonomy'), RFC(5853, undefined, 'RFC 5853: SBC functions')],
    },
    {
      slug: 'forking-and-failures',
      title: 'Forking, Redirects and Failures',
      summary: 'Ring every device at once, take the first answer, tidy up the rest. And what the error codes really mean.',
      minutes: 9,
      level: 'Advanced',
      view: 'ladder',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 8, y: 34 },
        { id: 'p2', label: 'biloxi proxy', kind: 'proxy', sub: 'ss2.biloxi.example.com', x: 40, y: 14 },
        { id: 'desk', label: 'Bob’s desk', kind: 'phone', sub: '198.51.100.4', x: 76, y: 10 },
        { id: 'mobile', label: 'Bob’s mobile', kind: 'phone', sub: '198.51.100.77', x: 92, y: 44 },
      ],
      messages: [
        {
          id: 'inv', from: 'alice', to: 'p2', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@biloxi.example.com SIP/2.0
            ${FV}
            Max-Forwards: 70
            ${FT}
            ${FC}
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
        },
        {
          id: 'invd', from: 'p2', to: 'desk', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bKpx.1
            ${FV}
            Max-Forwards: 69
            ${FT}
            ${FC}
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
          note: 'Branch .1 for the desk phone…',
        },
        {
          id: 'invm', from: 'p2', to: 'mobile', label: 'INVITE', kind: 'request',
          raw: sip(`INVITE sip:bob@198.51.100.77:5060 SIP/2.0
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bKpx.2
            ${FV}
            Max-Forwards: 69
            ${FT}
            ${FC}
            CSeq: 1 INVITE
            Contact: <sip:alice@192.0.2.101:5060>`),
          note: '…and branch .2 for the mobile. Two client transactions.',
        },
        {
          id: 'rd', from: 'desk', to: 'p2', label: '180 Ringing', kind: 'response',
          raw: sip(`SIP/2.0 180 Ringing
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bKpx.1
            ${FV}
            To: Bob <sip:bob@biloxi.example.com>;tag=desk-11
            ${FC}
            CSeq: 1 INVITE`),
        },
        {
          id: 'rm', from: 'mobile', to: 'p2', label: '180 Ringing', kind: 'response',
          raw: sip(`SIP/2.0 180 Ringing
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bKpx.2
            ${FV}
            To: Bob <sip:bob@biloxi.example.com>;tag=mob-22
            ${FC}
            CSeq: 1 INVITE`),
        },
        {
          id: 'ra', from: 'p2', to: 'alice', label: '180 Ringing ×2', kind: 'response',
          raw: sip(`SIP/2.0 180 Ringing
            ${FV}
            To: Bob <sip:bob@biloxi.example.com>;tag=mob-22
            ${FC}
            CSeq: 1 INVITE`),
          note: 'Alice gets both 180s, with different To tags: two early dialogs.',
        },
        {
          id: 'okm', from: 'mobile', to: 'p2', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bKpx.2
            ${FV}
            To: Bob <sip:bob@biloxi.example.com>;tag=mob-22
            ${FC}
            CSeq: 1 INVITE
            Contact: <sip:bob@198.51.100.77:5060>`),
        },
        {
          id: 'oka', from: 'p2', to: 'alice', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            ${FV}
            To: Bob <sip:bob@biloxi.example.com>;tag=mob-22
            ${FC}
            CSeq: 1 INVITE
            Contact: <sip:bob@198.51.100.77:5060>`),
        },
        {
          id: 'cand', from: 'p2', to: 'desk', label: 'CANCEL', kind: 'request',
          raw: sip(`CANCEL sip:bob@198.51.100.4:5060 SIP/2.0
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bKpx.1
            Max-Forwards: 70
            ${FT}
            ${FC}
            CSeq: 1 CANCEL
            Reason: SIP;cause=200;text="Call completed elsewhere"`),
          note: 'RFC 3326 Reason header: the desk phone won’t log a missed call.',
        },
        {
          id: 'd487', from: 'desk', to: 'p2', label: '487', kind: 'response',
          raw: sip(`SIP/2.0 487 Request Terminated
            Via: SIP/2.0/UDP ss2.biloxi.example.com:5060;branch=z9hG4bKpx.1
            ${FV}
            To: Bob <sip:bob@biloxi.example.com>;tag=desk-11
            ${FC}
            CSeq: 1 INVITE`),
        },
        {
          id: 'ack', from: 'alice', to: 'mobile', label: 'ACK', kind: 'request',
          raw: sip(`ACK sip:bob@198.51.100.77:5060 SIP/2.0
            Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKfk2
            Max-Forwards: 70
            To: Bob <sip:bob@biloxi.example.com>;tag=mob-22
            ${FC}
            CSeq: 1 ACK`),
        },
      ],
      steps: [
        {
          short: 'Bindings',
          title: 'One AOR, two phones',
          body: [
            'Bob registered both his desk phone and his mobile app. When Alice calls `sip:bob@biloxi.example.com`, the proxy finds two Contacts.',
          ],
          reveal: ['inv'],
          status: 'CALLING',
        },
        {
          short: 'Fork',
          title: 'Forking: ring both',
          body: [
            'The proxy forks the request: it sends an INVITE to each Contact, at the same time (parallel) or one after another (sequential). Each copy has its own Via branch, so the proxy runs two client transactions.',
          ],
          reveal: ['invd', 'invm'],
          focus: 'invm',
          lines: ['INVITE ', 'Via'],
          status: 'FORKING',
        },
        {
          short: 'Ringing',
          title: 'Two phones ring, two early dialogs',
          body: [
            'Both phones ring and send `180 Ringing`, each with its own To tag. The proxy passes both back, so Alice’s phone briefly holds two early dialogs for one call.',
          ],
          reveal: ['rd', 'rm', 'ra'],
          focus: 'ra',
          lines: ['To:'],
          status: '180 RINGING',
        },
        {
          short: 'Winner',
          title: 'First 200 OK wins',
          body: [
            'Bob answers on his mobile. The proxy forwards that `200 OK` to Alice right away. Her phone keeps the dialog with tag `mob-22` and drops the other early dialog.',
          ],
          reveal: ['okm', 'oka'],
          focus: 'oka',
          lines: ['To:', 'Contact'],
          status: '200 OK',
        },
        {
          short: 'Tidy',
          title: 'The proxy cancels the losers',
          body: [
            'The desk phone is still ringing, so the proxy sends it a `CANCEL`, with a `Reason` header saying the call was answered elsewhere. The desk phone answers the INVITE with `487`. Alice’s ACK goes straight to the mobile.',
          ],
          reveal: ['cand', 'd487', 'ack'],
          focus: 'cand',
          lines: ['CANCEL ', 'Reason'],
          status: 'CONNECTED',
        },
        {
          short: 'Redirect',
          title: 'Redirects: 3xx',
          body: [
            'A redirect server doesn’t forward at all. It answers `302 Moved Temporarily` with new Contact addresses, and the caller sends a fresh INVITE there. This is used for call forwarding and number portability lookups.',
          ],
          focus: 'oka',
        },
        {
          short: 'Failures',
          title: 'Reading failures in a trace',
          body: [
            'When a forked call fails everywhere, the proxy picks the most useful final response to send back. The ones you will see most: `401`/`407` (credentials needed, from a server or a proxy), `403` (refused), `404` (unknown user), `408` (no answer in time), `480` (not registered), `486` (busy), `488` (no acceptable media), `503` (overloaded, often with `Retry-After`).',
            '`488 Not Acceptable Here` almost always means the SDP offer and the far end share no codec.',
          ],
          focus: 'd487',
          status: 'ENDED',
        },
      ],
      outcomes: [
        'How a proxy forks to several devices',
        'Why forking creates several early dialogs',
        'How losing branches are cancelled',
        'What common 3xx, 4xx and 5xx codes mean in practice',
      ],
      refs: [RFC(3261, '16.7', 'RFC 3261 §16.7: Response processing'), RFC(3326, undefined, 'RFC 3326: Reason header'), RFC(3261, '21', 'RFC 3261 §21: Response codes')],
    },
  ],
}
