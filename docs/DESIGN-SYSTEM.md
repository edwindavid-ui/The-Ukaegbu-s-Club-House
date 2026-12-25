# Club House visual system

## Intent

The Club House uses a calm, light learning canvas with forest-green actions. Depth is a functional signal, not decoration. The design should make content easy to scan, controls easy to recognise, and the current navigation layer obvious on both touch and pointer devices.

## Surface and elevation rules

- **Canvas:** warm, very light green-neutral background (`--nc-canvas`).
- **Content surface:** opaque white or a subtle tonal tint. Lesson cards, progress, quiz panels and learning resources do not use glass blur.
- **Persistent controls:** translucent material is reserved for the sticky header and bottom navigation. This keeps navigation distinct from the content layer and preserves the visible content underneath.
- **Elevation 1:** crisp contact shadow for resting cards and panels (`--nc-shadow-1`). Most content surfaces rely on border and tone first.
- **Elevation 2:** a slightly stronger two-part shadow for hovered/focused cards and controls (`--nc-shadow-2`).
- **Elevation 3:** floating Guide launcher and prominent transient controls (`--nc-shadow-3`).
- **Overlay:** modal and Guide panel only (`--nc-shadow-overlay`).

All shadows use a consistent light-from-above direction. The close contact component is crisp and relatively dark; the wider ambient component is softer and lighter. Avoid adding one-off shadow values to individual components. Use the tokens instead.

## Interaction affordance

- Clickable cards have a clear surface edge, pointer cursor, hover border/elevation change, and a pressed response. Touch devices do not depend on hover.
- Primary actions use a filled green surface; secondary actions use a bordered white surface. Disabled controls lose elevation and do not move.
- Inputs have a visible resting border and a high-contrast focus ring. Keyboard focus is always visible.
- Selected quiz choices use a persistent fill, border and leading indicator; hover is not confused with selection.
- Touch controls have a 44px minimum target wherever practical.
- Motion is brief and transform-first. Reduced-motion preferences are respected.

## Performance constraints

- No animated box-shadow; interaction motion uses transforms and color/border transitions.
- Avoid applying backdrop filters to content cards. Blur is limited to the small number of persistent/transient glass surfaces.
- Keep shadows to a small number of layers per token rather than building a different multi-shadow stack for every component.
- No additional JavaScript or dependencies are required for the visual system.

## References

- Josh W. Comeau, *Designing Beautiful Shadows in CSS*: consistent light source, elevation relationships, layered shadows and color-matched shadows.
- Material Design 3, *Elevation*: a small set of elevation levels; tonal surface changes can communicate depth without casting shadows everywhere.
- Apple Human Interface Guidelines, *Materials* and *Design principles*: reserve Liquid Glass for functional navigation/control layers; avoid putting it across the content layer; prioritise hierarchy and useful affordance over decoration.
- Adam Wathan and Steve Schoger, *Refactoring UI*: use a restrained elevation scale, combine crisp contact shadows with softer ambient shadows, and use surface tone as another depth cue.
