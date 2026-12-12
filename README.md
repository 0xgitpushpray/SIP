# 180 Ringing

**A visual, step-through course on SIP, the Session Initiation Protocol.**

SIP sets up most of the world's internet phone calls: VoIP desk phones, softphones, contact centres, SIP trunks, WebRTC apps and VoLTE on your mobile. 180 Ringing shows how it works one message at a time. Each lesson is an animated diagram you step through, and every message can be opened to read its actual wire text.

**Live site:** https://0xgitpushpray.github.io/SIP/

## The course

21 lessons in 6 chapters, from "what happens when I dial" to reading real traces and spotting attacks:

| Chapter | Lessons |
|---|---|
| 1. First Call | What happens when you dial · SIP URIs · Requests and responses · Anatomy of a message |
| 2. Making a Call | REGISTER · The INVITE dance (the SIP trapezoid) · SDP offer/answer · BYE and CANCEL |
| 3. Through the Network | Proxies and the Via trail · Transactions and dialogs · Record-Route · B2BUAs and SBCs · Forking, redirects and failures |
| 4. Media & NAT | RTP · Why NAT breaks calls (one-way audio) · STUN, TURN and ICE |
| 5. Attack & Defense | Scanners and toll fraud · Caller ID spoofing and STIR/SHAKEN · TLS and SRTP |
| 6. SIP Today | SIP in the browser (WebRTC, SIP over WebSocket) · Trunks, carriers and VoLTE |

There are also **12 challenges**: pick the right answer, tap the faulty line in a message, or put a call flow in order.

## How it works

- **Step, don't scroll.** Use Back/Next or the `←` `→` keys. Each step changes one thing. `R` replays the animation.
- **Two views of one call.** A network map (phones, proxies, routers) and a ladder diagram, the way engineers draw call flows. Switch between them at any step; selecting a message in one highlights it in the other.
- **Real wire text.** The inspector shows each SIP, SDP, RTP or STUN message as it would look in a capture, with the lines that matter for the current step marked.
- **Progress is saved in your browser.** No account, no tracking, no backend.
- Light and dark themes, keyboard navigation, and reduced-motion support.

## About the examples

Messages follow RFC 3261 and related RFCs, and every lesson links to the sections it covers. Some messages are trimmed for readability; those are labelled as simplified. Examples use documentation IP ranges (RFC 5737), example domains (RFC 2606) and fictional phone numbers. The security chapter explains attacks so you can recognise and stop them. It is not an operational guide.

Spotted a mistake in a message or an explanation? Please open an issue.

## Run it locally

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev       # start the dev server
npm run build     # typecheck and build to dist/
npm run preview   # serve the built site
```

## Project layout

```
src/
  content/      lessons (one file per chapter) and challenges, plain TypeScript data
  components/   scene and ladder diagrams, split-flap display, wire-text renderer, icons
  pages/        home (departures board), lesson player, challenges
  styles.css    all styling and design tokens
```

To add a lesson, add an entry to a chapter file in `src/content/`. A lesson is a list of actors, a list of messages (with optional wire text), and a list of steps that reveal those messages.

## Deployment

Pushes to `main` build the site and publish it to GitHub Pages through `.github/workflows/deploy.yml`. The site is served from `/SIP/` (`base` in `vite.config.ts`); change that if you fork it under another name or use a custom domain.

## License

[MIT](LICENSE) · Built by [0xgitpushpray](https://github.com/0xgitpushpray)
