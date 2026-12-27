# Nine Words design principles — Club House implementation

The Nine Words direction is applied to the existing Club House experience, not copied as a black-and-white theme. The Club House keeps its established warm paper, burgundy, copper and teal identity. “Monochrome palette” means restrained tonal treatment within those brand colours; it does not mean turning the whole product grayscale.

| # | Principle | Implementation in the Club House | Verification boundary |
|---|---|---|---|
| 1 | Type scale | Fluid CSS type tokens for micro, small, body, subhead and display sizes; responsive heading scales and mobile-safe form controls. | Browser viewport checks cover phone, tablet and desktop; real-device font rendering still needs physical testing. |
| 2 | Negative space | Fluid section spacing, generous hero padding, controlled text measure and clear separation between learning groups and content. | Preserve readable density on 320px-wide screens. |
| 3 | Monochrome palette | Brand-colour tonal discipline: warm cream/paper surfaces, burgundy hero and actions, copper highlights, teal learning accents. Grayscale filters and forced black overrides are removed. | Classic is the original default palette; Meadow and Lavender remain optional themes. |
| 4 | Asymmetric grid | Offset hero composition and staggered age-group cards, with a single-column mobile layout. | Responsive verification must check for clipped content and horizontal overflow. |
| 5 | Micro-interactions | Press feedback, card lift, pointer response, focus-visible states, scroll transitions and reduced-motion fallbacks. | Touch and keyboard paths remain usable without hover. |
| 6 | Three.js model | Persistent React Three Fiber open-book sculpture on entry/home surfaces plus the existing topic-specific lesson models. | Decorative entry scene has a static fallback if WebGL fails. |
| 7 | HDRI-style lighting | A locally generated PMREM studio environment map using Three.js RoomEnvironment lights reflective materials without a remote HDRI download or CSP dependency. | This is a procedural studio environment map, not a photographic HDRI asset. |
| 8 | Parallax layers | Pointer-driven scene rotation/translation and layered CSS ornament movement; the scene remains decorative and pointer-safe for controls. | Reduced-motion and low-power device quality paths must remain enabled. |
| 9 | Scroll-driven animation | Lenis remains the document scroll engine; scroll progress influences the 3D entry scene, and CSS view timelines reveal home sections where supported. | Native scrolling and reduced-motion remain valid fallbacks. |

## Four forked repositories and how they inform the implementation

- [Lenis](https://github.com/edwindavid-ui/lenis) — the smooth document-scroll engine; it is installed as a runtime dependency.
- [Smooothy](https://github.com/edwindavid-ui/smooothy) — momentum-based horizontal discovery rails; it is installed as a runtime dependency, with native scroll-snap on touch devices.
- [Animata](https://github.com/edwindavid-ui/annnimate-old) — interaction and motion patterns are adapted selectively into the Club House's own accessible CSS/React interactions. The repository is not imported wholesale as a runtime dependency.
- [MaxiBestOf MCP](https://github.com/edwindavid-ui/maxibestof-mcp) — design-reference and palette discovery informs visual decisions; it is not a runtime component library and its MCP service is not required by the deployed site.

The goal is to reuse the useful design and engineering ideas from all four forks while keeping the app's own component architecture, accessibility, child-safe content and performance constraints intact.
