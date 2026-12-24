# The Ukaegbu’s Club House

A child-friendly learning world built with React + TypeScript. It includes age-band selection, original field-guide lessons, a responsive visual world, external science media, chess learning and a Scrabble-inspired word activity.

## Stack
- React + TypeScript + Vite
- Motion for React (`motion/react`) for gesture-aware transitions and spring interactions
- `chess.js` for legal chess moves, checks, checkmate and draw rules
- Web Audio API and optional short vibration for direct feedback
- Cloudflare Workers Static Assets, serving the Vite `dist/` output

## Development
```sh
npm install
npm run dev
npm run build
npm run preview
```

## Cloudflare Workers Builds
Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. The Wrangler asset directory is `dist`, not the repository root. A successful Vite build must happen before Wrangler deploys.

## Learning material
Lesson explanations are independently written and structured as a sequence of ideas, a real-world activity, a retrieval question, and a source note. They are not copied from children's reference books. Add lessons to `src/content.ts` and provide a unique id, subject, explanatory steps, practical activity, question, answer explanation, image alt text and source attribution. For future curriculum packs, split content by age band and subject, add a manifest with a semantic version and publish date, and keep previous packs available for review.

The current lesson collection is a starter collection, not a complete primary-school curriculum. Before describing it as NERDC-aligned, map every lesson objective to the current official subject/grade strands and have a qualified teacher review it. Use age-appropriate reading levels, concrete examples for younger children, and more evidence-based reasoning for older learners.

## Games
- Chess uses `chess.js` as the rules engine. The board highlights legal destinations. The current UI is local two-player practice; it does not include an AI opponent, online play or saved matches.
- Word workshop is a Scrabble-inspired starter activity, not official Scrabble. It does not yet implement the complete licensed dictionary, cross-word scoring, premium squares, tile bag, challenge, pass, exchange or endgame rules. Do not present it as tournament-complete.
- No C++ is required for these browser games. The rules engine and UI run in TypeScript/JavaScript in the browser; C++ would add a WebAssembly toolchain without a meaningful benefit at this stage.

## Motion, sound and accessibility
Motion should explain transitions and respond to direct manipulation rather than decorate every element. Respect `prefers-reduced-motion`, keep animations interruptible, avoid autoplay audio/video, and pair sound/haptic cues with visible feedback. Browser vibration is optional and may be unsupported or restricted on iOS. The site must remain understandable with sound off and vibration unavailable.

## Media rights and child safety
Images and videos are loaded from external services; URLs, embed policies and licences can change. Check the licence/usage rights and safeguarding suitability of each asset before commercial publication. Videos are not autoplayed and should be watched with a grown-up. Provide captions/transcripts for all instructional video content before treating the media library as complete.

## Privacy
Progress is saved in localStorage on the current browser/device only. There are no child accounts, progress backend or visitor-facing AI. Clearing browser storage or switching devices will not transfer progress.
