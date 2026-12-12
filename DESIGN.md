---
name: 180 Ringing
description: A visual course on SIP, set as a departure hall where every call is a scheduled departure.
colors:
  yellow: "#f5c400"
  yellow-deep: "#d9ad00"
  yellow-hover-night: "#ffd21f"
  on-yellow: "#17140a"
  on-yellow-soft: "#4a3f12"
  board: "#15171c"
  board-2: "#1e2128"
  board-tile: "#262a32"
  board-ink: "#f2efe6"
  board-dim: "#a7abb4"
  board-rule: "#343842"
  ground: "#eeeeea"
  panel: "#ffffff"
  panel-2: "#f6f6f3"
  ink: "#16181d"
  ink-2: "#3f444e"
  ink-3: "#5d636e"
  rule: "#d6d7d2"
  rule-strong: "#b9bbb4"
  focus: "#1f5fd1"
  line-c1: "#2b5fa8"
  line-c2: "#1b7f46"
  line-c3: "#7347ad"
  line-c4: "#0b7d87"
  line-c5: "#c8202a"
  line-c6: "#c75a0a"
  alarm: "#c8202a"
  wire-bg: "#f6f6f3"
  wire-ink: "#1d2027"
  wire-head: "#2b5fa8"
  wire-start: "#16181d"
  wire-sdp: "#7347ad"
  wire-mark: "rgba(245, 196, 0, 0.32)"
  board-night: "#0a0b0d"
  board-2-night: "#121418"
  board-tile-night: "#1c1f25"
  ground-night: "#0d0e11"
  panel-night: "#15171b"
  panel-2-night: "#1b1d22"
  ink-night: "#ecebe6"
  ink-2-night: "#c4c6cc"
  ink-3-night: "#9da2ac"
  rule-night: "#2a2d34"
  rule-strong-night: "#3b3f48"
  focus-night: "#7fb0ff"
  line-c1-night: "#6f9be6"
  line-c2-night: "#46c27c"
  line-c3-night: "#ad8ae8"
  line-c4-night: "#38bcc6"
  line-c5-night: "#f0545b"
  line-c6-night: "#ff8f3f"
  alarm-night: "#f0545b"
  wire-bg-night: "#101216"
  wire-ink-night: "#dcdde2"
  wire-head-night: "#8fb4f0"
  wire-start-night: "#ffffff"
  wire-sdp-night: "#c3a6f0"
  wire-mark-night: "rgba(245, 196, 0, 0.2)"
typography:
  display:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(44px, 6.4vw, 92px)"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(32px, 3.4vw, 46px)"
    fontWeight: 700
    lineHeight: 1
  title-departure:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(24px, 2.4vw, 34px)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "0.002em"
  title:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "29px"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "0.002em"
  frame-ui:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.02em"
  label:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.12em"
  flap:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "\"tnum\" 1"
  body:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body-small:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  wire:
    fontFamily: "'Red Hat Mono', ui-monospace, 'Cascadia Mono', monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  hairline: "3px"
  token: "4px"
  sign: "5px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  full: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "26px"
  gutter: "clamp(20px, 5vw, 64px)"
  section: "clamp(36px, 5vw, 64px)"
  masthead: "60px"
  rail: "268px"
components:
  masthead:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-yellow}"
    height: "60px"
    padding: "0 20px"
  masthead-night:
    backgroundColor: "{colors.board-night}"
    textColor: "{colors.board-ink}"
  departure-row:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink}"
    padding: "12px 20px"
  platform-sign:
    textColor: "{colors.panel}"
    rounded: "{rounded.sign}"
    typography: "{typography.title-departure}"
    height: "38px"
    padding: "0 8px"
  flap-cell:
    backgroundColor: "{colors.board-tile}"
    textColor: "{colors.yellow}"
    typography: "{typography.flap}"
    width: "0.78em"
    height: "1.28em"
  button-go:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink}"
    typography: "{typography.frame-ui}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 18px"
  button-go-hover:
    backgroundColor: "{colors.board-2}"
  button-go-night:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-yellow}"
  button-go-night-hover:
    backgroundColor: "{colors.yellow-hover-night}"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.frame-ui}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 18px"
  button-secondary-hover:
    backgroundColor: "{colors.panel-2}"
  segment-active:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink}"
    rounded: "{rounded.sm}"
    padding: "5px 14px"
  step-knob-current:
    backgroundColor: "{colors.board}"
    textColor: "{colors.yellow}"
    rounded: "{rounded.full}"
    size: "28px"
  wire-block:
    backgroundColor: "{colors.wire-bg}"
    textColor: "{colors.wire-ink}"
    typography: "{typography.wire}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  ticket-top:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-yellow}"
    padding: "14px 24px"
  ticket:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.xl}"
  choice:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "48px"
    padding: "10px 14px"
  choice-right:
    backgroundColor: "{colors.line-c2}"
    textColor: "{colors.panel}"
  chip-picked:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 14px"
---

# Design System: 180 Ringing

## Overview

**Creative North Star: "Departure Hall"**

Every SIP call is a scheduled departure. Endpoints and proxies are stations, messages run the line, and responses flip onto the board. The system is built from two printed-transit materials and one calm reading surface: printed-timetable signal yellow owns the frame (masthead, hero, ticket headers), departure-board black carries the departure row, the split-flap tiles and every active state, and a pale platform-white ground holds the diagram and the reading column. Rail wayfinding supplies the rest of the grammar: platform numbers, one line colour per chapter, route maps with stations, ticket punches for what is done.

Density is that of a working station concourse rather than a brochure. The lesson page is a fixed-height three-column hall (route rail, diagram stage, reading column) that never scrolls as a page on desktop; each column scrolls inside itself. Type is split by job: a condensed signage grotesque for anything that frames or labels, a humanist grotesque for reading, and a monospace face only for text that actually crosses the wire.

The dark theme is the same hall at night: the yellow masthead becomes a board-black bar with a yellow keyline, the ground drops to near-black, line colours lift to brighter night variants, and yellow migrates onto the primary action. The system refuses the docs-sidebar-plus-blue-accent course look and the beige-ground, mono-running-text explainer.

**Key Characteristics:**
- Two frame materials (signal yellow, board black) around a neutral reading ground.
- One line colour per chapter, applied through a single `--line` variable per page.
- Split-flap tiles as the live call-state display, flipping as the visitor steps.
- Route rail with ticket-punch progress and a folded marker for the last stop visited.
- Scene and ladder diagrams drawn from the same message data, sharing one stroke and colour grammar.
- Monospace reserved for real SIP and SDP text.
- Light by default from the OS, with a full night-board dark theme behind a toggle.

## Colors

A two-material transit palette: signal yellow and board black frame the hall, a cool off-white ground carries reading, and six chapter line colours plus one alarm red do all the semantic work.

### Primary
- **Signal Yellow** (`yellow`): the printed-timetable yellow. Masthead and hero background in light theme, the wordmark flap digits, split-flap characters, the current stop dot, the travelling message token, the ticket header strip, text selection, and the hover colour of a departures-board destination. In dark theme it becomes the primary-action fill, the active pill fill, the current step knob and the masthead keyline.
- **Yellow Deep** (`yellow-deep`): the masthead's 1px bottom edge in light theme. Nowhere else.
- **On Yellow / On Yellow Soft** (`on-yellow`, `on-yellow-soft`): ink for anything sitting on yellow; the soft variant for inactive masthead nav, the progress count and the hero lede.

### Secondary
- **Board Black** (`board`): the departure row, the departures board, the hero call-status card, the primary "go" button in light theme, the pressed Scene/Ladder segment, the current step knob, active diagram pills, picked order chips and the skip link.
- **Board Surfaces** (`board-2`, `board-tile`, `board-rule`): raised rows and table heads on the board, split-flap tile faces, and hairline dividers on board black.
- **Board Ink / Board Dim** (`board-ink`, `board-dim`): primary and secondary text on board black; board-dim for field labels, meta values and the lesson sub-line.

### Tertiary: the chapter line table
One line colour per chapter, defined once and exposed as `--c1` to `--c6`. A page sets `--line` to its chapter's token and every chapter-scoped mark reads it.

| Chapter | Name | Light | Night |
|---|---|---|---|
| 1 | First Call | `line-c1` blue | `line-c1-night` |
| 2 | Making a Call | `line-c2` green | `line-c2-night` |
| 3 | Through the Network | `line-c3` violet | `line-c3-night` |
| 4 | Media & NAT | `line-c4` teal | `line-c4-night` |
| 5 | Attack & Defense | `line-c5` alarm red | `line-c5-night` |
| 6 | SIP Today | `line-c6` signal orange | `line-c6-night` |

- **Alarm Red** (`alarm`, `alarm-night`): identical to chapter 5's line. Attacker stations, attack tracks, attack rungs and labels, attack pills, the red message token and the "attack" legend swatch.
- **Focus Blue** (`focus`, `focus-night`): the 2px focus outline (offset 2px) and the focus stroke on diagram pills and rungs. Never decorative.

### Neutral
- **Platform Ground** (`ground`): page background and the diagram stage surround.
- **Panel White / Panel Tint** (`panel`, `panel-2`): the reading column, diagram canvas, tickets and buttons; the tint for the route rail, challenge list, inline code and kbd.
- **Ink Ramp** (`ink`, `ink-2`, `ink-3`): headings and station strokes; body copy and response rungs; meta text, info and lost traffic, wrong-answer strike-through.
- **Rules** (`rule`, `rule-strong`): 1px column dividers and unpassed step route; stronger rule for button borders, kbd, lifelines and unpassed knobs.
- **Wire Set** (`wire-bg`, `wire-ink`, `wire-start`, `wire-head`, `wire-sdp`, `wire-mark`): message text block background and ink; bold start line; header names in blue; SDP keys in violet; a translucent yellow band behind lines the step is pointing at.

### Named Rules
**The Two Materials Rule.** Frame surfaces are signal yellow or board black; reading surfaces are ground and panel. Yellow carries at most a display line and a short lede (the home hero); lesson text, inspector and ticket bodies always sit on panel, and yellow is never a text colour on white.

**The One Line Per Chapter Rule.** Every chapter-scoped mark (platform sign, rail line and stop rings, step route, scene tracks, media rungs, outcome dots, the reading progress bar) reads `--line`, set once per page from the chapter token. A component never names a chapter hue directly.

**The Alarm Rule.** Alarm red belongs to the Attack & Defense chapter and to attack-kind messages only. Wrong answers, errors and emphasis never turn red: a wrong choice is struck through in ink-3, a right one fills with chapter-2 green.

**The Night Board Rule.** In dark theme the yellow frame becomes board black with a 3px yellow keyline, and yellow moves onto the primary action, active pills and the current step knob. Line colours switch to their night variants; nothing else changes role.

## Typography

**Display Font:** Barlow Condensed (with Arial Narrow, sans-serif), weights 600 and 700
**Body Font:** Barlow (with system-ui, sans-serif), weights 400, 500, 600
**Label/Mono Font:** Red Hat Mono (with ui-monospace, Cascadia Mono, monospace), weights 400, 500, 700

All three are self-hosted through @fontsource; nothing loads from a font CDN.

**Character:** Barlow Condensed is station signage: tall, narrow, legible at distance, and it packs a long lesson title into a departure row. Barlow is its wider sibling, so reading text shares the signage DNA without the compression. Red Hat Mono appears only where the visitor is looking at what a SIP device would actually send.

### Hierarchy
- **Display** (700, clamp 44–92px, 0.96): the home hero line only.
- **Headline** (700, clamp 32–46px, 1): section heads on home ("Departures"); the challenge list heading at 34px and the 404 line at 54px follow the same setting.
- **Title, departure** (600, clamp 24–34px, 1.08): the lesson or challenge title inside the black departure row.
- **Title** (600, 29px, 1.12; 25px under 900px): the step heading in the reading column. Ticket headings use 700 at 32px.
- **Frame UI** (600, 15–18px, 0.02–0.04em): buttons, masthead nav (18px), segmented switch and text buttons (15px, uppercase on the switch), rail stop titles (700, 17px), board destinations (21px), diagram station and pill labels (16–19px).
- **Label** (600, 12–15px, 0.08–0.12em tracking, uppercase): field labels attached to data only: Platform, Call status, Route, board column heads, Time/Stops/Level meta, status chips.
- **Body** (400, 17px, 1.6; 16.5px under 900px): reading-column paragraphs capped at 68ch; hero lede 18–21px at 54ch; secondary copy 14–15px at 1.4.
- **Wire** (400, 12.5px, 1.6): message inspector and challenge wire blocks; start line 700, header names and SDP keys 500. Station addresses under diagram plates use it at 10.5–12.5px. Inline `code` sets it at 0.86em.
- **Flap** (700, 18–48px by context): split-flap tiles; 22px in the departure row, 18px on phones, clamp 30–48px on the hero card.

### Named Rules
**The Wire Text Rule.** Red Hat Mono is used only for text that crosses or addresses the wire: SIP and SDP message blocks, inline protocol tokens, station addresses. UI labels, keyboard hints and prose are never monospace.

**The Signage Rule.** Everything that frames, labels or counts is Barlow Condensed; everything read as a sentence is Barlow. Counts, durations, step numbers and platform numerals use tabular figures.

**The Field Label Rule.** Uppercase tracked labels name a value that sits directly beside or below them (Platform 1, Call status, Time 8 min). They are never placed above a heading as a decorative introducer.

## Layout

**Lesson hall (desktop, over 1240px).** A sticky 60px masthead, then the black departure row (platform sign, title and sub-line, Time/Stops/Level meta, split-flap call status), then a three-column grid filling the remaining viewport height (minimum 560px): route rail at 268px, a fluid diagram stage, and a reading column of 380–460px. The page does not scroll; the rail and reading column scroll internally. The stage stacks the Scene/Ladder switch and Replay, the canvas, the legend and the step route.

**Home.** Yellow hero (dark: board) with a two-column grid capped at 1240px: display line, lede and actions on the left, the board-black call-status card on the right, aligned to the bottom. Below, sections capped at 1240px with gutter clamp(20px, 5vw, 64px) and vertical padding clamp(36px, 5vw, 64px): the full departures board, then a three-column "how it works" strip under a 4px ink rule.

**Challenges.** Departure row, then a 320px challenge list beside a centred ticket column capped at 820px.

**Spacing rhythm.** Small steps of 4, 8, 12, 18 and 26px. Column padding is 18px in the rail and stage, 26px in the reading column (18px on phones). Gaps inside the frame run 10–28px.

**Responsive.**
- At 1240px and below the route rail leaves the grid and becomes a left drawer (min(320px, 86vw)) behind a scrim, opened from a masthead menu button; the lesson becomes stage plus reading column (360–420px).
- At 900px and below the masthead shrinks to 56px and hides the progress count; the departure row wraps to platform plus title with meta and status on their own lines; the lesson becomes a single scrolling column in phone reading order: switch, diagram (46vh, minimum 300px), step text, step route (horizontally scrollable, 62px minimum per stop), legend, inspector, outcomes and references. Back/Next pin to the bottom edge with safe-area padding. The home hero and "how" strip collapse to one column; the board drops the number and level columns; the challenge list becomes a horizontal strip of numbered holes.
- At 600px and below the board drops its header row and each lesson row becomes a two- or three-cell grid.
- At 520px and below the wordmark keeps only its three flap tiles.

### Named Rules
**The Fixed Hall Rule.** On desktop the lesson never scrolls as a page; the diagram stays in view while the visitor steps, and only the rail and reading column scroll.

**The Phone Order Rule.** On a phone the step text sits directly under the diagram, before the step route and the inspector, so the visitor reads what just moved without scrolling past controls.

## Elevation & Depth

Mostly flat. Columns, rows and panels are separated by 1px rules and by the two-material contrast of yellow and black against the ground. A single ambient shadow token lifts the few surfaces that stand on the ground as objects: the diagram canvas, the departures board, the challenge ticket and the open rail drawer.

### Shadow Vocabulary
- **Ambient lift** (`--shadow`; light `0 1px 2px rgba(20,22,28,0.06), 0 6px 18px -8px rgba(20,22,28,0.18)`, dark `0 1px 2px rgba(0,0,0,0.4), 0 8px 24px -10px rgba(0,0,0,0.6)`): canvas, board, ticket, drawer.
- **Hero card drop** (`0 20px 40px -24px rgba(0,0,0,0.55)`): the call-status card on the yellow hero only.
- **Flap bevel** (`inset 0 -1px 0 rgba(255,255,255,0.04), inset 0 1px 0 rgba(0,0,0,0.5)`): split-flap tile faces, with a 1px dark hinge line across the middle.
- **Pinned bar** (`0 -8px 24px -16px rgba(0,0,0,0.4)`): the phone Back/Next bar.

### Named Rules
**The Flat Concourse Rule.** Surfaces are flat by default. Only objects that sit on the ground (canvas, board, ticket, drawer) get the ambient lift; nothing gains a shadow on hover.

## Shapes

Soft-cornered signage rather than pills or sharp print. Small tokens take 3–4px corners (flap tiles, code, kbd, mini platform plates), platform signs 5px, controls and wire blocks 8px, the canvas and hero card 10px, the board and tickets 12px. Circles are reserved for route semantics: rail stops, step knobs, outcome dots, ticket holes and the message token.

**Progress marks.** A finished rail stop is a ticket punch: the ring fills with the line colour and a smaller hole shows the rail tint through it, with a faint inset shadow. The current stop is a yellow disc in a board-black ring (night: board disc in a yellow ring). The last stop visited carries a folded yellow flag, a 12 by 16px rectangle with a V notch cut from its foot. Challenges use the same language: an unsolved hole is a dashed ring, a solved hole a punched ink ring, a missed one a plain ink-3 ring. Home board status chips use a 14px punch.

### Named Rules
**The Punch And Flag Rule.** Progress is shown only by punched holes and the folded flag. No badges, points, stars or confetti.

## Components

### Masthead
Signal-yellow bar, 60px, sticky. Wordmark: three board-black flap tiles reading "180" in yellow (19 by 28px, hinge line across the middle) followed by "Ringing" in Barlow Condensed 700 at 25px. Nav links are Barlow Condensed 600 at 18px in on-yellow-soft; the current page goes full on-yellow with a 4px bar of current colour on the bottom edge. Right side: "n / 21 arrived" count, then 38px icon buttons (theme, GitHub, and the rail menu below 1240px) with a 1px translucent border. Night: board black with a 3px yellow bottom keyline, current link in yellow.

### Departure Row
The black band under the masthead on lesson and challenge pages. Platform sign in the chapter line colour (5px corners, 38px high, Barlow Condensed 700 26px, white numeral) under a "Platform" field label; the title in the departure title setting with a board-dim sub-line (chapter, lesson position, summary at 80ch); meta values as label over a 20px board-ink value; and the split-flap status on the right.

### Split-Flap Tile
The signature component. A row of board-tile cells (0.78em by 1.28em, 0.12em corners, inset bevel, a dark hinge line across the middle) carrying yellow Barlow Condensed 700 capitals. When the text changes, each cell riffles through up to five to seven characters of the drum (space, A–Z, 0–9, hyphen, slash, multiplication sign), 72ms per flip, staggered 34ms per cell from the left; each flip squashes the glyph vertically over 70ms. The lesson status uses 13 cells and flips through the call state as the visitor steps (for example 180 RINGING, 200 OK, SIGNED). It also shows challenge score and the 404 notice. Under reduced motion it jumps straight to the final text. Announced as one accessible string.

### Route Rail
The chapter map. Each chapter opens with a 24 by 22px platform plate in its line colour, the chapter name in 700 at 17px and a done/total count. Stops hang on a 5px vertical line in the chapter colour with 21px ring stops (4px border); hover tints the row with 7% of the line colour, the current lesson row with 12% and 600 weight. Progress marks as described in Shapes.

### Step Route
A horizontal route under the diagram: 28px numbered knobs on a 4px track. Passed track and knob rings take the line colour; the current knob fills board black with a yellow numeral and scales to 1.12 (night: yellow fill, board numeral); the track into the current stop is split half line, half rule. Short step names below in 13px frame type, ellipsed.

### Reading Column and Buttons
Panel-white column: a position line (step n of m with a 3px progress bar in the line colour), the step heading in the title setting, body paragraphs at 68ch, then Back and Next. Buttons are 44px high with 8px corners and Barlow Condensed 600 at 17px. The "go" button (Next, Continue) fills the remaining width in board black with board-ink text and a yellow arrow; hover lifts to board-2; pressing nudges it down 1px. Night: yellow fill, on-yellow text and arrow. The secondary button is panel white with a rule-strong border, tinting to panel-2 on hover. Disabled buttons drop to 45% opacity. Below the buttons, kbd hints (Barlow 12px, 2px bottom border). Sections below (inspector, "You'll learn" outcomes with line-colour dots that fill when done, RFC links) are separated by 1px rules with uppercase 700 17px headings.

### Message Inspector (Wire Text)
Heading (message name), route line (from → to) and a one-line note, then the wire block: wire-bg, 1px rule border, 8px corners, Red Hat Mono 12.5/1.6, hanging indent of 2ch so wrapped header values align under their value. Start line bold in wire-start; header names in wire-head; SDP keys in wire-sdp; lines the current step refers to sit on the translucent yellow wire-mark band. Long values wrap anywhere rather than scroll.

### Scene Diagram
A route map on a dot grid (1.3px dots in rule colour). Stations are rounded square plates (64px, 12px corners; 46px and 9px under 620px canvas width) with a 2px ink stroke, an inline SVG device icon, a Barlow Condensed 700 label and a monospace address below. Highlighted stations take a 3.5px line-colour stroke; dimmed stations drop to 35%; attacker stations stroke and icon in alarm red. Tracks are 6px round-capped lines on a 12px panel-coloured casing: signalling in the line colour, media dotted (2/12), other traffic thin dotted ink-3, lost traffic dashed ink-3 ending in an X, attack in alarm red; parallel tracks between the same pair offset 36px apart. Messages ride as 6px-cornered label pills (panel fill, 1.5px ink stroke, 16px frame type); the active pill fills board black with yellow text (night: yellow with on-yellow). A yellow token with a board stroke travels the track for each new message; attack tokens are alarm red.

### Ladder Diagram
The same messages as a sequence diagram. Lane heads reuse the station plate (48px, 9px corners), label and address; lifelines are 2px dotted rule-strong. Each message is a 54px row with a step number at left: requests in 2.25px ink with a solid arrowhead, responses in ink-2, media as 4px dotted line-colour, info dotted ink-3, lost dashed ink-3, attack in alarm red. Self-messages loop back on their own lane. The active row sits on a translucent yellow band (night: dimmer band with a yellow hairline). New rows draw their line over 700ms, then fade in head, label and number. When the ladder is wider than the canvas its right edge fades out to signal horizontal scroll.

### Diagram Legend
A single line under the canvas: SIP signalling, media (RTP) dashed in the line colour, other traffic dotted, and an attack swatch shown only in alarm chapters.

### Departures Board (Home)
A board-black table with 12px corners and the ambient lift. Column heads in the label setting on board-2. Chapter rows carry a 30px platform sign, the chapter name in 700 at 20px and a Barlow subline. Lesson rows: number, destination (21px) with a 14px Barlow subline at 70ch, time, level and a status chip (done: dim with a punch; boarding: yellow; open: board-ink). Hovering a row lifts it to board-2 and turns the destination yellow.

### Segmented Switch (Scene / Ladder)
A panel-white tray (1px rule, 8px corners, 3px inset) holding uppercase frame-type buttons; the pressed option fills board black with board-ink text.

### Challenge Ticket
A panel-white ticket with 12px corners and the ambient lift: a yellow header strip carrying the ticket number in tracked uppercase (night: board black with a yellow keyline), a dashed perforation line, then the body with a 32px heading, a 19px prompt and the interaction. Choices are 48px rows with 8px corners and a lettered 28px tile; hover darkens the border to ink; a right answer takes a chapter-2 green border, 10% green tint and a filled green letter tile; a wrong one is struck through on panel-2. Order puzzles use 40px chips; picked chips turn board black with yellow numerals inside a dashed drop zone. Spot-the-line puzzles make each wire line a button with the wire-mark band on hover.

## Do's and Don'ts

### Do:
- **Do** set `--line` once per page from the chapter token (`var(--c1)` to `var(--c6)`) and let every chapter mark inherit it.
- **Do** keep the frame in two materials: signal yellow (`#f5c400`) or board black (`#15171c`), with reading on ground (`#eeeeea`) and panel (`#ffffff`).
- **Do** use the split-flap tile for live state that changes as the visitor steps, and keep its accessible label equal to the final text.
- **Do** show progress with punched holes and the folded yellow flag.
- **Do** draw scene and ladder from the same message data, with the same kind-to-stroke mapping (signalling, media dotted, info dotted, lost dashed, attack red).
- **Do** set real SIP and SDP text in Red Hat Mono with the wire colour set and the hanging indent.
- **Do** use the shared ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`) for state changes, 120–360ms for UI transitions, and give every animation a static end state under reduced motion.
- **Do** keep platform sign numerals at 3:1 or better against their line colour in both themes.

### Don't:
- **Don't** use alarm red (`#c8202a`) for wrong answers, errors, warnings or emphasis.
- **Don't** set prose, UI labels or keyboard hints in monospace.
- **Don't** use yellow as text on white, or as the ground for lesson text, the inspector or ticket bodies.
- **Don't** add badges, points, stars, streaks or confetti.
- **Don't** drift toward a beige ground with monospace running text, or toward a docs sidebar with a single blue accent.
- **Don't** place uppercase tracked labels above headings as introducers; a label always names an adjacent value.
- **Don't** add shadows to hover states or to flat panels; only the canvas, board, ticket and drawer lift.
