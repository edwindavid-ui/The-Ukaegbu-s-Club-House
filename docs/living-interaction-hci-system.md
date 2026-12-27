# Living interaction and HCI system

This implementation replaces the stacked editorial/green-glass visual layers with a single warm paper, oxblood, copper and deep-teal system. The video reference is treated as motion and composition inspiration, not as a literal copy of another brand.

## Repository audit

- `edwindavid-ui/smooothy` — reviewed the Core API, callbacks, extension guide, React example and parallax-speed example. The learning destination track uses its native drag momentum, snapping, keyboard support, velocity and per-slide parallax values. It is updated in one requestAnimationFrame loop and destroyed on unmount.
- `edwindavid-ui/lenis` — reviewed the current native-scroll engine, React adapter, events and reduced-motion settings. The app uses one Lenis instance with native document scrolling, anchor support, nested scroll prevention for the guide transcript, reduced-motion respect and scroll-progress/velocity signals for the hero scene.
- `edwindavid-ui/annnimate-old` — audited the actual fork contents. This is the Wasp Open SaaS starter (TailAdmin/admin UI, account, checkout, analytics and Stripe scaffolding), not an animation library. It is not imported into the learning app. The intended animation library appears to be Animata, so the relevant upstream patterns were reviewed from `codse/animata`: scroll reveal, cursor tracker, animated border trail and spring-based fluid tabs. The cursor-following action pill and staggered reveal patterns are adapted without copying its Tailwind-specific wrappers or adding an unnecessary runtime dependency.
- `edwindavid-ui/maxibestof-mcp` — audited the README and server manifest. This fork contains only the remote MCP connection metadata; the hosted source is private. Its MCP connection requires MaxiBestOf Pro and OAuth, so no paid plan or token is assumed. The public MaxiBestOf catalogue and interaction references were used instead: hover, scroll reveal, page transitions, cursor, carousel and ambient motion patterns.

## Video reference interpretation

The supplied Reel shows several contrasting directions: a dark copper architectural/leaf composition, a bright orange illustrated studio page, and a coffee-cup product selector. The Club House borrows the depth, layered product staging, warm reds, copper highlights, scroll-linked transitions and hand-responsive parallax—not the coffee branding or unrelated commercial copy.

## Interaction rules

- Motion follows a clear cause: pointer/finger movement, scroll progress, drag velocity, a selected tab, or a completed action.
- Touch interaction never prevents ordinary page scrolling; drag tracks use native touch handling and a horizontal-only gesture area.
- The closed Guide is not a floating obstruction on phones. On mobile it opens from the Ask destination, and its open panel stops above the fixed bottom navigation.
- Navigation, account, sound and touch controls have explicit names and visible focus. Buttons keep a minimum 44px target.
- Colour is not the only status signal. Text labels, active states and focus indicators remain visible.
- Oxblood, deep teal and dark ink are used for important text/actions on warm paper; accent copper is reserved for decoration. The primary red and teal tokens meet WCAG AA contrast for normal text on the paper surface.
- Reduced-motion preference disables the nonessential transitions. Motion is CSS-transform/opacity-led, with no scroll hijacking or continuous heavy 3D render on the home page.
- The Scrabble rack and placed tiles show a high-contrast, enlarged letter on each physical tile, with the point value kept secondary.

## Performance and accessibility

- Lenis runs one RAF loop; Smooothy owns and cleans up its own slider loop.
- Pointer tracking writes CSS variables directly rather than triggering React renders.
- Scroll reveal is viewport-observed and unobserves completed elements.
- Mobile layout uses dynamic viewport units, safe-area insets, compact navigation and bounded guide height.
- Reduced-motion mode removes parallax and decorative looping animations.
