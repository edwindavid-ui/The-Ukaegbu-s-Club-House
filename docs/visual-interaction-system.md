# Club House visual and interaction system

## Source review

The supplied 18.4-second vertical Reel is a design-reference montage. It shows a warm, image-led bookshelf hero ("Live beneath a crown of copper leaves"), an Urban Markers visual, and other showcase screens. It does not contain a continuous browser capture with a user scrolling or touching the pages, so exact gesture physics cannot be measured from the clip. The implementation translates the requested "alive" feeling into restrained pointer depth, scroll reveals, touch feedback, layered imagery, and age-specific hero surfaces rather than pretending the Reel demonstrated a specific interaction.

## Visual direction

- Use a cool, calm, high-contrast neutral foundation instead of the previous brown/copper-heavy palette.
- Current interface tokens: paper `#F5F7F6`, white `#FFFFFF`, ink `#17252B`, secondary text `#52656D`, deep teal `#1D5552`, pale mint `#D7E9E1`, warm orange reserved for limited emphasis.
- Measured contrast ratios against the paper background: ink 14.61:1; secondary text 5.67:1; teal CTA white text 8.49:1. These exceed WCAG AA normal-text contrast.
- Preserve clear hierarchy, generous spacing, readable controls, visible keyboard focus, and reduced-motion support.

## Motion and interaction responsibilities

- **Lenis** owns page scrolling and remains on native scroll, preserving browser navigation and sticky layout behaviour. Touch syncing stays off intentionally: Lenis documents possible unexpected touch behaviour on older iOS, so mobile keeps native finger-following scroll while the UI adds lightweight reveal and press feedback.
- **Smooothy** owns the horizontal learning-card track, including drag, momentum, and snap behaviour. It is not used as a replacement for vertical page scrolling.
- **Animata** is a copy-and-paste collection of React/Tailwind interaction patterns, not a monolithic component library. Use selected patterns as implementation references; do not add an unnecessary runtime dependency.
- **IntersectionObserver** reveals major page sections as they enter view.
- Fine-pointer devices receive subtle pointer-driven depth on the learning hero. Touch devices receive lightweight scroll reveals and pressed-state feedback without continuous pointer tracking.
- Reduced-motion preferences disable the non-essential motion.

## Navigation and account usability

- The parent control clearly distinguishes signed-out ("Parent sign in") and signed-in ("Parent account") states. Sign-out remains inside the parent account panel, where the current account is visible.
- The learning Guide is constrained to the area above the bottom navigation. The navigation has a higher stacking order and remains independently tappable while the Guide is open.
- Sound and touch-feedback settings remain visible and operable on mobile; their labels remain available to assistive technology.

## Research references

- Lenis: https://github.com/darkroomengineering/lenis
- Smooothy: https://github.com/vallafederico/smooothy
- Animata: https://github.com/codse/animata
- MaxiBestOf public palette gallery: https://maxibestof.one/colors/palettes
- MaxiBestOf teal palette guidance: https://maxibestof.one/colors/palettes/teal
- Lenis + GSAP scroll-animation tutorial: https://www.youtube.com/watch?v=wV8ue2wiB4U
- Smooothy velocity-based slider walkthrough: https://www.youtube.com/watch?v=aF6PzsqRGN4
- Animata component setup and copy-paste workflow: https://www.animata.design/docs/setup
- Motion's Lenis integration guidance: https://motion.dev/docs/lenis

The fork `edwindavid-ui/annnimate-old` is an Open SaaS/Wasp starter, not the Animata interaction collection. The MaxiBestOf MCP fork requires a MaxiBestOf Pro account and OAuth; the public palette gallery is used without relying on that paid MCP connection.

The learning-universe SVG scene uses the actual `.lh-app-shell` root (not a stale `.nc-app` wrapper), so the orbit, node-card, label-contrast, and reduced-motion rules apply to the current app markup.

On small screens the closed Guide launcher is an accessible 46px orb; the full label appears when opened, so it does not cover the learning artwork or bottom navigation.

The mobile age-group switcher uses the short labels “Explorer” and “Innovator”; its accessible name and title retain the full age-band context.

On mobile, the lower learning-universe nodes are lifted clear of the fixed navigation's hit area.

Mobile polish: keep the Guide launcher icon-only while closed, use concise age-band labels, and lift the lower universe nodes clear of the fixed bottom navigation.

On mobile, the floating closed Guide launcher is hidden. The persistent Ask destination and its Start a conversation action open the Guide, keeping the artwork and all five navigation destinations unobstructed.
