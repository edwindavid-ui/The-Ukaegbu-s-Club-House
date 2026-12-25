# Frontend Design & Motion Resource Standard

This guide is the reusable design-resource baseline for The Ukaegbu's Club House. Reuse it on future frontend work, but select components deliberately rather than installing every library.

## Preferred resource stack

| Need | Preferred source | Use |
|---|---|---|
| UI/UX references and design systems | Figma Community | Study layouts, typography, spacing, responsive patterns and complete UI kits before implementation. |
| Interactive prototypes | MagicPath | Explore page directions and user flows before committing to code. |
| Base React components | shadcn/ui | Accessible, editable primitives owned by this repository. |
| Animated React components | Aceternity UI | Search its free registry for hero sections, cards, backgrounds, timelines and micro-interactions. |
| Motion patterns | Subframe Motion library | Search for a specific effect, inspect its implementation and adapt it. |
| Component inspiration | 21st.dev, React Bits, Magic UI, Motion Primitives | Discover alternatives; inspect source, dependencies, accessibility and licensing before use. |
| 3D scenes | Three.js / React Three Fiber | Use only when real interactive 3D materially improves the experience. |
| Interactive illustrations | Rive / LottieFiles | Use lightweight state-driven or optimized vector animations. |
| Advanced timeline animation | GSAP | Reserve for complex choreography or scroll-driven sequences that simpler tools cannot handle cleanly. |

## Aceternity registry

For a React project using shadcn, preserve existing aliases and registries in `components.json`, then add:

```json
{
  "registries": {
    "@aceternity": "https://ui.aceternity.com/registry/{name}.json"
  }
}
```

Search and preview before adding:

```bash
npx shadcn@latest search @aceternity -q "describe the component"
npx shadcn@latest view @aceternity/component-name
npx shadcn@latest add @aceternity/component-name
```

The free Aceternity registry does not require an API key. Never commit paid registry credentials; keep any paid token in an ignored local environment file or secure deployment secret.

## Subframe Motion MCP

Public motion-library endpoint:

```
https://mcp.subframe.com/motion/mcp
```

Full Subframe project endpoint:

```
https://mcp.subframe.com/mcp
```

The full project connector requires Subframe sign-in and authorization. The motion-library endpoint is separately documented as usable without a Subframe account. Do not claim either endpoint is connected until the coding client confirms it.

## Rules for every frontend change

1. Inspect the current app, framework, design tokens, component conventions and package versions before choosing resources.
2. Search existing components first. Avoid duplicate buttons, cards, modals, navigation and animation utilities.
3. Preview and inspect component source and dependencies before installation. Prefer small dependencies and editable local source.
4. Keep one coherent visual system: consistent spacing and typography, clear hierarchy, restrained icon use and responsive layouts.
5. Motion must communicate state or guide attention. Avoid constant movement, distracting parallax, excessive glow and gratuitous cursor effects.
6. Respect `prefers-reduced-motion`; provide keyboard access, visible focus, semantic HTML, adequate contrast and touch-friendly controls.
7. For 3D, provide a static fallback, lazy-load heavy assets, cap rendering cost, support low-powered/mobile devices and avoid blocking the main thread.
8. Preserve routes, API contracts, authentication, authorization, validation, security controls and business logic. A visual overhaul is not permission to weaken backend protections.
9. Optimize performance: lazy-load below-the-fold visuals, compress images, avoid oversized bundles and duplicate animation libraries, and profile before adding effects.
10. Verify mobile, tablet and desktop widths. Run available lint, type-check, tests and production build; report anything that could not be run.
11. Do not replace a page based only on a screenshot or inspiration link. Map references to product requirements and existing functionality first.
12. Do not silently introduce paid assets, paid APIs, proprietary fonts or restrictive licenses. State cost/licensing limitations before adoption.

## Standard workflow

- Discover: inspect the repository and current UI; collect a small set of relevant references.
- Plan: define visual direction, hierarchy, component reuse and motion budget.
- Select: choose the smallest set of components and animation tools that meet the brief.
- Implement: integrate into existing architecture without unrelated backend changes.
- Validate: run checks and inspect responsive, keyboard, reduced-motion and performance behavior.
- Summarize: list changed files, dependencies, checks, limitations and manual connections required.

## Connection boundaries

Figma and MagicPath can be connected to ChatGPT through their ChatGPT app integrations after the account owner authorizes them. Aceternity and Subframe Motion are documented as registry/MCP resources for compatible coding agents; that does not mean they are automatically connected to this ChatGPT session. 21st.dev and the other inspiration libraries can be consulted and their source integrated when compatible, but should not be described as connected MCP services unless verified.

## Official documentation

- Aceternity MCP: https://ui.aceternity.com/mcp
- Aceternity installation: https://ui.aceternity.com/installation
- Subframe MCP: https://docs.subframe.com/agent/mcp-server
- shadcn/ui: https://ui.shadcn.com/
- Three.js: https://threejs.org/
- Motion: https://motion.dev/
- GSAP: https://gsap.com/
