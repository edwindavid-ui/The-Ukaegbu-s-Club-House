# Frontend quality research and repository provenance

Date: 2026-12-27

This document records the engineering principles used for the current UI correction pass. It distinguishes code actually sourced from the four user-forked repositories from techniques implemented locally.

## Research reviewed

| Area | Video / reference | Applied engineering principle |
|---|---|---|
| Numbered instructions and responsive layout | [Kevin Powell — responsive numbered list](https://prism.designed.org/videos/build-a-responsive-website-with-html-css-part-eight-numbered-list) | Use one numbering mechanism, a dedicated marker column, explicit gap, and responsive wrapping. Never combine browser list markers with a second visible number. |
| Readable typography | [Designbase — Typography for Readable Web Design](https://www.youtube.com/watch?v=lsje0JieKpI) | Maintain a clear type scale, line-height, letter-spacing, contrast and fluid sizing. Labels and descriptions should not be forced into one line. |
| Page transitions | [logicBase Labs — View Transition API Tutorial](https://www.youtube.com/watch?v=Fb-RNqiDoiw) and [Codegrid — Next JS Page Transitions](https://www.youtube.com/watch?v=hpt7SsZUCbs) | Prefer transform/opacity-based transitions, progressive feature detection, interruption-safe short durations, and a no-motion path. |
| 3D scenes | [Sara Vieira — Creating 3D Experiences with React](https://youtu.be/-kd6XK_XI9Y) and [React Three Fiber performance guidance](https://r3f.docs.pmnd.rs/next/advanced/scaling-performance) | Defer scene code until needed; cap pixel ratio and shadow cost on mobile; avoid expensive post-processing and large textures; provide a loading/fallback state. |
| Sound and game feedback | [dcode — Vibration API](https://www.youtube.com/watch?v=lNdniJ7BVJ0), [Web Audio API latency guidance](https://webaudioapi.com/book/Web_Audio_API_Boris_Smus_html/ch02.html), [MDN Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate) | Reuse a shared AudioContext, start/resume it after a user gesture, schedule short sounds precisely, treat vibration as optional progressive enhancement, and always pair it with visual feedback. |

## Four forked repositories: what they actually provide

| User fork | Real contribution | How it is used / limitation |
|---|---|---|
| `edwindavid-ui/lenis` (fork of darkroomengineering/lenis) | Smooth scrolling, scroll interpolation and scroll control. | Already used for eased scrolling and scroll-linked page movement. It is not a page-transition component library. |
| `edwindavid-ui/smooothy` (fork of vallafederico/smooothy) | Momentum-based draggable tracks. | Used for the featured horizontal topic rail. It is not a route-transition or 3D engine. |
| `GoodFellaStudio/annnimate-old` | An application starter/template, not a dedicated animation library. | Useful as a structural/reference repository; it does not provide a verified drop-in motion component for every requested effect. |
| `luminous8/maxibestof-mcp` / MaxiBestOf fork | Design discovery and palette/reference workflow. | Useful for palette exploration, not a runtime React component or animation package. |

Do not attribute native View Transitions, custom React Three Fiber scenes, CSS interactions, or locally written components to these repositories. Where no fork provides the requested primitive, implementation is labelled as local code informed by the research above.

## Current implementation facts

- Guided project steps now explicitly suppress the native ordered-list marker and use one dedicated visual number column. The outcome label and description are stacked to prevent text collision.
- The learning-guide mascot is a real inline SVG. A legacy CSS pseudo-element had added a second decorative dot/crescent behind it; the pseudo-element is suppressed when the SVG is present.
- Route navigation now uses the browser View Transitions API where supported and not reduced-motion, with Lenis continuing to handle scroll easing. Browsers without support use the normal route update.
- The heavy topic 3D scene is dynamically imported from the lesson visual experience, and mobile rendering caps DPR/antialiasing/shadow-map cost. This is a performance improvement, not proof that every topic now has a scientifically accurate bespoke model.
- Sound and haptic preferences already existed in the app. The game engine has separate game chimes and dispatches haptic events. The Vibration API is unsupported in iOS Safari, so an iPhone cannot be promised physical vibration; the app uses a visual tactile fallback there.
- Appearance settings now expose Warm Paper, Meadow and Lavender themes plus Classic, Soft Rounded and Minimal icon treatments.

## Not yet certified

- Every topic model has not been checked by a subject-matter reviewer for scientific accuracy.
- Actual hardware vibration cannot be verified on iOS Safari from browser automation.
- Voice response latency requires measurement against the deployed Gemini endpoint under representative mobile network conditions.
- Page-transition feel and visual themes still require manual review on real iPhone and Android devices.
