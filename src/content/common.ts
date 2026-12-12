import { block, sip } from './sip'

/*
 * Shared cast. Documentation address ranges only (RFC 5737, RFC 2606).
 * Alice is at atlanta.example.com, Bob at biloxi.example.com: the same
 * pair RFC 3261 uses in its examples.
 */

export const ALICE_IP = '192.0.2.101'
export const BOB_IP = '198.51.100.4'

export const SDP_OFFER = block(`
  v=0
  o=alice 2890844526 2890844526 IN IP4 192.0.2.101
  s=-
  c=IN IP4 192.0.2.101
  t=0 0
  m=audio 49170 RTP/AVP 0 8 96
  a=rtpmap:0 PCMU/8000
  a=rtpmap:8 PCMA/8000
  a=rtpmap:96 opus/48000/2
  a=sendrecv
`)

export const SDP_ANSWER = block(`
  v=0
  o=bob 2808844564 2808844564 IN IP4 198.51.100.4
  s=-
  c=IN IP4 198.51.100.4
  t=0 0
  m=audio 3456 RTP/AVP 0
  a=rtpmap:0 PCMU/8000
  a=sendrecv
`)

/* The direct, no-proxy call used in chapter 1. */

export const D_INVITE = sip(
  `INVITE sip:bob@biloxi.example.com SIP/2.0
   Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK776asdhds
   Max-Forwards: 70
   To: Bob <sip:bob@biloxi.example.com>
   From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
   Call-ID: a84b4c76e66710@192.0.2.101
   CSeq: 314159 INVITE
   Contact: <sip:alice@192.0.2.101:5060>
   Content-Type: application/sdp`,
  SDP_OFFER,
)

export const D_TRYING = sip(
  `SIP/2.0 100 Trying
   Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK776asdhds
   To: Bob <sip:bob@biloxi.example.com>
   From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
   Call-ID: a84b4c76e66710@192.0.2.101
   CSeq: 314159 INVITE`,
)

export const D_RINGING = sip(
  `SIP/2.0 180 Ringing
   Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK776asdhds
   To: Bob <sip:bob@biloxi.example.com>;tag=a6c85cf
   From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
   Call-ID: a84b4c76e66710@192.0.2.101
   CSeq: 314159 INVITE
   Contact: <sip:bob@198.51.100.4:5060>`,
)

export const D_OK = sip(
  `SIP/2.0 200 OK
   Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bK776asdhds
   To: Bob <sip:bob@biloxi.example.com>;tag=a6c85cf
   From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
   Call-ID: a84b4c76e66710@192.0.2.101
   CSeq: 314159 INVITE
   Contact: <sip:bob@198.51.100.4:5060>
   Content-Type: application/sdp`,
  SDP_ANSWER,
)

export const D_ACK = sip(
  `ACK sip:bob@198.51.100.4:5060 SIP/2.0
   Via: SIP/2.0/UDP 192.0.2.101:5060;branch=z9hG4bKnashds9
   Max-Forwards: 70
   To: Bob <sip:bob@biloxi.example.com>;tag=a6c85cf
   From: Alice <sip:alice@atlanta.example.com>;tag=1928301774
   Call-ID: a84b4c76e66710@192.0.2.101
   CSeq: 314159 ACK`,
)

export const D_BYE = sip(
  `BYE sip:alice@192.0.2.101:5060 SIP/2.0
   Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds10
   Max-Forwards: 70
   From: Bob <sip:bob@biloxi.example.com>;tag=a6c85cf
   To: Alice <sip:alice@atlanta.example.com>;tag=1928301774
   Call-ID: a84b4c76e66710@192.0.2.101
   CSeq: 231 BYE`,
)

export const D_BYE_OK = sip(
  `SIP/2.0 200 OK
   Via: SIP/2.0/UDP 198.51.100.4:5060;branch=z9hG4bKnashds10
   From: Bob <sip:bob@biloxi.example.com>;tag=a6c85cf
   To: Alice <sip:alice@atlanta.example.com>;tag=1928301774
   Call-ID: a84b4c76e66710@192.0.2.101
   CSeq: 231 BYE`,
)

export const RTP_PACKET = block(`
  RTP  192.0.2.101:49170 -> 198.51.100.4:3456  (UDP)
  Version: 2   Padding: 0   Extension: 0   CSRC count: 0
  Marker: 0    Payload type: 0 (PCMU, 8000 Hz)
  Sequence number: 4711
  Timestamp: 160320
  SSRC: 0x5ad3c2e1
  Payload: 160 bytes  (20 ms of G.711 audio)
`)
