# 3D entry-scene tutorial research

## Playback and verification note

The following 20 video references were identified from the creators' tutorial pages and YouTube embeds, and their published summaries, implementation notes and linked technical resources were reviewed. The current tool environment cannot play and inspect full YouTube video playback, so this record does **not** claim that all 20 full videos were watched end-to-end. The implementation should be treated as informed by the accessible tutorial material, then validated by the project's own browser and device tests.

## Video references

1. [Build a 3D Book Slider Landing Page with Three.js & React](https://www.youtube.com/watch?v=b7a_Y1Ja6js) — book geometry, page-turn curves, hover/page interaction.
2. [6 Techniques to Make Any 3D Website Responsive](https://www.youtube.com/watch?v=lE16LkzA6fc) — responsive camera framing and mobile layout.
3. [Making a React Three Fiber Scene Look Better](https://www.youtube.com/watch?v=9dP5Vc84WgY) — material, light and scene polish.
4. [Custom Loading Screen with React Three Fiber](https://www.youtube.com/watch?v=L12wIvuZTOY) — loading and scene handoff.
5. [3D Table Configurator with React Three Fiber](https://www.youtube.com/watch?v=wW0XwNhrDFQ) — object interaction and product-scene controls.
6. [React Three Fiber Scroll Animations](https://www.youtube.com/watch?v=pXpckHDDNYo) — scroll-linked camera/object movement.
7. [3D Portfolio Projects Slider](https://www.youtube.com/watch?v=LooODvrYXzE) — 3D content transitions.
8. [3D Portfolio with Framer Motion Scroll Animations](https://www.youtube.com/watch?v=0e0J0mmvr1k) — DOM/3D choreography.
9. [3D Portfolio Scene Baking with Blender](https://www.youtube.com/watch?v=YkHqpqJgLKw) — baked lighting and lower runtime cost.
10. [3D Portfolio Avatar Animations](https://www.youtube.com/watch?v=pGMKIyALcK0) — character animation integration.
11. [Recreating the Atmos 3D Website — UI and Responsive](https://www.youtube.com/watch?v=GEHqDMSJFbI) — UI over 3D and responsive composition.
12. [Recreating the Atmos 3D Website — Environment Map](https://www.youtube.com/watch?v=_KlIkgvadmc) — environment reflections and lighting.
13. [Recreating the Atmos 3D Website — Curved Path](https://www.youtube.com/watch?v=WL5zrKii5qc) — spatial camera and path composition.
14. [3D Text Effect with React Three Fiber](https://www.youtube.com/watch?v=jIkn9dLBfNc) — typography in a 3D scene.
15. [Three React Three Fiber Mistakes](https://www.youtube.com/watch?v=GlaFgKgtJM4) — common scene and performance pitfalls.
16. [Fix Loading Model Freezes in Three.js / React](https://www.youtube.com/watch?v=Wt3iEenj_Xw) — loading stalls and asset handling.
17. [Coastal World — 3D Web Aesthetics](https://www.youtube.com/watch?v=fkxzkcPTDpo) — scene atmosphere and visual storytelling.
18. [Simple 3D Scrolling Website with Animations](https://www.youtube.com/watch?v=1GGe3j59aKQ) — scroll-driven website transitions.
19. [React Three Fiber Fundamentals](https://www.youtube.com/watch?v=vTfMjI4rVSI) — React scene composition and hooks.
20. [Build a JavaScript Minecraft World with React and Three.js](https://www.youtube.com/watch?v=FGG0EeMNUl0) — pointer-driven object interaction, scene state and camera movement.

## Applied engineering decisions

- Keep the book mesh and page block procedural and small; do not ship a large scanned model for a decorative hero.
- Use a local PMREM studio environment for HDRI-style reflections rather than a remote HDR image request on page load.
- Keep DOM text labels accessible and responsive; use Three.js for the book, not for every word.
- Tie the book's slow rotation to pointer and scroll state, with bounded movement and reduced-motion support.
- Keep the book scene dynamically loaded and cap DPR/antialiasing on mobile.
- Prefer baked/static lighting for non-interactive lesson objects; keep live lighting only where the scene needs it.
- Keep scroll and pointer motion separate from core content controls so touch scrolling remains usable.
- Preserve the established warm brand palette and use monochrome tonal treatment only within the book scene.
