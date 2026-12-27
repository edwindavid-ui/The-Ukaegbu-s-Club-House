# Entry-surface visual language audit

Scope: the home hero, parent-login story panel, and the home featured-topic cards only. The rest of the application layout and original warm brand palette are intentionally left unchanged.

| Concept | Implementation |
|---|---|
| Kinetic typography | Orbiting READ / QUESTION / CREATE / LEARN / MAKE / DISCOVER labels with pointer response |
| Chromatic aberration | Restrained warm/cool split text shadows, not a strong readability-breaking glitch |
| Glassmorphism | Translucent caption plate with backdrop blur |
| Optical alignment | Balanced line wrapping, hanging punctuation and optical heading indent |
| Squircle | Progressive `corner-shape: squircle` enhancement with rounded-corner fallback |
| Masked reveal | Image clipping and a bottom-fade mask on the login topic gallery |
| Mesh gradient | Layered radial brand-tone gradients behind the book scene |
| Parallax layers | Pointer-driven book/label movement and the existing scene parallax |
| Dithering | Very low-opacity dot texture over the scene, disabled down further on small screens |
| Bento grid | Existing featured-topic grid receives staggered card treatment without changing its content |
| Stagger | Short per-card entrance delays |
| Overshoot | Spring-like cubic-bezier transitions on cards and entry actions |
| Duotone | Restrained grayscale/sepia treatment on hover for topic images |
| Tabular figures | Numeric metadata uses tabular numerals |
| Rubber banding | Pressed-state scale response on hero actions |
| Halftone | Low-opacity dot overlay on login topic thumbnails |
| Variable font | Variable-font axis settings are requested with safe fallback for static fonts |
| Skeuomorphism | Book fallback and buttons use subtle inset edges and depth shadows |
| Scrim | Gradient overlay protects text contrast over the login story image |
| Negative space | Existing responsive spacing and max-width rhythm retained |
| Monochrome / tonal discipline | Book and labels stay in a narrow warm-neutral tonal range; app brand colours remain unchanged |

The Three.js book remains a procedural geometry model with a local PMREM studio environment map (HDRI-style reflections). No remote HDRI request is made at runtime, to avoid an extra network dependency. The environment map is not a photographic HDRI asset, and the book is not a photorealistic scanned model.

Motion is progressively disabled for `prefers-reduced-motion`. CSS masking, variable font axes, `corner-shape`, backdrop filters and blend modes all have ordinary fallbacks.
