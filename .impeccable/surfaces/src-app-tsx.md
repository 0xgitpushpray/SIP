---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["index.html"]
---

# Surface: 180 Ringing course (home board, lesson player, challenges)

Mode: Read. Visitor understands SIP by stepping through animated diagrams. Code-led build (no image generation available).

Audience/job: beginner-to-expert SIP learners stepping through lessons on a laptop (sometimes a phone). Content: ~20 lessons in 6 chapters + Challenges. Light and dark themes with a toggle, defaulting to OS. Scene for early chapters, ladder for later; both views render from the same message data.

Avoid: childish/gamified (no badges, confetti, cartoon overload); anything that resembles Well-Kept Secrets (beige ground, mono running text, isometric figures).

## Direction contract

THESIS: Every SIP call is a scheduled departure: endpoints and proxies are stations, messages run the line, responses flip onto the board. Refuses the docs-sidebar-plus-blue-accent course and the beige mono explainer.

OWN-WORLD: Printed-timetable signal yellow (#F5C400) owns the masthead and openers; board black (#15171C) carries the departure row and split-flap tiles; platform white reading ground. Condensed signage grotesque (Barlow Condensed) for frame type, Barlow for reading, Red Hat Mono only for SIP wire text. One line colour per chapter from a single token table; alarm red reserved for the security chapter and attack steps. Progress shown by ticket-punch holes, last position by a folded marker. Dark theme = night departure board.

STORY: Visitor sees the course as a departure board, boards a lesson, steps message by message, inspects real SIP text, and leaves able to read a trace.

FIRST VIEWPORT: Lesson page: yellow masthead (wordmark with flap "180", Lessons/Challenges, theme, GitHub). Under it a black departure row: platform (chapter), lesson title, duration, live split-flap STATUS tile. Left: route rail of stations. Centre: diagram stage with Scene/Ladder switch and the step route below. Right: reading column (step heading, body, Back/Next), message inspector, outcomes, RFC links. Home: hero line + full departures board of all lessons.

FORM: Departure Hall (rail wayfinding); grounded list position 6 of 7 by resonance; seed key 10659c9f. Signature interaction: split-flap STATUS tile flipping through the call state as you step, registered scene/ladder views of one call.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
