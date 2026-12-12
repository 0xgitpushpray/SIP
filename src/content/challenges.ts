import type { Challenge } from '../types'
import { block } from './sip'
import { D_INVITE, SDP_ANSWER } from './common'

export const challenges: Challenge[] = [
  {
    id: 'ringing-code',
    kind: 'choice',
    title: 'Which reply means ringing?',
    prompt: 'Bob’s phone has started ringing. Which response does it send back to Alice?',
    options: ['100 Trying', '180 Ringing', '200 OK', '183 Session Progress'],
    answer: 1,
    explain: '180 Ringing tells the caller the far phone is alerting. 100 Trying only means the next hop received the request; 183 is used when early media flows instead.',
    lesson: 'what-happens-when-you-dial',
  },
  {
    id: 'order-basic',
    kind: 'order',
    title: 'Put the basic call in order',
    prompt: 'Tap the messages in the order they travel in a simple answered call.',
    items: ['INVITE', '100 Trying', '180 Ringing', '200 OK', 'ACK'],
    explain: 'INVITE, then provisional 100 and 180, then the final 200 OK, and the caller’s ACK completes the three-way handshake.',
    lesson: 'the-invite-dance',
  },
  {
    id: 'audio-line',
    kind: 'spot',
    title: 'Where should audio go?',
    prompt: 'This is the SDP in Bob’s 200 OK. Tap the line that tells Alice which IP address to send audio to.',
    raw: SDP_ANSWER,
    answer: 3,
    explain: 'The c= line carries the connection address. The port is in the m= line.',
    lesson: 'sdp-offer-answer',
  },
  {
    id: 'same-call',
    kind: 'spot',
    title: 'Same call or not?',
    prompt: 'Tap the header that every message in this call repeats exactly, and that tools group traces by.',
    raw: D_INVITE.split('\n').slice(0, 9).join('\n'),
    answer: 5,
    explain: 'Call-ID is identical in every message of the call. Together with the From and To tags it identifies the dialog.',
    lesson: 'anatomy-of-a-message',
  },
  {
    id: 'one-way',
    kind: 'choice',
    title: 'Diagnose the one-way audio',
    prompt: 'Calls connect fine, Bob hears Alice, but Alice hears nothing. Alice’s INVITE contains this line. What is the most likely cause?',
    raw: 'c=IN IP4 192.168.1.20',
    options: [
      'Bob’s phone doesn’t support the codec',
      'Alice advertised a private address, so Bob’s audio can’t reach her',
      'The registrar shortened Alice’s Expires value',
      'The proxy removed the Record-Route header',
    ],
    answer: 1,
    explain: '192.168.x.x is private. Bob sends RTP there and it is lost on the internet. Latching at an SBC, or ICE, fixes it.',
    lesson: 'why-nat-breaks-calls',
  },
  {
    id: 'via-pop',
    kind: 'spot',
    title: 'Which Via goes first?',
    prompt: 'The atlanta proxy (ss1) receives this 180 Ringing. Tap the line it removes before forwarding.',
    raw: block(`
      SIP/2.0 180 Ringing
      Via: SIP/2.0/UDP ss1.atlanta.example.com:5060;branch=z9hG4bK2d4790.1
      Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK74bf9
      To: Bob <sip:bob@biloxi.example.com>;tag=314159
      From: Alice <sip:alice@atlanta.example.com>;tag=9fxced76sl
      Call-ID: 3848276298220188511@atlanta.example.com
      CSeq: 1 INVITE
    `),
    answer: 1,
    explain: 'Each proxy checks the top Via is its own, removes it, and sends the response to the address in the next one: here Alice’s phone.',
    lesson: 'proxies-and-the-via-trail',
  },
  {
    id: 'after-cancel',
    kind: 'choice',
    title: 'What ends a cancelled INVITE?',
    prompt: 'Alice sends CANCEL while Bob’s phone is ringing. Which final response does the INVITE itself receive?',
    options: ['200 OK', '408 Request Timeout', '487 Request Terminated', '603 Decline'],
    answer: 2,
    explain: 'The CANCEL gets its own 200 OK, and the INVITE ends with 487 Request Terminated, which is then ACKed.',
    lesson: 'bye-and-cancel',
  },
  {
    id: 'ack-transaction',
    kind: 'choice',
    title: 'The ACK after a 200 OK',
    prompt: 'How does the ACK for a 2xx response relate to the INVITE transaction?',
    options: [
      'It is part of the INVITE transaction and reuses its branch',
      'It is a separate transaction with a new branch, sent end to end',
      'It is only sent when using TCP',
      'Proxies generate it on the caller’s behalf',
    ],
    answer: 1,
    explain: 'A 2xx ends the INVITE transaction, so the ACK is a new request with a new branch. Only ACKs for failures stay inside the INVITE transaction.',
    lesson: 'transactions-and-dialogs',
  },
  {
    id: 'brute-force',
    kind: 'choice',
    title: 'Read the log',
    prompt: 'Your PBX log shows 40,000 failed REGISTER attempts for extension 103 from one address overnight. What is happening, and what helps most right now?',
    raw: block(`
      02:14:07  REGISTER 103  auth failed (403)  from 203.0.113.66
      02:14:07  REGISTER 103  auth failed (403)  from 203.0.113.66
      02:14:08  REGISTER 103  auth failed (403)  from 203.0.113.66
    `),
    options: [
      'A phone with a bad clock; resync NTP',
      'Password guessing; block the source, rate-limit failures, and set a long random password',
      'A registrar bug; restart the PBX',
      'Normal re-registration; no action needed',
    ],
    answer: 1,
    explain: 'High-volume failures from one source are password guessing, often the step before toll fraud. Block, rate-limit, and make the secret unguessable.',
    lesson: 'scanners-and-toll-fraud',
  },
  {
    id: 'attestation',
    kind: 'choice',
    title: 'Attestation A',
    prompt: 'In STIR/SHAKEN, what does attestation level A mean?',
    options: [
      'The call came from a gateway the carrier can’t vouch for',
      'The carrier knows the customer and that they may use the calling number',
      'The callee has verified the caller by voice',
      'The call is encrypted end to end',
    ],
    answer: 1,
    explain: 'A is full attestation. B means the customer is known but not their right to the number; C means the carrier is only passing the call on.',
    lesson: 'caller-id-and-stir-shaken',
  },
  {
    id: 'order-ice',
    kind: 'order',
    title: 'Put ICE in order',
    prompt: 'Tap the stages of ICE in the order they happen.',
    items: ['Gather candidates', 'Exchange candidates in SDP', 'Run connectivity checks', 'Nominate the best pair', 'Send media'],
    explain: 'Candidates are gathered (host, STUN, TURN), exchanged in the offer and answer, tested pair by pair, and the best working pair is nominated for media.',
    lesson: 'stun-turn-ice',
  },
  {
    id: 'sdes-plain',
    kind: 'choice',
    title: 'Keys in the open',
    prompt: 'A phone sends SRTP keys in an a=crypto line, but its SIP runs over plain UDP. What protection does the call’s audio have?',
    options: [
      'Full protection; SRTP is always secure',
      'Effectively none against an eavesdropper who can read the SIP',
      'Protection only for the first minute',
      'Protection only if the codec is Opus',
    ],
    answer: 1,
    explain: 'SDES puts the key in the SDP. Anyone who can read the signalling can read the key, so SDES needs TLS. DTLS-SRTP avoids the problem.',
    lesson: 'tls-and-srtp',
  },
]
