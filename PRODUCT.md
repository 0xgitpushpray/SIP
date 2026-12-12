# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript, built as a static single-page app and deployed to GitHub Pages by a GitHub Actions workflow. Must work under a repo sub-path (`/SIP/`) unless a custom domain is added later.

## Users

One audience on a single path: people who start knowing nothing about VoIP and want to reach working-engineer / security-practitioner understanding of SIP. Early chapters serve curious developers and students ("what actually happens when I dial?"); later chapters serve VoIP/telecom engineers (header-level call flows, NAT, trunking) and security people (attack surface, fraud, hardening). The visitor is reading and stepping through at their own pace, usually on a laptop, sometimes on a phone.

## Product Purpose

**180 Ringing** is a free visual course on the Session Initiation Protocol. Each lesson is an animated diagram the visitor steps through, one idea per step, with narrative text alongside. Success means a visitor can read a raw SIP trace, explain a call flow end to end, diagnose common failures (one-way audio, registration loops, 4xx/5xx responses), and reason about how SIP systems get attacked and defended.

## Positioning

Concept is inspired by Well-Kept Secrets (a step-through visual cryptography course), applied to SIP. RFCs and vendor docs explain SIP in prose and static ladder diagrams; 180 Ringing makes the ladder diagram itself the lesson: messages visibly travel between parties, headers change at each hop, and the visitor controls the pace. It must not copy Well-Kept Secrets' visual identity; only the format (chaptered course, stepped animated diagrams, progress) is shared.

## Operating Context

- Navigation: chaptered course in a sidebar, lesson pages with step-through (Back/Next, ←/→ keys, replay/pause), per-lesson "You'll learn" outcomes, progress saved locally in the browser (no accounts, no backend).
- Topic coverage (all four areas, ordered beginner → expert): Core SIP (messages, methods, responses, headers, transactions, dialogs, REGISTER, INVITE, proxies, B2BUAs, SDP offer/answer); Media & NAT (RTP/RTCP, codecs, NAT, STUN/TURN/ICE, SBCs, one-way audio); Security & attacks (digest auth, TLS/SRTP, toll fraud, scanning, registration hijack, DoS, caller-ID spoofing, STIR/SHAKEN); Modern ecosystem (WebRTC / SIP over WebSocket, IMS/VoLTE, SIP trunking, PSTN gateways).
- Sections in v1: **Learn** (the course) and **Challenges** (quizzes/puzzles, e.g. spot the broken header, predict the next response, diagnose one-way audio).

## Capabilities and Constraints

- v1 scope: ~20 lessons across ~5–6 chapters, each a full animated step-through. Structured so more chapters can be added later.
- English only in v1; all copy kept in data/content files (not hard-coded in components) so translations can be added later.
- Fully static: no server, no analytics requirement, no login. Progress in localStorage.
- Technical accuracy matters: message examples must be valid per RFC 3261 and related RFCs (3264, 3550, 8445, 7118, 8224/8225/8226, etc.), and lessons should link to the relevant RFC sections.
- Out of scope for v1: Sandbox, Case Files, reference/glossary section, multiple languages.
- Release plan: build in the private repo `0xgitpushpray/SIP`, then make it public, add README, and turn on GitHub Pages.

## Brand Commitments

- Name: **180 Ringing**.
- Credits: "Built by 0xgitpushpray" only; no inspiration credit line in the footer or README.
- License: MIT for the code.

## Evidence on Hand

None yet: no existing content, assets, logos, testimonials or usage data. Do not make up user counts, endorsements or quotes. Real-world incidents may be mentioned in lessons only if they're accurate and sourced.

## Product Principles

1. The diagram is the lesson: every concept is shown moving, not only described.
2. One idea per step: never make a visitor take in two changes at once.
3. Real wire format: show genuine SIP/SDP text the visitor will meet in actual traces, simplified only where marked.
4. Beginner to expert without dead ends: each chapter assumes only earlier chapters.
5. Defender's eye: security material explains attacks so they can be recognized and stopped, never as an operational playbook.

## Accessibility & Inclusion

Target WCAG 2.2 AA. Step-through fully keyboard-operable; animations respect `prefers-reduced-motion` with a static per-step state; diagram content also available as text (the step narrative and message text) for screen readers.
