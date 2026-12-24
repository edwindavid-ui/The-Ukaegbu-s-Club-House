# The Ukaegbu’s Club House

A responsive, age-first learning world built with React, TypeScript and Vite. Learners choose an Explorer (ages 5–7) or Innovator (ages 9–12) pathway before entering the clubhouse.

## Current experience
- Separate age-banded explanations, examples, hands-on activities and retrieval questions for 15 encyclopedia topics.
- Multi-destination experience: My World, Encyclopedia, Explore & Make, Game Garden, Stories and Family Journal.
- Interactive water-cycle, orbit-speed and seed-growth models.
- Child-friendly science video discovery, with selected NASA / educational-channel resources.
- Chess rules and legal moves powered by `chess.js`.
- A local two-player Scrabble-style board with letter racks, tile placement, straight-line and connection checks, a compact practice dictionary, premium squares, turn scoring and undo.
- Browser-local learning progress; no child accounts and no visitor-facing AI assistant.

## Stack
- React + TypeScript + Vite
- Motion for React and CSS animation
- `chess.js` for chess legality
- Web Audio API and optional short vibration feedback
- Cloudflare Workers Static Assets serving the Vite `dist/` output

## Development
```sh
npm install
npm run dev
npm run build
npm run preview
```

## Cloudflare Workers Builds
Build command: `npm run build`  
Deploy command: `npx wrangler deploy`  
Wrangler serves the built `dist` directory. A successful Vite build must precede deployment.

## Curriculum and content status
The encyclopedia now provides two distinct age-level explanations for 15 starter topics. These are curriculum-informed learning materials, not a complete NERDC or England National Curriculum mapping. Each topic has an independently written explanation, practical activity, question, answer explanation and source note. A qualified teacher should review learning objectives, progression, reading level and factual coverage before the site is described as fully curriculum-aligned.

Future content packs should have a manifest with a semantic version, publication date, subject/age-band coverage and review status. Keep older packs available for review and use teacher-reviewed source notes. External resources currently include Britannica Kids, NASA Space Place, BBC Bitesize and National Geographic Kids.

## Games: important scope
- **Chess:** local two-player practice using the `chess.js` rules engine. The UI highlights legal destinations and supports standard legal moves, but there is no AI opponent, online multiplayer or saved match history yet.
- **Scrabble-style game:** local two-player play with a compact child-friendly practice dictionary. It is not official/tournament-complete Scrabble: dictionary coverage is limited, and challenge, exchange, pass, endgame/bingo handling and all official rules are not implemented. Treat it as a learning game prototype.
- The browser game logic is TypeScript. C++ is not necessary for these current games; it would add a WebAssembly build chain without a meaningful benefit at this stage.

## Media, accessibility and safeguarding
Images and videos load from external services. Check usage rights, embed availability, age suitability and safeguarding before commercial or public-school use. Videos do not autoplay. Add captions/transcripts and adult-review notes before treating the media library as complete. Respect `prefers-reduced-motion`; sound and vibration are optional enhancements and the experience must remain usable without them. Browser vibration may be unsupported on iOS.

## Privacy
Progress is saved in localStorage on the current browser/device only. It is not uploaded to a child profile or synchronised across devices. Clearing browser storage or switching devices will not transfer progress.
