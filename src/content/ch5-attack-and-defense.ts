import type { Chapter } from '../types'
import { block, RFC, sip } from './sip'
import { D_INVITE, RTP_PACKET } from './common'

const SRTP_SDP = block(`
  v=0
  o=alice 2890844526 2890844526 IN IP4 192.0.2.101
  s=-
  c=IN IP4 192.0.2.101
  t=0 0
  m=audio 49170 RTP/SAVP 0
  a=rtpmap:0 PCMU/8000
  a=crypto:1 AES_CM_128_HMAC_SHA1_80 inline:PS1uQCVeeCFCanVmcjkpPywjNWhcYD0mXXtxaVBR|2^20|1:32
  a=sendrecv
`)


const b64url = (o: object) =>
  btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
const PASSPORT_HEADER = { alg: 'ES256', ppt: 'shaken', typ: 'passport', x5u: 'https://cert.orig.carrier.example/shaken.pem' }
const PASSPORT_PAYLOAD = { attest: 'C', dest: { tn: ['12025550123'] }, iat: 1797064000, orig: { tn: '12025550100' }, origid: '4f1b9c2e-7d3a-4e51-9b8f-2a6c0d1e5f37' }
/** Header and payload are real base64url; the signature is a placeholder. */
const PASSPORT_TOKEN = `${b64url(PASSPORT_HEADER)}.${b64url(PASSPORT_PAYLOAD)}.MEUCIQ-placeholder-signature`

export const chapter5: Chapter = {
  id: 'attack-and-defense',
  number: 5,
  title: 'Attack & Defense',
  blurb: 'How SIP systems get abused, how to recognise it in your logs, and what stops it.',
  line: 'c5',
  alarm: true,
  lessons: [
    {
      slug: 'scanners-and-toll-fraud',
      title: 'Scanners and Toll Fraud',
      summary: 'An exposed phone system gets probed within hours. Here is what the probing looks like, how it turns into a bill, and how to shut it down.',
      minutes: 10,
      level: 'Intermediate',
      view: 'scene',
      actors: [
        { id: 'scanner', label: 'Scanner', kind: 'attacker', sub: 'unknown host', x: 10, y: 14 },
        { id: 'pbx', label: 'Office PBX', kind: 'sbc', sub: 'pbx.office.example:5060', x: 46, y: 36 },
        { id: 'carrier', label: 'SIP trunk', kind: 'carrier', sub: 'trunk.itsp.example', x: 76, y: 14 },
        { id: 'premium', label: 'Premium-rate number', kind: 'pstn', sub: 'international', x: 92, y: 44 },
      ],
      messages: [
        {
          id: 'opt', from: 'scanner', to: 'pbx', label: 'OPTIONS sweep', kind: 'attack',
          raw: sip(`OPTIONS sip:100@pbx.office.example SIP/2.0
            Via: SIP/2.0/UDP 203.0.113.66:5070;branch=z9hG4bK-3071963297
            Max-Forwards: 70
            From: "sipvicious"<sip:100@1.1.1.1>;tag=6434396633623535313363340131363238383831383832
            To: "sipvicious"<sip:100@1.1.1.1>
            Call-ID: 581133396441378372305916
            CSeq: 1 OPTIONS
            User-Agent: friendly-scanner
            Accept: application/sdp`),
          note: 'A widely seen scanner fingerprint. Real scanners often change the User-Agent.',
        },
        {
          id: 'optok', from: 'pbx', to: 'scanner', label: '200 OK', kind: 'response',
          raw: sip(`SIP/2.0 200 OK
            Via: SIP/2.0/UDP 203.0.113.66:5070;branch=z9hG4bK-3071963297
            From: "sipvicious"<sip:100@1.1.1.1>;tag=6434396633623535313363340131363238383831383832
            To: "sipvicious"<sip:100@1.1.1.1>;tag=as5e8a
            Call-ID: 581133396441378372305916
            CSeq: 1 OPTIONS
            Server: ExamplePBX 13.2.1
            Allow: INVITE, ACK, CANCEL, OPTIONS, BYE, REFER, SUBSCRIBE, NOTIFY`),
          note: 'Too helpful: the Server header names the exact software and version.',
        },
        {
          id: 'enum', from: 'scanner', to: 'pbx', label: 'REGISTER 100…199', kind: 'attack',
          raw: block(`
            REGISTER sip:pbx.office.example  From: <sip:100@...>  ->  401
            REGISTER sip:pbx.office.example  From: <sip:101@...>  ->  401
            REGISTER sip:pbx.office.example  From: <sip:102@...>  ->  404
            REGISTER sip:pbx.office.example  From: <sip:103@...>  ->  401
            ...
            Different answers for real and missing extensions
            tell the scanner which ones exist.
          `),
          note: 'Extension enumeration: summarised log view, not wire text.',
        },
        {
          id: 'guess', from: 'scanner', to: 'pbx', label: 'password guessing', kind: 'attack',
          raw: block(`
            14:02:11  REGISTER 103  auth failed  (403)  from 203.0.113.66
            14:02:11  REGISTER 103  auth failed  (403)  from 203.0.113.66
            14:02:12  REGISTER 103  auth failed  (403)  from 203.0.113.66
            ... 41,880 more in 6 hours ...
            20:11:47  REGISTER 103  200 OK               from 203.0.113.66
          `),
          note: 'Synthetic log excerpt. The tell is volume from one source.',
        },
        {
          id: 'fraud', from: 'pbx', to: 'carrier', label: 'INVITE premium', kind: 'attack',
          raw: sip(`INVITE sip:0099912345678@trunk.itsp.example SIP/2.0
            Via: SIP/2.0/UDP pbx.office.example:5060;branch=z9hG4bKfr4ud
            Max-Forwards: 69
            To: <sip:0099912345678@trunk.itsp.example>
            From: "Reception" <sip:103@pbx.office.example>;tag=x77
            Call-ID: 91c2f@pbx.office.example
            CSeq: 1 INVITE
            Contact: <sip:103@pbx.office.example>`),
          note: 'Illustrative number. Fraud targets are premium or high-cost destinations.',
        },
        { id: 'bill', from: 'carrier', to: 'premium', label: 'call billed', kind: 'attack', note: 'Dozens of parallel calls, overnight, on the office’s account.' },
      ],
      steps: [
        {
          short: 'Exposed',
          title: 'Port 5060 is being scanned right now',
          body: [
            'Anything answering SIP on a public address is found quickly. Automated scanners sweep the internet for port 5060 around the clock, looking for phone systems to abuse.',
            'This lesson shows the pattern so you can recognise it in your own logs. It is not a how-to.',
          ],
          status: 'EXPOSED',
        },
        {
          short: 'Probe',
          title: 'Step one: is anybody there?',
          body: [
            'The scanner sends `OPTIONS` to every address it can. A reply confirms a live SIP service. The `User-Agent: friendly-scanner` shown here is a famous fingerprint from an old audit tool, and still common in logs, but attackers often change it.',
          ],
          reveal: ['opt'],
          lines: ['User-Agent', 'From:'],
          status: 'PROBED',
        },
        {
          short: 'Leak',
          title: 'Too much information',
          body: [
            'The PBX answers with a `Server` header naming its software and version. That tells an attacker which known vulnerabilities to try. Hide or genericise version strings on anything public-facing.',
          ],
          reveal: ['optok'],
          lines: ['Server'],
        },
        {
          short: 'Enumerate',
          title: 'Which extensions exist?',
          body: [
            'Next the scanner registers extension after extension. If the PBX answers `401` for real extensions and `404` for missing ones, it is handing over a list of accounts. A well-configured system gives the same answer either way.',
          ],
          reveal: ['enum'],
          status: 'ENUMERATED',
        },
        {
          short: 'Guess',
          title: 'Guessing passwords, thousands an hour',
          body: [
            'With a list of extensions, the attacker tries common passwords: the extension number itself, `1234`, the company name. Digest authentication protects the password on the wire, but it can’t stop someone simply trying many guesses.',
            'In logs this is unmistakable: thousands of failed registrations from one address.',
          ],
          reveal: ['guess'],
          status: 'GUESSING',
        },
        {
          short: 'Fraud',
          title: 'The payout: toll fraud',
          body: [
            'Once a password works, the attacker registers as that extension and places calls to premium-rate international numbers they share revenue from, usually overnight or at weekends, many calls in parallel. The office finds out when the bill arrives.',
            'This is International Revenue Share Fraud (IRSF), one of the most costly kinds of telecom fraud.',
          ],
          reveal: ['fraud', 'bill'],
          focus: 'fraud',
          highlight: ['premium'],
          status: 'FRAUD',
        },
        {
          short: 'Defend',
          title: 'What stops it',
          body: [
            'Don’t expose SIP to the whole internet: put it behind an SBC or firewall that only accepts your providers and known users. Use long random SIP passwords, never the extension number. Rate-limit and auto-block repeated authentication failures. Give identical answers for existing and missing users.',
            'Then limit the damage: block international and premium destinations you don’t need, set concurrent-call and spending caps with your trunk provider, and alert on unusual night-time traffic.',
          ],
          focus: 'guess',
          status: 'HARDENED',
        },
      ],
      outcomes: [
        'What SIP scanning and enumeration look like in logs',
        'How a guessed password turns into toll fraud',
        'The layered defences that prevent it',
      ],
      refs: [RFC(3261, '26', 'RFC 3261 §26: Security considerations'), RFC(5039, undefined, 'RFC 5039: SIP and spam')],
    },
    {
      slug: 'caller-id-and-stir-shaken',
      title: 'Caller ID Spoofing and STIR/SHAKEN',
      summary: 'The From header is just text anyone can type. Carriers now sign the caller’s number so the receiving side can check it.',
      minutes: 10,
      level: 'Advanced',
      view: 'ladder',
      actors: [
        { id: 'caller', label: 'Robocaller', kind: 'attacker', sub: 'cheap trunk', x: 8, y: 40 },
        { id: 'orig', label: 'Originating carrier', kind: 'carrier', sub: 'signs', x: 34, y: 12 },
        { id: 'term', label: 'Terminating carrier', kind: 'carrier', sub: 'verifies', x: 66, y: 12 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '+1 202 555 0123', x: 92, y: 40 },
      ],
      messages: [
        {
          id: 'spoof', from: 'caller', to: 'orig', label: 'INVITE (fake number)', kind: 'attack',
          raw: sip(`INVITE sip:+12025550123@orig.carrier.example;user=phone SIP/2.0
            Via: SIP/2.0/UDP 203.0.113.90:5060;branch=z9hG4bKrc1
            Max-Forwards: 70
            To: <sip:+12025550123@orig.carrier.example;user=phone>
            From: "Your Bank" <sip:+12025550100@bank.example;user=phone>;tag=rc9
            P-Asserted-Identity: <sip:+12025550100@bank.example;user=phone>
            Call-ID: rc-1f0a@203.0.113.90
            CSeq: 1 INVITE`),
          note: 'Nothing in SIP itself stops a sender from writing any number here.',
        },
        {
          id: 'signed', from: 'orig', to: 'term', label: 'INVITE + Identity', kind: 'request',
          raw: sip(`INVITE sip:+12025550123@term.carrier.example;user=phone SIP/2.0
            Via: SIP/2.0/UDP orig.carrier.example:5060;branch=z9hG4bKoc1
            Max-Forwards: 69
            To: <sip:+12025550123@term.carrier.example;user=phone>
            From: "Your Bank" <sip:+12025550100@bank.example;user=phone>;tag=rc9
            P-Asserted-Identity: <sip:+12025550100@bank.example;user=phone>
            Call-ID: rc-1f0a@203.0.113.90
            CSeq: 1 INVITE
            Identity: ${PASSPORT_TOKEN};info=<https://cert.orig.carrier.example/shaken.pem>;alg=ES256;ppt="shaken"`),
          note: 'The carrier signs what it knows, and admits what it doesn’t.',
        },
        {
          id: 'passport', from: 'term', to: 'term', label: 'decode PASSporT', kind: 'info',
          raw: block(`
            Header  { "alg": "ES256", "ppt": "shaken", "typ": "passport",
                      "x5u": "https://cert.orig.carrier.example/shaken.pem" }
            Payload { "attest": "C",
                      "orig":  { "tn": "12025550100" },
                      "dest":  { "tn": ["12025550123"] },
                      "iat":   1797064000,
                      "origid": "4f1b9c2e-7d3a-4e51-9b8f-2a6c0d1e5f37" }
          `),
          note: 'Attestation C: the carrier passed the call on but can’t vouch for the number.',
        },
        {
          id: 'deliver', from: 'term', to: 'bob', label: 'INVITE (unverified)', kind: 'request',
          raw: sip(`INVITE sip:+12025550123@198.51.100.4;user=phone SIP/2.0
            Via: SIP/2.0/UDP term.carrier.example:5060;branch=z9hG4bKtc1
            Max-Forwards: 68
            To: <sip:+12025550123@term.carrier.example;user=phone>
            From: "Your Bank" <sip:+12025550100@bank.example;user=phone;verstat=No-TN-Validation>;tag=rc9
            Call-ID: rc-1f0a@203.0.113.90
            CSeq: 1 INVITE`),
          note: 'verstat tells the phone how verification went (3GPP TS 24.229).',
        },
      ],
      steps: [
        {
          short: 'Text',
          title: 'Caller ID is just a header',
          body: [
            'The number Bob’s phone shows comes from `From` or `P-Asserted-Identity`. These are text fields filled in by whoever sends the INVITE. On the old phone network, only carriers could set them. On SIP trunks, anyone with an account can type any number.',
          ],
          status: 'INCOMING',
        },
        {
          short: 'Spoof',
          title: 'A robocaller borrows a bank’s number',
          body: [
            'The robocaller sends an INVITE claiming to come from the bank’s real number. Spoofed calls like this power most phone scams, because people trust a familiar number.',
          ],
          reveal: ['spoof'],
          lines: ['From:', 'P-Asserted-Identity'],
          status: 'SPOOFED',
        },
        {
          short: 'Sign',
          title: 'STIR: the carrier signs the call',
          body: [
            'Under STIR/SHAKEN, the first carrier adds an `Identity` header holding a PASSporT: a signed token (a JWT) stating the calling number, the called number, a timestamp and an attestation level. It is signed with the carrier’s certificate, and the header points to where that certificate lives.',
          ],
          reveal: ['signed'],
          lines: ['Identity'],
          status: 'SIGNED',
        },
        {
          short: 'Attest',
          title: 'A, B or C: what the carrier vouches for',
          body: [
            '`A` (full): the carrier knows the customer and that they may use this number. `B` (partial): it knows the customer but not their right to the number. `C` (gateway): it is only passing the call on.',
            'Here the carrier can’t vouch for the bank’s number, so it signs with C: honest about what it doesn’t know.',
          ],
          reveal: ['passport'],
          lines: ['Payload', '"attest"'],
        },
        {
          short: 'Verify',
          title: 'The far end checks',
          body: [
            'The terminating carrier fetches the certificate, checks the signature, checks that the numbers match the INVITE and that the token is fresh. A valid A-level call can be shown as verified. This one is passed on marked unverified, and may be labelled as suspected spam.',
          ],
          reveal: ['deliver'],
          lines: ['From:'],
          status: 'UNVERIFIED',
        },
        {
          short: 'Limits',
          title: 'What it doesn’t solve',
          body: [
            'STIR/SHAKEN is required for many voice providers in the US and Canada, and similar schemes are coming elsewhere. But it only works when the call stays on SIP end to end, a B2BUA can strip the header, and a signature proves who passed the call on, not that the caller is honest.',
            'Signed identity is one strong signal among several, alongside analytics and traceback.',
          ],
          focus: 'passport',
          status: 'LABELLED',
        },
      ],
      outcomes: [
        'Why caller ID can be faked in SIP',
        'What a PASSporT and the Identity header contain',
        'What attestation levels A, B and C mean',
        'The limits of STIR/SHAKEN',
      ],
      refs: [RFC(8224, undefined, 'RFC 8224: SIP Identity'), RFC(8225, undefined, 'RFC 8225: PASSporT'), RFC(8588, undefined, 'RFC 8588: SHAKEN PASSporT extension')],
    },
    {
      slug: 'tls-and-srtp',
      title: 'Locking It Down: TLS and SRTP',
      summary: 'Plain SIP and RTP can be read by anyone on the path. Encrypt the signalling, then the voice.',
      minutes: 9,
      level: 'Advanced',
      view: 'scene',
      actors: [
        { id: 'alice', label: 'Alice', kind: 'phone', sub: '192.0.2.101', x: 10, y: 40 },
        { id: 'eve', label: 'Eavesdropper', kind: 'attacker', sub: 'on the path', x: 40, y: 10 },
        { id: 'proxy', label: 'Provider proxy', kind: 'proxy', sub: 'sip.provider.example:5061', x: 62, y: 40 },
        { id: 'bob', label: 'Bob', kind: 'phone', sub: '198.51.100.4', x: 90, y: 14 },
      ],
      messages: [
        { id: 'plain', from: 'alice', to: 'proxy', label: 'INVITE (plain UDP)', kind: 'request', raw: D_INVITE, note: 'Readable by anyone on the network path.' },
        { id: 'sniff', from: 'alice', to: 'eve', label: 'copy of SIP + RTP', kind: 'attack', raw: RTP_PACKET, note: 'Plain RTP can be reassembled into audio with common tools.' },
        {
          id: 'tls', from: 'alice', to: 'proxy', label: 'INVITE over TLS', kind: 'request',
          raw: sip(`INVITE sips:bob@biloxi.example.com SIP/2.0
            Via: SIP/2.0/TLS 192.0.2.101:5061;branch=z9hG4bKtls1
            Max-Forwards: 70
            To: Bob <sips:bob@biloxi.example.com>
            From: Alice <sips:alice@atlanta.example.com>;tag=t15
            Call-ID: tls-88a1@192.0.2.101
            CSeq: 1 INVITE
            Contact: <sips:alice@192.0.2.101:5061>
            Content-Type: application/sdp`, SRTP_SDP),
          note: 'Inside a TLS connection to port 5061. The eavesdropper sees only ciphertext.',
        },
        { id: 'srtp', from: 'alice', to: 'bob', label: 'SRTP audio', kind: 'media', note: 'Encrypted and authenticated with keys from a=crypto.' },
      ],
      steps: [
        {
          short: 'Clear',
          title: 'By default, everything is readable',
          body: [
            'Classic SIP runs over UDP port 5060 and RTP is plain too. Anyone on the path (a shared Wi-Fi network, a compromised router, a tapped link) can read who called whom and record the conversation.',
          ],
          reveal: ['plain'],
          status: 'PLAINTEXT',
        },
        {
          short: 'Listen',
          title: 'What an eavesdropper gets',
          body: [
            'From the SIP, the eavesdropper learns names, numbers, IP addresses and the software used. From the RTP, the audio itself: common network tools can turn captured G.711 packets back into a playable recording.',
            'Digest authentication doesn’t send passwords, but a captured exchange can be attacked offline if the password is weak. Another reason for long random passwords.',
          ],
          reveal: ['sniff'],
          highlight: ['eve'],
          status: 'EXPOSED',
        },
        {
          short: 'TLS',
          title: 'Encrypt signalling with TLS',
          body: [
            'SIP over TLS uses port 5061 and the transport `TLS` in Via. The phone checks the server’s certificate, just as a browser does for HTTPS. `sips:` URIs require TLS on every hop.',
            'TLS protects each hop, not end to end: every proxy decrypts and re-encrypts. You still trust your providers.',
          ],
          reveal: ['tls'],
          lines: ['INVITE ', 'Via', 'Contact'],
          status: 'TLS',
        },
        {
          short: 'SRTP',
          title: 'Encrypt the voice with SRTP',
          body: [
            'SRTP is RTP with encryption and an integrity check on every packet. In the SDP, `RTP/SAVP` asks for it, and `a=crypto` carries the key (SDES, RFC 4568).',
            'Because SDES puts the key in the SDP, it is only safe when the SIP is encrypted too. SRTP keys sent over plain SIP give no protection.',
          ],
          lines: ['m=', 'a=crypto'],
          status: 'SRTP',
        },
        {
          short: 'Media',
          title: 'Now the media is private',
          body: [
            'The eavesdropper can still see that packets flow between two addresses and roughly how big they are, but not what is said. Tampered packets fail the integrity check and are discarded.',
          ],
          reveal: ['srtp'],
          status: 'SECURE',
        },
        {
          short: 'DTLS',
          title: 'DTLS-SRTP: keys without trusting the SDP',
          body: [
            'A stronger option negotiates SRTP keys in the media path itself with DTLS, and only publishes a certificate fingerprint in the SDP (`a=fingerprint`). The keys never appear in signalling at all. WebRTC requires it, as the next chapter shows.',
          ],
          focus: 'tls',
        },
      ],
      outcomes: [
        'What plain SIP and RTP expose',
        'How SIP over TLS works and what it does not cover',
        'How SRTP is negotiated with SDES',
        'Why DTLS-SRTP is the stronger choice',
      ],
      refs: [RFC(3261, '26.2', 'RFC 3261 §26.2: Security mechanisms'), RFC(3711, undefined, 'RFC 3711: SRTP'), RFC(4568, undefined, 'RFC 4568: SDES'), RFC(5763, undefined, 'RFC 5763: DTLS-SRTP')],
    },
  ],
}
