# Engineering research and four-repository implementation map

Date: 27 December 2026
Repository: edwindavid-ui/The-Ukaegbu-s-Club-House

## Engineering talks and tutorials reviewed

1. **ReactNext 2025 — Alex Sokol, “No More Flash Cuts: Animating Between Pages”**
   - https://www.youtube.com/watch?v=EQWoDjYdhpM
   - Key takeaway: the View Transitions API can make SPA route changes feel continuous, but React updates must be captured at the correct time. Keep transitions short, respect reduced motion, and avoid adding a second animation framework just for route changes.
   - Application: App.navigate() already wraps route state changes in document.startViewTransition() where supported. The new styling adds a quiet cross-fade/settle; Lenis remains responsible for scroll easing.

2. **Codegrid — “Next JS Page Transitions (View Transition API Makes It TOO EASY)”**
   - https://www.youtube.com/watch?v=hpt7SsZUCbs
   - Key takeaway: coordinate View Transitions with navigation and use Lenis for scroll feel rather than confusing scroll interpolation with route transitions.
   - Application: retain native browser route snapshots and Lenis scroll reset; avoid a full-screen wipe or heavy route-animation dependency.

3. **Paul Henschel / ReactEurope — “Bringing WebGL to React”**
   - https://youtu.be/YyqBdN71nFs
   - Key takeaway: React Three Fiber supports declarative WebGL scenes; frame-time discipline, device-aware rendering and careful DOM/WebGL composition matter.
   - Application: preserve lazy-loaded topic scenes, on-demand/static scene modes, capped DPR and low-power shadow settings. Accuracy still requires subject-matter review; a model mapping or caveat is not proof of scientific correctness.

4. **Wawa Sensei — React Three Fiber optimization**
   - https://wawasensei.dev/courses/react-three-fiber/lessons/optimization
   - Key takeaway: avoid unnecessary frame work and scale scene cost to the weakest supported device.
   - Application: keep non-animated topic scenes on demand, respect reduced motion, and profile physical-device frame time before increasing polygon count, shadows or post-processing.

## Four forked repositories: honest contribution map

- **edwindavid-ui/lenis** (fork of darkroomengineering/lenis): smooth native-scroll interpolation and scroll/scene synchronization. It is not a route-transition or animated-background template.
- **edwindavid-ui/smooothy** (fork of vallafederico/smooothy): momentum-driven horizontal topic/discovery rail. It is not a general page-transition system.
- **GoodFellaStudio/annnimate-old**: an Open SaaS/Wasp starter, not an animation component library. No unrelated starter architecture is transplanted into this app.
- **luminous8/maxibestof-mcp**: a reference/palette discovery MCP fork, not a source of production React components or runtime motion. Do not claim connected/Pro access unless authorized.

## Verification boundaries

- Production source already has a View Transitions API wrapper in App.navigate(), Lenis scroll easing, lazy-loaded React Three Fiber scenes, lesson-specific model routing and explanatory accuracy notes.
- The 44 lesson IDs having model mappings does not establish 44 bespoke, peer-reviewed models.
- CSS background motion is not proof of GPU performance on every device; verify on physical iPhone, Android and iPad hardware.
- Web Audio can provide sound on supported browsers after a user gesture. Physical vibration depends on device/browser support; iOS Safari does not expose the standard Vibration API consistently.
- YouTube research is guidance, not a substitute for testing the application.

## Selected implementation direction

- Route handoff: browser-native View Transitions (already invoked by App.navigate) with a short, accessible cross-fade and settle. Lenis remains responsible for scroll easing.
- Atmosphere: low-opacity CSS radial-gradient drift on the shared document background; no canvas, no continuous JavaScript loop, no pointer interception, and no motion under prefers-reduced-motion.
- 3D: keep Three.js/R3F deferred, interactive only where useful, and device-budgeted. Do not claim model realism/accuracy without source-backed geometry and subject review.
